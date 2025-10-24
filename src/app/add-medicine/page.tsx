'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CalendarIcon, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser } from '@/firebase';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { addDoc, collection } from 'firebase/firestore';
import React from 'react';
import { suggestMedicineDescription } from '@/ai/flows/suggest-medicine-description';
import { verifyMedicinePackaging } from '@/ai/flows/verify-medicine-packaging';

const formSchema = z
  .object({
    medicineName: z.string().min(2, 'Medicine name is required.'),
    description: z.string().min(10, 'Description must be at least 10 characters.'),
    category: z.string().min(1, 'Please select a category.'),
    quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
    expiryDate: z.date({
      required_error: 'Expiry date is required.',
    }),
    donationType: z.enum(['donate', 'sell'], {
      required_error: 'You need to select a donation type.',
    }),
    price: z.coerce.number().optional(),
    conditionPhoto: z.any(),
  })
  .refine(
    (data) => {
      if (data.donationType === 'sell') {
        return data.price !== undefined && data.price > 0;
      }
      return true;
    },
    {
      message: 'Price is required when selling.',
      path: ['price'],
    }
  )
  .refine((data) => data.conditionPhoto instanceof File, {
    message: 'A photo of the medicine condition is required.',
    path: ['conditionPhoto'],
  });

export default function AddMedicinePage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuggesting, setIsSuggesting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      medicineName: '',
      description: '',
      donationType: 'donate',
    },
  });

  const donationType = form.watch('donationType');

  const handleSuggestDescription = async () => {
    const medicineName = form.getValues('medicineName');
    if (!medicineName) {
      form.setError('medicineName', {
        type: 'manual',
        message: 'Please enter a medicine name first.',
      });
      return;
    }
    setIsSuggesting(true);
    try {
      const result = await suggestMedicineDescription({ medicineName });
      form.setValue('description', result.description, { shouldValidate: true });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Suggestion Failed',
        description: 'Could not generate a description. Please write one manually.',
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore) {
        toast({
            variant: 'destructive',
            title: 'Not authenticated',
            description: 'You must be logged in to list a medicine.',
        });
        return;
    }
    setIsSubmitting(true);

    try {
        const photoFile = values.conditionPhoto as File;
        const photoDataUri = await toDataURL(photoFile);

        console.log('Starting AI verification...');

        // AI Verification
        const verificationResult = await verifyMedicinePackaging({ photoDataUri });
        console.log('AI verification result:', verificationResult);

        if (!verificationResult.isAcceptable) {
            toast({
                variant: 'destructive',
                title: 'Packaging Not Acceptable',
                description: `Reason: ${verificationResult.reason}`,
            });
            setIsSubmitting(false);
            return;
        }

        console.log('Starting Cloudinary upload...');

        // Upload image to Cloudinary instead of Firebase Storage
        const uploadResult = await uploadToCloudinary(photoFile, 'medicine-photos');
        const conditionPhotoURL = uploadResult.secure_url;
        console.log('Cloudinary upload successful:', conditionPhotoURL);

        console.log('Adding document to Firestore...');

        await addDoc(collection(firestore, 'medicines'), {
            ...values,
            conditionPhoto: null, // Don't store the file object in Firestore
            expiryDate: values.expiryDate.toISOString(),
            conditionPhotoURL,
            price: values.donationType === 'sell' ? values.price : 0,
            donorId: user.uid,
            status: 'available',
            verified: true, // Auto-verified by AI
        });

        console.log('Document added successfully');

        toast({
            title: 'Medicine Listed!',
            description: `${values.medicineName} has been successfully listed for the community.`,
        });
        router.push('/medicines');
    } catch (error: any) {
        console.error("Error in form submission: ", error);
        toast({
            variant: 'destructive',
            title: 'Uh oh! Something went wrong.',
            description: error.message || 'There was a problem listing your medicine.',
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (!user) {
    return (
        <div className="container mx-auto py-12 px-4 text-center">
            <Alert variant="destructive" className="max-w-md mx-auto">
                <AlertTitle>Access Denied</AlertTitle>
                <AlertDescription>
                    You must be logged in to add a medicine.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-headline text-foreground">
          List a Medicine
        </h1>
        <p className="text-muted-foreground font-body">
          Fill out the form below to donate or sell your unused medicines.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-10 space-y-8">
          <FormField
            control={form.control}
            name="medicineName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Medicine Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Paracetamol 500mg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center justify-between">
                  <span>Description</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleSuggestDescription}
                    disabled={isSuggesting}
                  >
                    {isSuggesting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Suggest with AI
                  </Button>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the medicine, its use, and quantity (e.g., '1 strip of 10 tablets for fever and pain relief.')"
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a medicine category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Pain Relief">Pain Relief</SelectItem>
                    <SelectItem value="Antibiotics">Antibiotics</SelectItem>
                    <SelectItem value="Diabetes">Diabetes</SelectItem>
                    <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                    <SelectItem value="Vitamins">Vitamins & Supplements</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity (e.g., tablets, capsules)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="20" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiryDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Expiry Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date: Date) =>
                          date < new Date() || date < new Date('1900-01-01')
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>


          <FormField
            control={form.control}
            name="donationType"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Listing Type</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="donate" />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Donate (Give away for free)
                      </FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="sell" />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Sell (at a minimal cost)
                      </FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {donationType === 'sell' && (
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (INR)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="conditionPhoto"
            render={({ field: { onChange, value, ...rest } }) => (
              <FormItem>
                <FormLabel>Photo of Medicine Condition</FormLabel>
                <FormControl>
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.files ? e.target.files[0] : null)}
                        {...rest}
                    />
                </FormControl>
                <FormDescription>
                    Upload a clear photo of the medicine packaging. This will be verified by our AI system.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
             {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Listing
          </Button>
        </form>
      </Form>
    </div>
  );
}
