"use client";

import { createContext, useState, useEffect, type ReactNode } from 'react';
import enMessages from '@/messages/en.json';
import esMessages from '@/messages/es.json';

type Locale = 'en' | 'es';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  messages: Record<string, string>;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const messagesMap = {
  en: enMessages,
  es: esMessages,
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');

  useEffect(() => {
    const browserLang = navigator.language.split('-')[0];
    if (browserLang === 'es') {
      setLocale('es');
    }
  }, []);

  const value = {
    locale,
    setLocale,
    messages: messagesMap[locale],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
