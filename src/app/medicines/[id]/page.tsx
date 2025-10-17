'use client';

import { useParams } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { type Medicine } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Pill, Tag, Package, User, HandHeart } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const firestore = useFirestore();

  const medicineRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'medicines', id as string);
  }, [firestore, id]);

  const { data: medicine, isLoading, error } = useDoc<Medicine>(medicineRef);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-6 w-1/2 mb-8" />
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="w-full aspect-square rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-12 w-full mt-4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <Alert variant="destructive" className="max-w-md mx-auto">
          <AlertTitle>Not Found</AlertTitle>
          <AlertDescription>
            {error ? error.message : 'The medicine you are looking for does not exist.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const expiryDate = new Date(medicine.expiryDate);
  const daysUntilExpiry = differenceInDays(expiryDate, new Date());

  const getExpiryBadgeVariant = () => {
    if (daysUntilExpiry < 0) return 'destructive';
    if (daysUntilExpiry < 30) return 'destructive';
    if (daysUntilExpiry < 90) return 'secondary';
    return 'outline';
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg">
          <Image
            src={medicine.conditionPhotoURL}
            alt={medicine.medicineName}
            fill
            className="object-cover"
          />
          <Badge
            className={cn(
              'absolute top-4 right-4 text-lg px-4 py-2',
              medicine.donationType === 'donate'
                ? 'bg-accent text-accent-foreground'
                : 'bg-primary text-primary-foreground'
            )}
          >
            {medicine.donationType === 'donate' ? 'Donation' : `For Sale`}
          </Badge>
        </div>

        <div className="flex flex-col space-y-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-headline text-foreground">
              {medicine.medicineName}
            </h1>
            <p className="text-lg text-muted-foreground mt-2">{medicine.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-primary" />
              <span className="font-medium">Category:</span>
              <span className="text-muted-foreground">{medicine.category}</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <span className="font-medium">Quantity:</span>
              <span className="text-muted-foreground">{medicine.quantity}</span>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span className="font-medium">Expiry:</span>
              <Badge variant={getExpiryBadgeVariant()}>
                {daysUntilExpiry < 0 ? `Expired ${-daysUntilExpiry} days ago` : `Expires in ${daysUntilExpiry} days`}
              </Badge>
              <span className="text-muted-foreground">({format(expiryDate, 'dd MMM yyyy')})</span>
            </div>
            {medicine.donationType === 'sell' && medicine.price && (
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                <span className="font-medium">Price:</span>
                <span className="text-foreground font-bold">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(medicine.price)}
                </span>
              </div>
            )}
          </div>
          
          <div className="pt-4 border-t">
             <h3 className="font-headline text-lg mb-2">Donor Information</h3>
             <div className="flex items-center gap-2 text-sm">
                <User className="w-5 h-5 text-primary"/>
                <span className="font-medium">Donor ID:</span>
                <span className="text-muted-foreground truncate">{medicine.donorId}</span>
             </div>
             {/* Future: Could fetch donor's public profile */}
          </div>

          <div className="flex-grow"></div>

          <Button size="lg" className="w-full">
            <HandHeart className="mr-2" />
            {medicine.donationType === 'donate' ? 'Request This Medicine' : 'Contact Seller'}
          </Button>
        </div>
      </div>
    </div>
  );
}

    