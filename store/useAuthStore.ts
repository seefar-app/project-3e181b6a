import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import type { Role, User } from '@/types';
import { mockUsers } from '@/constants/mockData';
import { isValidDzPhone, normalizeDzPhone } from '@/utils/format';

const KEY = 'jamalik_session';
const OTP_CODE = '123456';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSubmitting: boolean;
  authError: string | null;
  pendingPhone: string | null;
  otpSent: boolean;
  initializeAuth: () => Promise<void>;
  requestOtp: (phone: string) => Promise<boolean>;
  login: (phone: string, otp: string) => Promise<boolean>;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  signup: (data: { fullName: string; phone: string; otp: string; role: Role; wilaya: string }) => Promise<boolean>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function persist(user: User | null) {
  try {
    if (user) await SecureStore.setItemAsync(KEY, JSON.stringify(user));
    else await SecureStore.deleteItemAsync(KEY);
  } catch {
    // storage unavailable, session stays in memory
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isSubmitting: false,
  authError: null,
  pendingPhone: null,
  otpSent: false,

  initializeAuth: async () => {
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      if (raw) {
        const user = JSON.parse(raw) as User;
        set({ user, isAuthenticated: true });
      }
    } catch {
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isInitializing: false });
    }
  },

  requestOtp: async (phone) => {
    set({ isSubmitting: true, authError: null });
    try {
      await wait(500);
      if (!isValidDzPhone(phone)) {
        set({ authError: 'Numéro invalide. Format: 05XX XX XX XX ou +213 5XX XX XX XX', isSubmitting: false });
        return false;
      }
      set({ pendingPhone: normalizeDzPhone(phone), otpSent: true, isSubmitting: false });
      return true;
    } catch {
      set({ authError: 'Impossible d\'envoyer le code. Réessayez.', isSubmitting: false });
      return false;
    }
  },

  login: async (phone, otp) => {
    set({ isSubmitting: true, authError: null });
    try {
      await wait(500);
      if (otp !== OTP_CODE) {
        set({ authError: 'Code incorrect. Utilisez 123456 pour la démo.', isSubmitting: false });
        return false;
      }
      const normalized = normalizeDzPhone(phone);
      const found = mockUsers.find((u) => u.phone === normalized);
      if (!found) {
        set({ authError: 'Aucun compte pour ce numéro. Créez un compte.', isSubmitting: false });
        return false;
      }
      await persist(found);
      set({ user: found, isAuthenticated: true, isSubmitting: false, otpSent: false, pendingPhone: null });
      return true;
    } catch {
      set({ authError: 'Connexion impossible. Réessayez.', isSubmitting: false });
      return false;
    }
  },

  loginWithEmail: async (email, password) => {
    set({ isSubmitting: true, authError: null });
    try {
      await wait(500);
      const found = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found || password.length < 4) {
        set({ authError: 'E-mail ou mot de passe incorrect.', isSubmitting: false });
        return false;
      }
      await persist(found);
      set({ user: found, isAuthenticated: true, isSubmitting: false });
      return true;
    } catch {
      set({ authError: 'Connexion impossible. Réessayez.', isSubmitting: false });
      return false;
    }
  },

  signup: async ({ fullName, phone, otp, role, wilaya }) => {
    set({ isSubmitting: true, authError: null });
    try {
      await wait(600);
      if (fullName.trim().length < 3) {
        set({ authError: 'Entrez votre nom complet.', isSubmitting: false });
        return false;
      }
      if (!isValidDzPhone(phone)) {
        set({ authError: 'Numéro invalide.', isSubmitting: false });
        return false;
      }
      if (otp !== OTP_CODE) {
        set({ authError: 'Code incorrect. Utilisez 123456 pour la démo.', isSubmitting: false });
        return false;
      }
      const user: User = {
        id: Crypto.randomUUID(),
        role,
        fullName: fullName.trim(),
        phone: normalizeDzPhone(phone),
        email: '',
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=2dd4bf&color=fff&size=200`,
        preferredLanguage: 'fr',
        wilaya,
        created_at: new Date().toISOString(),
      };
      await persist(user);
      set({ user, isAuthenticated: true, isSubmitting: false, otpSent: false, pendingPhone: null });
      return true;
    } catch {
      set({ authError: 'Inscription impossible. Réessayez.', isSubmitting: false });
      return false;
    }
  },

  updateProfile: async (patch) => {
    try {
      const current = get().user;
      if (!current) return;
      const next = { ...current, ...patch };
      await persist(next);
      set({ user: next });
    } catch {
      set({ authError: 'Mise à jour impossible.' });
    }
  },

  logout: async () => {
    try {
      await persist(null);
    } finally {
      set({ user: null, isAuthenticated: false, authError: null, otpSent: false, pendingPhone: null });
    }
  },

  clearError: () => set({ authError: null }),
}));