export type UserRole = 'client' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  bookingId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  acType: 'wall' | 'stand' | 'system';
  quantity: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: BookingStatus;
  amountPaid: number;
  requirements: string;
  symptoms?: string[];
  beforePhotos: string[];
  afterPhotos: string[];
  cancellationReason?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  acType: string;
  date: string;
}
