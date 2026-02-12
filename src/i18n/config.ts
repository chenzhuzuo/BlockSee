import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import zhTranslations from '../locales/zh.json';
import enTranslations from '../locales/en.json';

const resources = {
  zh: { translation: zhTranslations },
  en: { translation: enTranslations }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    detection: {
      order: ['navigator', 'htmlTag'],
      caches: []
    },
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
