import * as Crypto from 'expo-crypto';
import type {
  AppNotification,
  Availability,
  Booking,
  Center,
  Favourite,
  Review,
  Service,
  Specialist,
  User,
} from '@/types';
import { nextDays } from '@/utils/format';

const nowISO = () => new Date().toISOString();

export const OWNER_ID = 'owner-1';
export const CUSTOMER_ID = 'customer-1';

export const mockUsers: User[] = [
  {
    id: CUSTOMER_ID,
    role: 'customer',
    fullName: 'Amina Boudiaf',
    phone: '+213550123456',
    email: 'amina@example.dz',
    avatarUrl: 'https://randomuser.me/api/portraits/women/57.jpg',
    preferredLanguage: 'fr',
    wilaya: 'Alger',
    created_at: nowISO(),
  },
  {
    id: OWNER_ID,
    role: 'owner',
    fullName: 'Yasmine Hadjadj',
    phone: '+213661234567',
    email: 'yasmine@salon.dz',
    avatarUrl: 'https://randomuser.me/api/portraits/women/66.jpg',
    preferredLanguage: 'fr',
    wilaya: 'Alger',
    created_at: nowISO(),
  },
];

export const mockCenters: Center[] = [
  {
    id: 'center-1',
    ownerId: OWNER_ID,
    name: 'Salon Yasmine',
    description: 'Coiffure, soins et maquillage dans un cadre apaisant au coeur de Hydra.',
    category: 'hair',
    wilaya: 'Alger',
    address: '12 Rue Mohamed Belouizdad, Hydra, Alger',
    phone: '+213661234567',
    whatsapp: '+213661234567',
    photos: [],
    openingHours: '09:00 - 18:00',
    rating: 4.8,
    reviewCount: 124,
    isActive: true,
    created_at: nowISO(),
  },
  {
    id: 'center-2',
    ownerId: 'owner-2',
    name: 'Institut Lina',
    description: 'Soins du visage, manucure et beauté des mains.',
    category: 'skincare',
    wilaya: 'Oran',
    address: '5 Boulevard Millénium, Oran',
    phone: '+213550987654',
    whatsapp: '+213550987654',
    photos: [],
    openingHours: '10:00 - 19:00',
    rating: 4.6,
    reviewCount: 88,
    isActive: true,
    created_at: nowISO(),
  },
  {
    id: 'center-3',
    ownerId: 'owner-3',
    name: 'Hammam El Wiam',
    description: 'Hammam traditionnel, gommage et massage à l\'huile d\'argan.',
    category: 'hammam',
    wilaya: 'Constantine',
    address: 'Rue Larbi Ben M\'hidi, Constantine',
    phone: '+213770112233',
    whatsapp: '+213770112233',
    photos: [],
    openingHours: '08:00 - 20:00',
    rating: 4.9,
    reviewCount: 203,
    isActive: true,
    created_at: nowISO(),
  },
  {
    id: 'center-4',
    ownerId: 'owner-4',
    name: 'Maison Nour Mariées',
    description: 'Maquillage et coiffure de mariée, essais et forfaits cérémonie.',
    category: 'bridal',
    wilaya: 'Alger',
    address: '27 Avenue Pasteur, Alger Centre',
    phone: '+213555443322',
    whatsapp: '+213555443322',
    photos: [],
    openingHours: '09:30 - 17:30',
    rating: 4.7,
    reviewCount: 61,
    isActive: true,
    created_at: nowISO(),
  },
  {
    id: 'center-5',
    ownerId: 'owner-5',
    name: 'Nail Bar Sabrine',
    description: 'Pose gel, nail art et manucure russe.',
    category: 'nails',
    wilaya: 'Annaba',
    address: 'Cours de la Révolution, Annaba',
    phone: '+213699887766',
    whatsapp: '+213699887766',
    photos: [],
    openingHours: '10:00 - 18:30',
    rating: 4.5,
    reviewCount: 47,
    isActive: true,
    created_at: nowISO(),
  },
];

export const mockServices: Service[] = [
  { id: 'svc-1', centerId: 'center-1', name: 'Brushing', category: 'hair', description: 'Lavage et brushing professionnel.', priceDZD: 1500, durationMinutes: 45, isActive: true, sortOrder: 1 },
  { id: 'svc-2', centerId: 'center-1', name: 'Coupe et soin', category: 'hair', description: 'Coupe personnalisée avec soin profond.', priceDZD: 2800, durationMinutes: 60, isActive: true, sortOrder: 2 },
  { id: 'svc-3', centerId: 'center-1', name: 'Coloration', category: 'hair', description: 'Coloration complète avec protection.', priceDZD: 6500, durationMinutes: 120, isActive: true, sortOrder: 3 },
  { id: 'svc-4', centerId: 'center-1', name: 'Manucure', category: 'nails', description: 'Soin des mains et vernis semi-permanent.', priceDZD: 2000, durationMinutes: 45, isActive: true, sortOrder: 4 },
  { id: 'svc-5', centerId: 'center-2', name: 'Nettoyage de peau', category: 'skincare', description: 'Soin hydratant et purifiant.', priceDZD: 3500, durationMinutes: 60, isActive: true, sortOrder: 1 },
  { id: 'svc-6', centerId: 'center-2', name: 'Pose gel', category: 'nails', description: 'Pose gel avec décoration.', priceDZD: 3000, durationMinutes: 75, isActive: true, sortOrder: 2 },
  { id: 'svc-7', centerId: 'center-3', name: 'Hammam et gommage', category: 'hammam', description: 'Gommage au savon noir et rinçage.', priceDZD: 2500, durationMinutes: 60, isActive: true, sortOrder: 1 },
  { id: 'svc-8', centerId: 'center-3', name: 'Massage à l\'argan', category: 'hammam', description: 'Massage relaxant à l\'huile d\'argan.', priceDZD: 4000, durationMinutes: 45, isActive: true, sortOrder: 2 },
  { id: 'svc-9', centerId: 'center-4', name: 'Maquillage mariée', category: 'bridal', description: 'Maquillage longue tenue pour le grand jour.', priceDZD: 12000, durationMinutes: 90, isActive: true, sortOrder: 1 },
  { id: 'svc-10', centerId: 'center-4', name: 'Essai maquillage', category: 'bridal', description: 'Séance d\'essai avant la cérémonie.', priceDZD: 5000, durationMinutes: 60, isActive: true, sortOrder: 2 },
  { id: 'svc-11', centerId: 'center-5', name: 'Manucure russe', category: 'nails', description: 'Technique russe précise et durable.', priceDZD: 2800, durationMinutes: 60, isActive: true, sortOrder: 1 },
];

export const mockSpecialists: Specialist[] = [
  { id: 'sp-1', centerId: 'center-1', name: 'Samira', avatarUrl: 'https://randomuser.me/api/portraits/women/91.jpg', workingDays: [0, 1, 2, 3, 4, 6], serviceIds: ['svc-1', 'svc-2', 'svc-3'], isActive: true },
  { id: 'sp-2', centerId: 'center-1', name: 'Nadia', avatarUrl: 'https://randomuser.me/api/portraits/women/44.jpg', workingDays: [1, 2, 3, 4, 6], serviceIds: ['svc-4', 'svc-1'], isActive: true },
  { id: 'sp-3', centerId: 'center-2', name: 'Lina', avatarUrl: 'https://randomuser.me/api/portraits/women/32.jpg', workingDays: [0, 1, 2, 3, 4, 6], serviceIds: ['svc-5', 'svc-6'], isActive: true },
  { id: 'sp-4', centerId: 'center-3', name: 'Wiam', avatarUrl: 'https://randomuser.me/api/portraits/women/65.jpg', workingDays: [0, 1, 2, 3, 4, 5, 6], serviceIds: ['svc-7', 'svc-8'], isActive: true },
  { id: 'sp-5', centerId: 'center-4', name: 'Nour', avatarUrl: 'https://randomuser.me/api/portraits/women/28.jpg', workingDays: [0, 1, 2, 3, 4, 6], serviceIds: ['svc-9', 'svc-10'], isActive: true },
  { id: 'sp-6', centerId: 'center-5', name: 'Sabrine', avatarUrl: 'https://randomuser.me/api/portraits/women/12.jpg', workingDays: [0, 1, 2, 3, 4, 6], serviceIds: ['svc-11'], isActive: true },
];

export function buildInitialBookings(): Booking[] {
  const days = nextDays(10);
  const past = nextDays(1);
  return [
    {
      id: Crypto.randomUUID(),
      referenceCode: 'BC-7K2M9X',
      customerId: CUSTOMER_ID,
      customerName: 'Amina Boudiaf',
      centerId: 'center-1',
      specialistId: 'sp-1',
      serviceIds: ['svc-2'],
      date: days[1],
      startTime: '14:00',
      endTime: '15:00',
      totalPriceDZD: 2800,
      paymentMethod: 'cash',
      status: 'confirmed',
      cancelReason: '',
      isWalkIn: false,
      created_at: nowISO(),
    },
    {
      id: Crypto.randomUUID(),
      referenceCode: 'BC-4P8QWD',
      customerId: 'customer-2',
      customerName: 'Meriem Khelifi',
      centerId: 'center-1',
      specialistId: 'sp-1',
      serviceIds: ['svc-3'],
      date: days[0],
      startTime: '10:00',
      endTime: '12:00',
      totalPriceDZD: 6500,
      paymentMethod: 'cash',
      status: 'confirmed',
      cancelReason: '',
      isWalkIn: false,
      created_at: nowISO(),
    },
    {
      id: Crypto.randomUUID(),
      referenceCode: 'BC-9ZT3NA',
      customerId: 'customer-3',
      customerName: 'Rania Saidi',
      centerId: 'center-1',
      specialistId: 'sp-2',
      serviceIds: ['svc-4'],
      date: days[0],
      startTime: '13:00',
      endTime: '13:45',
      totalPriceDZD: 2000,
      paymentMethod: 'cash',
      status: 'pending',
      cancelReason: '',
      isWalkIn: false,
      created_at: nowISO(),
    },
    {
      id: Crypto.randomUUID(),
      referenceCode: 'BC-2HV6RB',
      customerId: CUSTOMER_ID,
      customerName: 'Amina Boudiaf',
      centerId: 'center-3',
      specialistId: 'sp-4',
      serviceIds: ['svc-7'],
      date: '2025-01-10',
      startTime: '16:00',
      endTime: '17:00',
      totalPriceDZD: 2500,
      paymentMethod: 'cash',
      status: 'completed',
      cancelReason: '',
      isWalkIn: false,
      created_at: nowISO(),
    },
    {
      id: Crypto.randomUUID(),
      referenceCode: 'BC-6LC5FE',
      customerId: CUSTOMER_ID,
      customerName: 'Amina Boudiaf',
      centerId: 'center-2',
      specialistId: 'sp-3',
      serviceIds: ['svc-6'],
      date: past[0] > '2025-01-01' ? '2025-01-03' : past[0],
      startTime: '11:00',
      endTime: '12:15',
      totalPriceDZD: 3000,
      paymentMethod: 'cash',
      status: 'cancelled',
      cancelReason: 'Empêchement',
      isWalkIn: false,
      created_at: nowISO(),
    },
  ];
}

export const mockReviews: Review[] = [
  { id: 'rev-1', bookingId: 'x1', customerId: 'customer-4', customerName: 'Sarah M.', centerId: 'center-1', rating: 5, comment: 'Accueil chaleureux et brushing parfait.', created_at: nowISO() },
  { id: 'rev-2', bookingId: 'x2', customerId: 'customer-5', customerName: 'Imane B.', centerId: 'center-1', rating: 4, comment: 'Très professionnelles, un peu d\'attente.', created_at: nowISO() },
  { id: 'rev-3', bookingId: 'x3', customerId: 'customer-6', customerName: 'Khadija L.', centerId: 'center-3', rating: 5, comment: 'Le meilleur hammam de la ville.', created_at: nowISO() },
];

export function buildInitialAvailability(): Availability[] {
  const days = nextDays(14);
  return [
    { id: Crypto.randomUUID(), centerId: 'center-1', date: days[5], startTime: '09:00', endTime: '18:00', status: 'closed', reason: 'Jour férié' },
    { id: Crypto.randomUUID(), centerId: 'center-1', date: days[2], startTime: '12:00', endTime: '13:00', status: 'blocked', reason: 'Pause déjeuner prolongée' },
  ];
}

export const mockFavourites: Favourite[] = [
  { id: 'fav-1', userId: CUSTOMER_ID, centerId: 'center-3' },
];

export function buildInitialNotifications(): AppNotification[] {
  return [
    { id: 'n1', userId: CUSTOMER_ID, type: 'reminder', title: 'Rappel de rendez-vous', body: 'Salon Yasmine demain à 14:00.', isRead: false, created_at: nowISO() },
    { id: 'n2', userId: CUSTOMER_ID, type: 'system', title: 'Bienvenue', body: 'Réservez votre premier créneau en quelques secondes.', isRead: true, created_at: nowISO() },
    { id: 'n3', userId: OWNER_ID, type: 'booking', title: 'Nouvelle réservation', body: 'Rania Saidi a réservé une manucure aujourd\'hui à 13:00.', isRead: false, created_at: nowISO() },
  ];
}