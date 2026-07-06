/* eslint-disable @typescript-eslint/no-var-requires */
describe('exerciseSelector translations', () => {
  const requiredKeys = [
    'allCategories',
    'searchPlaceholder',
    'exercisesFound',
    'loading',
    'noResults',
    'tryDifferentSearch',
    'configureExercise',
    'reps',
    'weight',
    'weightOptional',
    'value',
    'calories',
    'meters',
    'addExercise',
    'yourWorkout',
  ];

  const categoryKeys = ['weightlifting', 'gymnastics', 'monostructural'];

  // Load translations using require to avoid issues with default exports
  const en = require('../../../src/locales/en/common.json');
  const es = require('../../../src/locales/es/common.json');
  const fr = require('../../../src/locales/fr/common.json');
  const italian = require('../../../src/locales/it/common.json');
  const pt = require('../../../src/locales/pt/common.json');

  describe('English (en)', () => {
    it('should have exerciseSelector section', () => {
      expect(en.exerciseSelector).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(en.exerciseSelector[key]).toBeDefined();
      expect(typeof en.exerciseSelector[key]).toBe('string');
      expect(en.exerciseSelector[key].length).toBeGreaterThan(0);
    });

    it('should have category nested object', () => {
      expect(en.exerciseSelector.category).toBeDefined();
    });

    it.each(categoryKeys)('should have category.%s key', (key) => {
      expect(en.exerciseSelector.category[key]).toBeDefined();
      expect(typeof en.exerciseSelector.category[key]).toBe('string');
      expect(en.exerciseSelector.category[key].length).toBeGreaterThan(0);
    });
  });

  describe('Spanish (es)', () => {
    it('should have exerciseSelector section', () => {
      expect(es.exerciseSelector).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(es.exerciseSelector[key]).toBeDefined();
      expect(typeof es.exerciseSelector[key]).toBe('string');
      expect(es.exerciseSelector[key].length).toBeGreaterThan(0);
    });

    it('should have category nested object', () => {
      expect(es.exerciseSelector.category).toBeDefined();
    });

    it.each(categoryKeys)('should have category.%s key', (key) => {
      expect(es.exerciseSelector.category[key]).toBeDefined();
      expect(typeof es.exerciseSelector.category[key]).toBe('string');
      expect(es.exerciseSelector.category[key].length).toBeGreaterThan(0);
    });
  });

  describe('French (fr)', () => {
    it('should have exerciseSelector section', () => {
      expect(fr.exerciseSelector).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(fr.exerciseSelector[key]).toBeDefined();
      expect(typeof fr.exerciseSelector[key]).toBe('string');
      expect(fr.exerciseSelector[key].length).toBeGreaterThan(0);
    });

    it('should have category nested object', () => {
      expect(fr.exerciseSelector.category).toBeDefined();
    });

    it.each(categoryKeys)('should have category.%s key', (key) => {
      expect(fr.exerciseSelector.category[key]).toBeDefined();
      expect(typeof fr.exerciseSelector.category[key]).toBe('string');
      expect(fr.exerciseSelector.category[key].length).toBeGreaterThan(0);
    });
  });

  describe('Italian (it)', () => {
    it('should have exerciseSelector section', () => {
      expect(italian.exerciseSelector).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(italian.exerciseSelector[key]).toBeDefined();
      expect(typeof italian.exerciseSelector[key]).toBe('string');
      expect(italian.exerciseSelector[key].length).toBeGreaterThan(0);
    });

    it('should have category nested object', () => {
      expect(italian.exerciseSelector.category).toBeDefined();
    });

    it.each(categoryKeys)('should have category.%s key', (key) => {
      expect(italian.exerciseSelector.category[key]).toBeDefined();
      expect(typeof italian.exerciseSelector.category[key]).toBe('string');
      expect(italian.exerciseSelector.category[key].length).toBeGreaterThan(0);
    });
  });

  describe('Portuguese (pt)', () => {
    it('should have exerciseSelector section', () => {
      expect(pt.exerciseSelector).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(pt.exerciseSelector[key]).toBeDefined();
      expect(typeof pt.exerciseSelector[key]).toBe('string');
      expect(pt.exerciseSelector[key].length).toBeGreaterThan(0);
    });

    it('should have category nested object', () => {
      expect(pt.exerciseSelector.category).toBeDefined();
    });

    it.each(categoryKeys)('should have category.%s key', (key) => {
      expect(pt.exerciseSelector.category[key]).toBeDefined();
      expect(typeof pt.exerciseSelector.category[key]).toBe('string');
      expect(pt.exerciseSelector.category[key].length).toBeGreaterThan(0);
    });
  });

  describe('All languages have same keys', () => {
    it('should have matching top-level keys across all languages', () => {
      const getTopLevelKeys = (obj: Record<string, unknown>) =>
        Object.keys(obj).filter((k) => typeof obj[k] === 'string');

      const enKeys = getTopLevelKeys(en.exerciseSelector);
      const esKeys = getTopLevelKeys(es.exerciseSelector);
      const frKeys = getTopLevelKeys(fr.exerciseSelector);
      const itKeys = getTopLevelKeys(italian.exerciseSelector);
      const ptKeys = getTopLevelKeys(pt.exerciseSelector);

      expect(esKeys.sort()).toEqual(enKeys.sort());
      expect(frKeys.sort()).toEqual(enKeys.sort());
      expect(itKeys.sort()).toEqual(enKeys.sort());
      expect(ptKeys.sort()).toEqual(enKeys.sort());
    });

    it('should have matching category keys across all languages', () => {
      const enKeys = Object.keys(en.exerciseSelector.category);
      const esKeys = Object.keys(es.exerciseSelector.category);
      const frKeys = Object.keys(fr.exerciseSelector.category);
      const itKeys = Object.keys(italian.exerciseSelector.category);
      const ptKeys = Object.keys(pt.exerciseSelector.category);

      expect(esKeys.sort()).toEqual(enKeys.sort());
      expect(frKeys.sort()).toEqual(enKeys.sort());
      expect(itKeys.sort()).toEqual(enKeys.sort());
      expect(ptKeys.sort()).toEqual(enKeys.sort());
    });
  });
});
