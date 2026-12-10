import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ta from './ta.json';

const savedLang =
  typeof window !== 'undefined' ? localStorage.getItem('rentara_lang') || 'en' : 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ta: { translation: ta },
  },
  lng: savedLang === 'ta' ? 'ta' : 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function setAppLanguage(lang: 'en' | 'ta') {
  i18n.changeLanguage(lang);
  if (typeof window !== 'undefined') {
    localStorage.setItem('rentara_lang', lang);
    document.documentElement.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
  }
}

export default i18n;
