import * as Localization from 'expo-localization';
import { supportedLanguages } from '../locales';
import { createLogger } from '../services/logging';

const log = createLogger('DeviceLanguage');

/**
 * Detects the device's preferred language
 * @returns {string} Language code supported by the app ('en', 'es', 'pt', 'it', 'fr')
 */
export const getDeviceLanguage = (): string => {
  try {
    const deviceLocales = Localization.getLocales();

    if (deviceLocales && deviceLocales.length > 0) {
      // deviceLocales is ordered by the user's language preference
      for (const locale of deviceLocales) {
        const languageCode = locale.languageCode;

        if (!languageCode) {
          continue;
        }

        if (supportedLanguages.includes(languageCode)) {
          log.debug(`Device language detected: ${languageCode}`);
          return languageCode;
        }

        // Fall back to the base language of a variant (e.g. 'en-US' -> 'en')
        const baseLanguage = languageCode.split('-')[0];
        if (supportedLanguages.includes(baseLanguage)) {
          log.debug(`Device language detected (base): ${baseLanguage} from ${languageCode}`);
          return baseLanguage;
        }
      }
    }

    log.debug('No supported device language found, defaulting to English');
    return 'en';
  } catch (error) {
    log.error('Error detecting device language:', error);
    return 'en';
  }
};

/**
 * Maps common languages to our supported codes
 * Useful for special cases where the device code doesn't match exactly
 */
const LANGUAGE_MAPPING: Record<string, string> = {
  'en': 'en',      // English
  'es': 'es',      // Spanish
  'pt': 'pt',      // Portuguese
  'it': 'it',      // Italian
  'fr': 'fr',      // French
  'ca': 'es',      // Catalan -> Spanish
  'gl': 'es',      // Galician -> Spanish
  'eu': 'es',      // Basque -> Spanish
};

/**
 * Gets the device language with smart mapping
 * @returns {string} Supported language code
 */
export const getDeviceLanguageWithMapping = (): string => {
  try {
    const deviceLocales = Localization.getLocales();
    
    if (deviceLocales && deviceLocales.length > 0) {
      for (const locale of deviceLocales) {
        const languageCode = locale.languageCode;

        if (!languageCode) {
          continue;
        }

        if (LANGUAGE_MAPPING[languageCode]) {
          const mappedLanguage = LANGUAGE_MAPPING[languageCode];
          log.debug(`Device language mapped: ${languageCode} -> ${mappedLanguage}`);
          return mappedLanguage;
        }

        const baseLanguage = languageCode.split('-')[0];
        if (LANGUAGE_MAPPING[baseLanguage]) {
          const mappedLanguage = LANGUAGE_MAPPING[baseLanguage];
          log.debug(`Device language mapped (base): ${baseLanguage} -> ${mappedLanguage}`);
          return mappedLanguage;
        }
      }
    }

    return 'en';
  } catch (error) {
    log.error('Error in device language mapping:', error);
    return 'en';
  }
};