'use client';

import React, { createContext, useContext } from 'react';
import { Locale } from '@/lib/i18n';

type Dictionary = Record<string, Record<string, string>>;

interface TranslationsContextType {
  dictionary: Dictionary;
  locale: Locale;
}

const TranslationsContext = createContext<TranslationsContextType | null>(null);

export function TranslationsProvider({
  children,
  dictionary,
  locale,
}: {
  children: React.ReactNode;
  dictionary: Dictionary;
  locale: Locale;
}) {
  return (
    <TranslationsContext.Provider value={{ dictionary, locale }}>
      {children}
    </TranslationsContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationsContext);
  
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationsProvider');
  }

  const { dictionary, locale } = context;

  const t = (path: string) => {
    const keys = path.split('.');
    let result: any = dictionary;
    
    for (const key of keys) {
      if (result === undefined) return path;
      result = result[key];
    }
    
    return result || path;
  };

  return { t, locale, dictionary };
}
