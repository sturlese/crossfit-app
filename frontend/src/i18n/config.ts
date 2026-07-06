import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources, defaultLanguage, supportedLanguages } from '../locales';
import * as Localization from 'expo-localization';
import { createLogger } from '../services/logging';

const log = createLogger('i18n');

// Get device language synchronously for initial i18n setup
const getDeviceLanguageSync = (): string => {
  try {
    const deviceLocales = Localization.getLocales();
    if (deviceLocales && deviceLocales.length > 0) {
      for (const locale of deviceLocales) {
        const languageCode = locale.languageCode;
        if (languageCode && supportedLanguages.includes(languageCode)) {
          return languageCode;
        }
        const baseLanguage = languageCode?.split('-')[0];
        if (baseLanguage && supportedLanguages.includes(baseLanguage)) {
          return baseLanguage;
        }
      }
    }
    return defaultLanguage;
  } catch {
    return defaultLanguage;
  }
};

// Initialize i18n with device language (will be overridden by user settings if available)
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getDeviceLanguageSync(),
    fallbackLng: defaultLanguage,
    debug: __DEV__,
    
    // Use common namespace by default
    defaultNS: 'common',
    ns: ['common'],
    
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    
    // React options
    react: {
      useSuspense: false,
    },
  });

// Language sync is intentionally left to I18nProvider, not done here.
log.info(`i18n initialized with language: ${i18n.language}`);

export default i18n;