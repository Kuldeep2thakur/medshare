import Image from 'next/image';
import { Calendar, Pill } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { type Medicine } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { format, differenceInDays } from 'date-fns';

type MedicineCardProps = {
  medicine: Medicine;
};

export default function MedicineCard({ medicine }: MedicineCardProps) {
  const image = PlaceHolderImages.find((img) => img.id === medicine.imageId);
  const expiryDate = new Date(medicine.expiryDate);
  const daysUntilExpiry = differenceInDays(expiryDate, new Date());

  const getExpiryBadgeVariant = () => {
    if (daysUntilExpiry < 30) return 'destructive';
    if (daysUntilExpiry < 90) return 'secondary';
    return 'outline';
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative aspect-[4/3] w-full">
          {image ? (
            <Image
              src={image.imageUrl}
              alt={medicine.medicineName}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              data-ai-hint={image.imageHint}
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <Pill className="w-16 h-16 text-muted-foreground" />
            </div>
          )}
          <Badge
            className={cn(
              "absolute top-2 right-2",
              medicine.donationType === 'donate' ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'
            )}
          >
            {medicine.donationType === 'donate' ? 'Donation' : 'For Sale'}
          </Badge>
        </div>
        <div className="p-4 pb-0">
          <CardTitle className="font-headline text-xl leading-tight h-12 overflow-hidden">
            {medicine.medicineName}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <div className="flex items-center text-sm text-muted-foreground space-x-2 mb-2">
            <Pill className="h-4 w-4" />
            <span>{medicine.category}</span>
        </div>
        <div className="flex items-center text-sm space-x-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <Badge variant={getExpiryBadgeVariant()}>
            Expires in {daysUntilExpiry} days
          </Badge>
          <span className="text-xs text-muted-foreground">({format(expiryDate, 'dd MMM yyyy')})</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full">
          {medicine.donationType === 'donate' ? 'Request' : `View | ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(medicine.price || 0)}`}
        </Button>
      </CardFooter>
    </Card>
  );
}
