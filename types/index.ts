export type Role = 'customer' | 'owner';
export type Lang = 'ar' | 'fr' | 'en';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type ServiceCategory = 'hair' | 'nails' | 'skincare' | 'bridal' | 'hammam';

export interface User {
  id: string;
  role: Role;
  fullName: string;
  phone: string;
  email: string;
  avatarUrl: string;
  preferredLanguage: Lang;
  wilaya: string;
  created_at: string;
}

export interface Center {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  category: ServiceCategory;
  wilaya: string;
  address: string;
  phone: string;
  whatsapp: string;
  photos: string[];
  openingHours: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  created_at: string;
}

export interface Specialist {
  id: string;
  centerId: string;
  name: string;
  avatarUrl: string;
  workingDays: number[];
  serviceIds: string[];
  isActive: boolean;
}

export interface Service {
  id: string;
  centerId: string;
  name: string;
  category: ServiceCategory;
  description: string;
  priceDZD: number;
  durationMinutes: number;
  isActive: boolean;
  sortOrder: number;
}

export interface Availability {
  id: string;
  centerId: string;
  specialistId?: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'open' | 'closed' | 'blocked';
  reason: string;
}

export interface TimeSlot {
  id: string;
  centerId: string;
  specialistId: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export interface Booking {
  id: string;
  referenceCode: string;
  customerId: string;
  customerName: string;
  centerId: string;
  specialistId: string;
  serviceIds: string[];
  date: string;
  startTime: string;
  endTime: string;
  totalPriceDZD: number;
  paymentMethod: 'cash' | 'deposit';
  status: BookingStatus;
  cancelReason: string;
  isWalkIn: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  centerId: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'booking' | 'reminder' | 'cancellation' | 'system';
  title: string;
  body: string;
  isRead: boolean;
  created_at: string;
}

export interface Favourite {
  id: string;
  userId: string;
  centerId: string;
}