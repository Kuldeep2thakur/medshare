import { Medicine } from './types';

const getFutureDate = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const featuredMedicines: Omit<Medicine, 'conditionPhotoURL' | 'imageId'> & { imageId: string }[] = [
  {
    id: '1',
    medicineName: 'Paracetamol 500mg',
    description: 'Common pain reliever and fever reducer. 20 tablets remaining.',
    category: 'Pain Relief',
    quantity: 20,
    expiryDate: getFutureDate(365),
    donationType: 'donate',
    imageId: 'paracetamol-box',
    donorId: 'donor123',
    status: 'available',
    verified: true,
  },
  {
    id: '2',
    medicineName: 'Amoxicillin 250mg',
    description: 'Antibiotic for bacterial infections. Full course of 15 capsules.',
    category: 'Antibiotics',
    quantity: 15,
    expiryDate: getFutureDate(180),
    price: 5.0,
    donationType: 'sell',
    imageId: 'amoxicillin-box',
    donorId: 'donor456',
    status: 'available',
    verified: true,
  },
  {
    id: '3',
    medicineName: 'Metformin 850mg',
    description: 'For management of type 2 diabetes. 30 tablets.',
    category: 'Diabetes',
    quantity: 30,
    expiryDate: getFutureDate(730),
    donationType: 'donate',
    imageId: 'metformin-box',
    donorId: 'donor789',
    status: 'available',
    verified: true,
  },
  {
    id: '4',
    medicineName: 'Atorvastatin 20mg',
    description: 'Used to lower cholesterol. 25 tablets remaining.',
    category: 'Cardiovascular',
    quantity: 25,
    expiryDate: getFutureDate(240),
    price: 8.0,
    donationType: 'sell',
    imageId: 'atorvastatin-box',
    donorId: 'donor101',
    status: 'available',
    verified: true,
  },
];

    