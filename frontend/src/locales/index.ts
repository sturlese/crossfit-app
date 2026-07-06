import enCommon from './en/common.json';
import esCommon from './es/common.json';
import ptCommon from './pt/common.json';
import itCommon from './it/common.json';
import frCommon from './fr/common.json';

export const resources = {
  en: {
    common: enCommon,
  },
  es: {
    common: esCommon,
  },
  pt: {
    common: ptCommon,
  },
  it: {
    common: itCommon,
  },
  fr: {
    common: frCommon,
  },
};

export const defaultLanguage = 'en';
export const supportedLanguages = ['en', 'es', 'pt', 'it', 'fr'];

export const languageLabels = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  it: 'Italiano',
  fr: 'Français',
};