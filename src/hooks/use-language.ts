"use client";

import { useContext } from 'react';
import { LanguageContext } from '@/context/language-provider';

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }

  const { messages } = context;

  const t = (key: keyof typeof messages) => {
    return messages[key] || key;
  };

  return { ...context, t };
}
