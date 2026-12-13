import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import { LayoutAnimation } from 'react-native';
import type {
  AppNotification,
  Availability,
  Booking,
  BookingStatus,
  Center,
  Favourite,
  Review,
  Service,
  Specialist,
  TimeSlot,
} from '@/types';
import {
  buildInitialAvailability,
  buildInitialBookings,
  buildInitialNotifications,
  mockCenters,
  mockFavourites,
  mockReviews,
  mockServices,
  mockSpecialists,
} from '@/constants/mockData';
import { hoursUntil, minutesToTime, refCode, timeToMinutes } from '@/utils/format';
import { parseISO } from 'date-fns';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface CreateBookingInput {
  customerId: string;
  customerName: string;
  centerId: string;
  specialistId: string;
  serviceIds: string[];
  date: string;
  startTime: string;
  isWalkIn?: boolean;
}

interface StoreState {
  centers: Center[];
  services: Service[];
  specialists: Specialist[];
  bookings: Booking[];
  availability: Availability[];
  reviews: Review[];
  favourites: Favourite[];
  notifications: AppNotification[];
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;
  lastSync: string;

  loadAll: () => Promise<void>;
  refresh: () => Promise<void>;
  getSlots: (centerId: string, specialistId: string, date: string, durationMin: number) => TimeSlot[];
  createBooking: (input: CreateBookingInput) => Promise<{ ok: boolean; booking?: Booking; error?: string }>;
  updateBookingStatus: (id: string, status: BookingStatus, reason?: string) => Promise<void>;
  rescheduleBooking: (id: string, date: string, startTime: string) => Promise<{ ok: boolean; error?: string }>;
  cancelBooking: (id: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
  addReview: (r: { bookingId: string; customerId: string; customerName: string; centerId: string; rating: number; comment: string }) => Promise<void>;
  toggleFavourite: (userId: string, centerId: string) => Promise<void>;
  closeDate: (centerId: string, date: string, reason: string) => Promise<void>;
  reopenDate: (centerId: string, date: string) => Promise<void>;
  blockRange: (centerId: string, date: string, startTime: string, endTime: string, reason: string) => Promise<void>;
  upsertService: (service: Partial<Service> & { centerId: string; name: string }) => Promise<void>;
  archiveService: (id: string) => Promise<void>;
  markNotificationsRead: (userId: string) => Promise<void>;
  simulateIncoming: (centerId: string) => void;
}

function slotBlocked(av: Availability[], centerId: string, specialistId: string, date: string, start: number, end: number): boolean {
  return av.some((a) => {
    if (a.centerId !== centerId || a.date !== date) return false;
    if (a.specialistId && a.specialistId !== specialistId) return false;
    if (a.status === 'closed') return true;
    if (a.status === 'blocked') {
      const s = timeToMinutes(a.startTime);
      const e = timeToMinutes(a.endTime);
      return start < e && end > s;
    }
    return false;
  });
}

export const useStore = create<StoreState>((set, get) => ({
  centers: [],
  services: [],
  specialists: [],
  bookings: [],
  availability: [],
  reviews: [],
  favourites: [],
  notifications: [],
  isLoading: true,
  error: null,
  isOnline: true,
  lastSync: new Date().toISOString(),

  loadAll: async () => {
    set({ isLoading: true, error: null });
    try {
      await wait(450);
      set({
        centers: mockCenters,
        services: mockServices,
        specialists: mockSpecialists,
        bookings: buildInitialBookings(),
        availability: buildInitialAvailability(),
        reviews: mockReviews,
        favourites: mockFavourites,
        notifications: buildInitialNotifications(),
        isLoading: false,
        lastSync: new Date().toISOString(),
      });
    } catch {
      set({ error: 'Chargement impossible', isLoading: false });
    }
  },

  refresh: async () => {
    try {
      await wait(500);
      set({ lastSync: new Date().toISOString(), isOnline: true });
    } catch {
      set({ error: 'Synchronisation impossible', isOnline: false });
    }
  },

  getSlots: (centerId, specialistId, date, durationMin) => {
    const { bookings, availability, specialists } = get();
    const sp = specialists.find((s) => s.id === specialistId);
    if (!sp) return [];
    const dow = parseISO(date).getDay();
    if (!sp.workingDays.includes(dow)) return [];
    const open = 9 * 60;
    const close = 18 * 60;
    const slots: TimeSlot[] = [];
    const step = 30;
    for (let t = open; t + durationMin <= close; t += step) {
      const end = t + durationMin;
      const taken = bookings.some(
        (b) =>
          b.centerId === centerId &&
          b.specialistId === specialistId &&
          b.date === date &&
          b.status !== 'cancelled' &&
          b.status !== 'no_show' &&
          timeToMinutes(b.startTime) < end &&
          timeToMinutes(b.endTime) > t
      );
      const blocked = slotBlocked(availability, centerId, specialistId, date, t, end);
      slots.push({
        id: `${specialistId}-${date}-${t}`,
        centerId,
        specialistId,
        date,
        startTime: minutesToTime(t),
        endTime: minutesToTime(end),
        isBooked: taken || blocked,
      });
    }
    return slots;
  },

  createBooking: async (input) => {
    try {
      await wait(500);
      const { services, getSlots } = get();
      const chosen = services.filter((s) => input.serviceIds.includes(s.id));
      if (chosen.length === 0) return { ok: false, error: 'Aucun service choisi' };
      const duration = chosen.reduce((a, s) => a + s.durationMinutes, 0);
      const total = chosen.reduce((a, s) => a + s.priceDZD, 0);
      const slots = getSlots(input.centerId, input.specialistId, input.date, duration);
      const wanted = slots.find((s) => s.startTime === input.startTime);
      if (!wanted || wanted.isBooked) return { ok: false, error: 'slot_taken' };
      const start = timeToMinutes(input.startTime);
      const booking: Booking = {
        id: Crypto.randomUUID(),
        referenceCode: refCode(),
        customerId: input.customerId,
        customerName: input.customerName,
        centerId: input.centerId,
        specialistId: input.specialistId,
        serviceIds: input.serviceIds,
        date: input.date,
        startTime: input.startTime,
        endTime: minutesToTime(start + duration),
        totalPriceDZD: total,
        paymentMethod: 'cash',
        status: input.isWalkIn ? 'confirmed' : 'pending',
        cancelReason: '',
        isWalkIn: !!input.isWalkIn,
        created_at: new Date().toISOString(),
      };
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      const center = get().centers.find((c) => c.id === input.centerId);
      const note: AppNotification = {
        id: Crypto.randomUUID(),
        userId: input.customerId,
        type: 'booking',
        title: 'Réservation enregistrée',
        body: `${center?.name ?? 'Centre'} le ${input.date} à ${input.startTime}. Rappel SMS 24 h avant.`,
        isRead: false,
        created_at: new Date().toISOString(),
      };
      set((s) => ({ bookings: [booking, ...s.bookings], notifications: [note, ...s.notifications] }));
      return { ok: true, booking };
    } catch {
      return { ok: false, error: 'Erreur de réservation' };
    }
  },

  updateBookingStatus: async (id, status, reason = '') => {
    try {
      await wait(250);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      set((s) => ({
        bookings: s.bookings.map((b) => (b.id === id ? { ...b, status, cancelReason: reason || b.cancelReason } : b)),
      }));
    } catch {
      set({ error: 'Mise à jour impossible' });
    }
  },

  rescheduleBooking: async (id, date, startTime) => {
    try {
      await wait(400);
      const { bookings, getSlots } = get();
      const b = bookings.find((x) => x.id === id);
      if (!b) return { ok: false, error: 'Réservation introuvable' };
      const duration = timeToMinutes(b.endTime) - timeToMinutes(b.startTime);
      const others = bookings.filter((x) => x.id !== id);
      const prev = get().bookings;
      set({ bookings: others });
      const slots = getSlots(b.centerId, b.specialistId, date, duration);
      const wanted = slots.find((s) => s.startTime === startTime);
      if (!wanted || wanted.isBooked) {
        set({ bookings: prev });
        return { ok: false, error: 'slot_taken' };
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      set({
        bookings: prev.map((x) =>
          x.id === id
            ? { ...x, date, startTime, endTime: minutesToTime(timeToMinutes(startTime) + duration), status: 'pending' as BookingStatus }
            : x
        ),
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Report impossible' };
    }
  },

  cancelBooking: async (id, reason) => {
    try {
      await wait(300);
      const b = get().bookings.find((x) => x.id === id);
      if (!b) return { ok: false, error: 'Réservation introuvable' };
      if (hoursUntil(b.date, b.startTime) < 24) return { ok: false, error: 'late' };
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      set((s) => ({
        bookings: s.bookings.map((x) => (x.id === id ? { ...x, status: 'cancelled' as BookingStatus, cancelReason: reason } : x)),
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Annulation impossible' };
    }
  },

  addReview: async (r) => {
    try {
      await wait(300);
      const review: Review = { id: Crypto.randomUUID(), ...r, created_at: new Date().toISOString() };
      set((s) => {
        const mine = [...s.reviews, review].filter((x) => x.centerId === r.centerId);
        const avg = mine.reduce((a, x) => a + x.rating, 0) / mine.length;
        return {
          reviews: [review, ...s.reviews],
          centers: s.centers.map((c) =>
            c.id === r.centerId ? { ...c, rating: Math.round(avg * 10) / 10, reviewCount: c.reviewCount + 1 } : c
          ),
        };
      });
    } catch {
      set({ error: 'Avis non enregistré' });
    }
  },

  toggleFavourite: async (userId, centerId) => {
    try {
      const exists = get().favourites.find((f) => f.userId === userId && f.centerId === centerId);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      if (exists) set((s) => ({ favourites: s.favourites.filter((f) => f.id !== exists.id) }));
      else set((s) => ({ favourites: [...s.favourites, { id: Crypto.randomUUID(), userId, centerId }] }));
    } catch {
      set({ error: 'Favori non mis à jour' });
    }
  },

  closeDate: async (centerId, date, reason) => {
    try {
      await wait(250);
      const entry: Availability = {
        id: Crypto.randomUUID(),
        centerId,
        date,
        startTime: '09:00',
        endTime: '18:00',
        status: 'closed',
        reason,
      };
      set((s) => ({ availability: [...s.availability.filter((a) => !(a.centerId === centerId && a.date === date && a.status === 'closed')), entry] }));
    } catch {
      set({ error: 'Fermeture impossible' });
    }
  },

  reopenDate: async (centerId, date) => {
    try {
      await wait(250);
      set((s) => ({ availability: s.availability.filter((a) => !(a.centerId === centerId && a.date === date)) }));
    } catch {
      set({ error: 'Réouverture impossible' });
    }
  },

  blockRange: async (centerId, date, startTime, endTime, reason) => {
    try {
      await wait(250);
      const entry: Availability = { id: Crypto.randomUUID(), centerId, date, startTime, endTime, status: 'blocked', reason };
      set((s) => ({ availability: [...s.availability, entry] }));
    } catch {
      set({ error: 'Blocage impossible' });
    }
  },

  upsertService: async (svc) => {
    try {
      await wait(250);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      if (svc.id) {
        set((s) => ({ services: s.services.map((x) => (x.id === svc.id ? { ...x, ...svc } as Service : x)) }));
      } else {
        const created: Service = {
          id: Crypto.randomUUID(),
          centerId: svc.centerId,
          name: svc.name,
          category: svc.category ?? 'hair',
          description: svc.description ?? '',
          priceDZD: svc.priceDZD ?? 0,
          durationMinutes: svc.durationMinutes ?? 30,
          isActive: true,
          sortOrder: get().services.filter((x) => x.centerId === svc.centerId).length + 1,
        };
        set((s) => ({ services: [...s.services, created] }));
      }
    } catch {
      set({ error: 'Service non enregistré' });
    }
  },

  archiveService: async (id) => {
    try {
      await wait(200);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      set((s) => ({ services: s.services.map((x) => (x.id === id ? { ...x, isActive: !x.isActive } : x)) }));
    } catch {
      set({ error: 'Archivage impossible' });
    }
  },

  markNotificationsRead: async (userId) => {
    try {
      set((s) => ({ notifications: s.notifications.map((n) => (n.userId === userId ? { ...n, isRead: true } : n)) }));
    } catch {
      // ignore
    }
  },

  simulateIncoming: (centerId) => {
    const sps = get().specialists.filter((s) => s.centerId === centerId);
    const svc = get().services.find((s) => s.centerId === centerId && s.isActive);
    if (!sps.length || !svc) return;
    const sp = sps[0];
    const date = new Date().toISOString().slice(0, 10);
    const slots = get().getSlots(centerId, sp.id, date, svc.durationMinutes).filter((s) => !s.isBooked);
    if (!slots.length) return;
    const pick = slots[slots.length - 1];
    void get().createBooking({
      customerId: 'customer-live',
      customerName: 'Lamia Rahmani',
      centerId,
      specialistId: sp.id,
      serviceIds: [svc.id],
      date,
      startTime: pick.startTime,
    });
  },
}));