import {createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {AppIcon} from '../components/AppIcon';
import {applyDomTranslation, disconnectDomTranslation} from './autoTranslate';

export type Language = 'ar' | 'en';

interface LanguageContextValue {
  lang: Language;
  isAr: boolean;
  isEn: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (next: Language) => void;
  toggleLang: () => void;
  tr: (ar: string, en: string) => string;
}

const STORAGE_KEY = 'athar_lang_v1';

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ar';
}

export function LanguageProvider({children}: {children: ReactNode}) {
  const [lang, setLangState] = useState<Language>(() => readInitialLanguage());

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === 'ar' ? 'en' : 'ar';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.dir = dir;

    applyDomTranslation(lang);

    return () => {
      disconnectDomTranslation();
    };
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isAr: lang === 'ar',
      isEn: lang === 'en',
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      setLang,
      toggleLang,
      tr: (ar: string, en: string) => (lang === 'ar' ? ar : en),
    }),
    [lang, setLang, toggleLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

interface LanguageToggleProps {
  className?: string;
  compact?: boolean;
}

export function LanguageToggle({className = '', compact = false}: LanguageToggleProps) {
  const {lang, toggleLang} = useLanguage();
  return (
    <button
      type="button"
      onClick={toggleLang}
      data-no-translate="true"
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
      title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
      className={
        className ||
        `inline-flex items-center justify-center gap-1.5 ${
          compact ? 'h-9 px-2.5 text-[11.5px]' : 'h-9 px-3 text-[12px]'
        } rounded-xl bg-[#F0F3FF] hover:bg-[#DEE8FF] text-[#003D60] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0`
      }
    >
      <AppIcon name="auto_stories" size={14} className="hidden" />
      <span className="leading-none">{lang === 'ar' ? 'EN' : 'عربي'}</span>
    </button>
  );
}
