import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Lang } from '@/types';
import { translate } from '@/constants/i18n';

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => Promise<void>;
  hydrateLang: () => Promise<void>;
  t: (key: string) => string;
}

export const useLangStore = create<LangState>((set, get) => ({
  lang: 'fr',
  setLang: async (lang) => {
    try {
      set({ lang });
      await AsyncStorage.setItem('jamalik_lang', lang);
    } catch {
      set({ lang });
    }
  },
  hydrateLang: async () => {
    try {
      const saved = await AsyncStorage.getItem('jamalik_lang');
      if (saved === 'ar' || saved === 'fr' || saved === 'en') set({ lang: saved });
    } catch {
      // keep default
    }
  },
  t: (key) => translate(get().lang, key),
}));

export function useT() {
  const lang = useLangStore((s) => s.lang);
  return {
    lang,
    isRTL: lang === 'ar',
    t: (key: string) => translate(lang, key),
  };
}