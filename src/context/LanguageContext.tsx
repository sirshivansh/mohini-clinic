'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MotionConfig } from 'framer-motion';
import type { Lang, SymptomChipId } from '@/types';
import { getDict, type Dict } from '@/i18n';

const STORAGE_KEY = 'mohini_clinic_lang';

interface LanguageContextValue {
  lang: Lang;
  dict: Dict;
  mounted: boolean;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  isBookingOpen: boolean;
  preselectedSymptom: SymptomChipId | null;
  openBooking: (symptom?: SymptomChipId) => void;
  closeBooking: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [mounted, setMounted] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedSymptom, setPreselectedSymptom] =
    useState<SymptomChipId | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') {
        setLangState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = lang;
    if (lang === 'hi') {
      document.documentElement.classList.add('devanagari-safe');
    } else {
      document.documentElement.classList.remove('devanagari-safe');
    }
  }, [lang, mounted]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === 'en' ? 'hi' : 'en';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  const openBooking = useCallback((symptom?: SymptomChipId) => {
    setPreselectedSymptom(typeof symptom === 'string' ? symptom : null);
    setIsBookingOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setIsBookingOpen(false);
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dict: getDict(lang),
      mounted,
      setLang,
      toggleLang,
      isBookingOpen,
      preselectedSymptom,
      openBooking,
      closeBooking,
    }),
    [
      lang,
      mounted,
      setLang,
      toggleLang,
      isBookingOpen,
      preselectedSymptom,
      openBooking,
      closeBooking,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <LanguageContext.Provider value={value}>
        {children}
      </LanguageContext.Provider>
    </MotionConfig>
  );
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLang must be used within a LanguageProvider');
  }
  return ctx;
}
