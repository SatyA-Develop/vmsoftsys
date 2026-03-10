'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../translations/en.json';
import hi from '../translations/hi.json';
import es from '../translations/es.json';
import fr from '../translations/fr.json';

type Translations = typeof en;

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (path: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<string, any> = {
  'en-US': en,
  'en-GB': en,
  'hi-IN': hi,
  'es-ES': es,
  'fr-FR': fr,
  // Fallbacks
  'en': en,
  'hi': hi,
  'es': es,
  'fr': fr
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState('en-US');

  useEffect(() => {
    const savedPrefs = localStorage.getItem('userPreferences');
    if (savedPrefs) {
      const { language: savedLang } = JSON.parse(savedPrefs);
      if (savedLang) setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    const savedPrefs = localStorage.getItem('userPreferences');
    const prefs = savedPrefs ? JSON.parse(savedPrefs) : {};
    localStorage.setItem('userPreferences', JSON.stringify({ ...prefs, language: lang }));
  };

  const t = (path: string): string => {
    const keys = path.split('.');
    let current: any = translations[language] || translations['en-US'];

    for (const key of keys) {
      if (current && current[key]) {
        current = current[key];
      } else {
        // Fallback to English if key missing in current language
        let fallback = translations['en-US'];
        for (const fKey of keys) {
          if (fallback && fallback[fKey]) {
            fallback = fallback[fKey];
          } else {
            return path; // Return key if not found at all
          }
        }
        return fallback;
      }
    }

    return typeof current === 'string' ? current : path;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
