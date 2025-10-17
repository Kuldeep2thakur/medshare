'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import MedicineCard from '@/components/medicine-card';
import { Skeleton } from '@/components/ui/skeleton';
import { type Medicine } from '@/lib/types';

export default function MedicinesPage() {
  const firestore = useFirestore();

  const medicinesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'medicines'),
        where('status', '==', 'available'),
        orderBy('expiryDate', 'asc')
    );
  }, [firestore]);
  
  const { data: medicines, isLoading } = useCollection<Medicine>(medicinesQuery);

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="space-y-4 text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-headline text-foreground">
          Available Medicines
        </h1>
        <p className="text-lg text-muted-foreground font-body">
          Browse all available medicines from our community.
        </p>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
             <div key={i} className="flex flex-col space-y-3">
             <Skeleton className="h-[225px] w-full rounded-xl" />
             <div className="space-y-2">
               <Skeleton className="h-4 w-[250px]" />
               <Skeleton className="h-4 w-[200px]" />
             </div>
           </div>
          ))}
        </div>
      )}

      {medicines && medicines.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {medicines.map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} />
          ))}
        </div>
      )}

      {!isLoading && medicines && medicines.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No medicines available at the moment.</p>
        </div>
      )}
    </div>
  );
}

    