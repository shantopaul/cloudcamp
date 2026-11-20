'use client';
import { useAppStore } from '@/lib/store';
import { translations, type TranslationKey, type Lang } from '@/lib/i18n';

export function useTranslation() {
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);

  const t = (key: TranslationKey): string => {
    const entry = translations[key];
    return entry ? entry[lang] : key;
  };

  const toggleLang = () => {
    setLang(lang === 'bn' ? 'en' : 'bn');
  };

  return { t, lang, setLang, toggleLang };
}
