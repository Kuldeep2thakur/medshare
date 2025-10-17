export type Medicine = {
  id: string;
  medicineName: string;
  description: string;
  category: string;
  quantity: number;
  expiryDate: string; // ISO 8601 format
  price?: number;
  donationType: 'donate' | 'sell';
  imageId: string;
  donorId: string;
  status: 'available' | 'sold' | 'expired';
  verified: boolean;
};
