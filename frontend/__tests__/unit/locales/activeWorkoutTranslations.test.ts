/* eslint-disable @typescript-eslint/no-var-requires */
describe('activeWorkout exit-confirmation translations', () => {
  // Keys ActiveWorkoutScreen passes to Alert.alert when the hardware back
  // button is pressed mid-workout. A missing key renders as the raw key text.
  const requiredActiveWorkoutKeys = ['confirmExit', 'confirmExitMessage'];
  const requiredCommonKeys = ['cancel', 'confirm'];

  const languages: Record<string, any> = {
    en: require('../../../src/locales/en/common.json'),
    es: require('../../../src/locales/es/common.json'),
    fr: require('../../../src/locales/fr/common.json'),
    it: require('../../../src/locales/it/common.json'),
    pt: require('../../../src/locales/pt/common.json'),
  };

  const languageNames = Object.keys(languages);

  describe.each(languageNames)('%s', (lang) => {
    const translations = languages[lang];

    it.each(requiredActiveWorkoutKeys)('should have activeWorkout.%s', (key) => {
      const value = translations.activeWorkout[key];
      expect(value).toBeDefined();
      expect(typeof value).toBe('string');
      expect(value.length).toBeGreaterThan(0);
    });

    it.each(requiredCommonKeys)('should have common.%s', (key) => {
      const value = translations.common[key];
      expect(value).toBeDefined();
      expect(typeof value).toBe('string');
      expect(value.length).toBeGreaterThan(0);
    });

    // Key presence alone would not catch the reported symptom, so resolve the
    // keys through i18next the way the screen does: a missing key comes back
    // as the key itself, which is what users were seeing in the dialog.
    it('should resolve every dialog key through i18next', async () => {
      const i18n = require('i18next').createInstance();
      await i18n.init({
        lng: lang,
        fallbackLng: 'en',
        ns: ['common'],
        defaultNS: 'common',
        resources: Object.fromEntries(
          languageNames.map((l) => [l, { common: languages[l] }])
        ),
        interpolation: { escapeValue: false },
      });

      const dialogKeys = [
        ...requiredActiveWorkoutKeys.map((k) => `activeWorkout.${k}`),
        ...requiredCommonKeys.map((k) => `common.${k}`),
      ];

      dialogKeys.forEach((key) => {
        expect(i18n.t(key)).not.toBe(key);
      });
    });
  });

  describe('All languages have same keys', () => {
    it.each(['activeWorkout', 'common'])('should have matching %s keys', (section) => {
      const enKeys = Object.keys(languages.en[section]).sort();

      languageNames
        .filter((lang) => lang !== 'en')
        .forEach((lang) => {
          expect(Object.keys(languages[lang][section]).sort()).toEqual(enKeys);
        });
    });
  });
});
