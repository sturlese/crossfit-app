/**
 * Onboarding Translation Tests
 *
 * Ensures all onboarding translation keys exist in all supported languages
 * and that interpolation patterns are correct
 */

import enCommon from '../../../src/locales/en/common.json';
import esCommon from '../../../src/locales/es/common.json';
import ptCommon from '../../../src/locales/pt/common.json';
import itCommon from '../../../src/locales/it/common.json';
import frCommon from '../../../src/locales/fr/common.json';

type TranslationFile = typeof enCommon;

const SUPPORTED_LANGUAGES = ['en', 'es', 'pt', 'it', 'fr'] as const;

const translations: Record<string, TranslationFile> = {
  en: enCommon,
  es: esCommon as unknown as TranslationFile,
  pt: ptCommon as unknown as TranslationFile,
  it: itCommon as unknown as TranslationFile,
  fr: frCommon as unknown as TranslationFile,
};

// All required onboarding keys (flattened paths)
const REQUIRED_ONBOARDING_KEYS = [
  'onboarding.welcome.title',
  'onboarding.welcome.subtitle',
  'onboarding.rxLoads.title',
  'onboarding.rxLoads.subtitle',
  'onboarding.rxLoads.male',
  'onboarding.rxLoads.female',
  'onboarding.units.weight.title',
  'onboarding.units.weight.kg',
  'onboarding.units.weight.lbs',
  'onboarding.units.distance.title',
  'onboarding.units.distance.km',
  'onboarding.units.distance.miles',
  'onboarding.continue',
  'onboarding.finish',
  'onboarding.step',
];

/**
 * Get a nested value from an object using dot notation
 */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

describe('Onboarding Translations', () => {
  describe('All required keys exist in all languages', () => {
    SUPPORTED_LANGUAGES.forEach((lang) => {
      describe(`Language: ${lang}`, () => {
        REQUIRED_ONBOARDING_KEYS.forEach((key) => {
          it(`should have key "${key}"`, () => {
            const value = getNestedValue(translations[lang], key);
            expect(value).toBeDefined();
            expect(typeof value).toBe('string');
          });
        });
      });
    });
  });

  describe('No empty values', () => {
    SUPPORTED_LANGUAGES.forEach((lang) => {
      describe(`Language: ${lang}`, () => {
        REQUIRED_ONBOARDING_KEYS.forEach((key) => {
          it(`"${key}" should not be empty`, () => {
            const value = getNestedValue(translations[lang], key);
            expect(value).toBeTruthy();
            expect(value.trim().length).toBeGreaterThan(0);
          });
        });
      });
    });
  });

  describe('Interpolation patterns', () => {
    it('should have {{current}} and {{total}} placeholders in step key for all languages', () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const stepValue = getNestedValue(translations[lang], 'onboarding.step');
        expect(stepValue).toContain('{{current}}');
        expect(stepValue).toContain('{{total}}');
      });
    });

    it('should allow interpolation of step values', () => {
      // Simulate i18n interpolation
      const interpolate = (template: string, values: Record<string, any>): string => {
        return template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? '');
      };

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const stepTemplate = getNestedValue(translations[lang], 'onboarding.step');
        const interpolated = interpolate(stepTemplate, { current: 1, total: 3 });

        expect(interpolated).toContain('1');
        expect(interpolated).toContain('3');
        expect(interpolated).not.toContain('{{');
        expect(interpolated).not.toContain('}}');
      });
    });
  });

  describe('Consistency checks', () => {
    it('all languages should have the same number of onboarding keys', () => {
      const keyCounts = SUPPORTED_LANGUAGES.map((lang) => {
        const onboarding = translations[lang].onboarding;
        return JSON.stringify(onboarding);
      });

      // All should have same structure (keys)
      const baseStructure = Object.keys(translations.en.onboarding);
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const langStructure = Object.keys(translations[lang].onboarding);
        expect(langStructure).toEqual(baseStructure);
      });
    });

    it('welcome section should have same structure across languages', () => {
      const baseKeys = Object.keys(translations.en.onboarding.welcome);
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const langKeys = Object.keys(translations[lang].onboarding.welcome);
        expect(langKeys).toEqual(baseKeys);
      });
    });

    it('rxLoads section should have same structure across languages', () => {
      const baseKeys = Object.keys(translations.en.onboarding.rxLoads);
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const langKeys = Object.keys(translations[lang].onboarding.rxLoads);
        expect(langKeys).toEqual(baseKeys);
      });
    });

    it('units section should have same structure across languages', () => {
      const baseKeys = Object.keys(translations.en.onboarding.units);
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const langKeys = Object.keys(translations[lang].onboarding.units);
        expect(langKeys).toEqual(baseKeys);
      });
    });
  });

  describe('Value sanity checks', () => {
    it('welcome titles should all mention Chalk', () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const title = getNestedValue(translations[lang], 'onboarding.welcome.title');
        expect(title.toLowerCase()).toContain('chalk');
      });
    });

    it('weight unit keys should contain kg and lbs text', () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const kgValue = getNestedValue(translations[lang], 'onboarding.units.weight.kg');
        const lbsValue = getNestedValue(translations[lang], 'onboarding.units.weight.lbs');

        expect(kgValue.toLowerCase()).toContain('kg');
        expect(lbsValue.toLowerCase()).toContain('lbs');
      });
    });

    it('distance unit keys should contain km and miles text', () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const kmValue = getNestedValue(translations[lang], 'onboarding.units.distance.km');
        const milesValue = getNestedValue(translations[lang], 'onboarding.units.distance.miles');

        expect(kmValue.toLowerCase()).toContain('km');
        expect(milesValue.toLowerCase()).toMatch(/miles?|miglia|milhas|millas/i);
      });
    });
  });
});
