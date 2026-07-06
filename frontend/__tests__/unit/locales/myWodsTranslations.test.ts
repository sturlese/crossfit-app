/* eslint-disable @typescript-eslint/no-var-requires */
describe('myWods translations', () => {
  const requiredKeys = [
    'title',
    'subtitle',
    'loading',
    'emptyTitle',
    'emptyDescription',
    'createFirst',
    'workoutsCount',
  ];

  // Load translations using require to avoid issues with default exports
  const en = require('../../../src/locales/en/common.json');
  const es = require('../../../src/locales/es/common.json');
  const fr = require('../../../src/locales/fr/common.json');
  const italian = require('../../../src/locales/it/common.json');
  const pt = require('../../../src/locales/pt/common.json');

  describe('English (en)', () => {
    it('should have myWods section', () => {
      expect(en.myWods).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(en.myWods[key]).toBeDefined();
      expect(typeof en.myWods[key]).toBe('string');
      expect(en.myWods[key].length).toBeGreaterThan(0);
    });
  });

  describe('Spanish (es)', () => {
    it('should have myWods section', () => {
      expect(es.myWods).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(es.myWods[key]).toBeDefined();
      expect(typeof es.myWods[key]).toBe('string');
      expect(es.myWods[key].length).toBeGreaterThan(0);
    });
  });

  describe('French (fr)', () => {
    it('should have myWods section', () => {
      expect(fr.myWods).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(fr.myWods[key]).toBeDefined();
      expect(typeof fr.myWods[key]).toBe('string');
      expect(fr.myWods[key].length).toBeGreaterThan(0);
    });
  });

  describe('Italian (it)', () => {
    it('should have myWods section', () => {
      expect(italian.myWods).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(italian.myWods[key]).toBeDefined();
      expect(typeof italian.myWods[key]).toBe('string');
      expect(italian.myWods[key].length).toBeGreaterThan(0);
    });
  });

  describe('Portuguese (pt)', () => {
    it('should have myWods section', () => {
      expect(pt.myWods).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(pt.myWods[key]).toBeDefined();
      expect(typeof pt.myWods[key]).toBe('string');
      expect(pt.myWods[key].length).toBeGreaterThan(0);
    });
  });

  describe('All languages have same keys', () => {
    it('should have matching keys across all languages', () => {
      const enKeys = Object.keys(en.myWods);
      const esKeys = Object.keys(es.myWods);
      const frKeys = Object.keys(fr.myWods);
      const itKeys = Object.keys(italian.myWods);
      const ptKeys = Object.keys(pt.myWods);

      expect(esKeys.sort()).toEqual(enKeys.sort());
      expect(frKeys.sort()).toEqual(enKeys.sort());
      expect(itKeys.sort()).toEqual(enKeys.sort());
      expect(ptKeys.sort()).toEqual(enKeys.sort());
    });
  });
});
