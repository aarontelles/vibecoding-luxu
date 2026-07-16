'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { setLocale } from '@/app/actions';
import { Locale, locales } from '@/lib/i18n';

const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
};

const LANGUAGE_FLAGS: Record<Locale, string> = {
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
};

export default function LanguageSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageChange = (locale: Locale) => {
    setIsOpen(false);
    if (locale !== currentLocale) {
      startTransition(() => {
        setLocale(locale);
      });
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-nordic-dark hover:bg-black/5 transition-colors opacity-80 hover:opacity-100 disabled:opacity-50"
        disabled={isPending}
      >
        <span className="text-base leading-none">{LANGUAGE_FLAGS[currentLocale]}</span>
        <span className="hidden sm:inline ml-1">{LANGUAGE_NAMES[currentLocale]}</span>
        <span className="sm:hidden ml-1">{currentLocale.toUpperCase()}</span>
        <span className={`material-icons text-sm transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-black/5 overflow-hidden z-50">
          <div className="py-1">
            {locales.map((loc) => (
              <button
                key={loc}
                onClick={() => handleLanguageChange(loc)}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                  loc === currentLocale
                    ? 'bg-mosque/5 text-mosque font-medium'
                    : 'text-nordic-dark hover:bg-black/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base leading-none">{LANGUAGE_FLAGS[loc]}</span>
                  <span>{LANGUAGE_NAMES[loc]}</span>
                </div>
                {loc === currentLocale && (
                  <span className="material-icons text-sm">check</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
