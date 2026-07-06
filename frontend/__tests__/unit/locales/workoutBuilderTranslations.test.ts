/* eslint-disable @typescript-eslint/no-var-requires */
describe('workoutBuilder translations', () => {
  const requiredKeys = [
    'createTitle',
    'editTitle',
    'step',
    'stepType',
    'stepConfig',
    'stepExercises',
    'stepReview',
    'selectType',
    'amrapDescription',
    'emomDescription',
    'forTimeDescription',
    'configTime',
    'configRounds',
    'minutes',
    'rounds',
    'quickSelect',
    'emomHint',
    'exercisesPlaceholder',
    'reviewPlaceholder',
    'back',
    'next',
    'save',
  ];

  // Load translations using require to avoid issues with default exports
  const en = require('../../../src/locales/en/common.json');
  const es = require('../../../src/locales/es/common.json');
  const fr = require('../../../src/locales/fr/common.json');
  const italian = require('../../../src/locales/it/common.json');
  const pt = require('../../../src/locales/pt/common.json');

  describe('English (en)', () => {
    it('should have workoutBuilder section', () => {
      expect(en.workoutBuilder).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(en.workoutBuilder[key]).toBeDefined();
      expect(typeof en.workoutBuilder[key]).toBe('string');
      expect(en.workoutBuilder[key].length).toBeGreaterThan(0);
    });
  });

  describe('Spanish (es)', () => {
    it('should have workoutBuilder section', () => {
      expect(es.workoutBuilder).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(es.workoutBuilder[key]).toBeDefined();
      expect(typeof es.workoutBuilder[key]).toBe('string');
      expect(es.workoutBuilder[key].length).toBeGreaterThan(0);
    });
  });

  describe('French (fr)', () => {
    it('should have workoutBuilder section', () => {
      expect(fr.workoutBuilder).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(fr.workoutBuilder[key]).toBeDefined();
      expect(typeof fr.workoutBuilder[key]).toBe('string');
      expect(fr.workoutBuilder[key].length).toBeGreaterThan(0);
    });
  });

  describe('Italian (it)', () => {
    it('should have workoutBuilder section', () => {
      expect(italian.workoutBuilder).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(italian.workoutBuilder[key]).toBeDefined();
      expect(typeof italian.workoutBuilder[key]).toBe('string');
      expect(italian.workoutBuilder[key].length).toBeGreaterThan(0);
    });
  });

  describe('Portuguese (pt)', () => {
    it('should have workoutBuilder section', () => {
      expect(pt.workoutBuilder).toBeDefined();
    });

    it.each(requiredKeys)('should have %s key', (key) => {
      expect(pt.workoutBuilder[key]).toBeDefined();
      expect(typeof pt.workoutBuilder[key]).toBe('string');
      expect(pt.workoutBuilder[key].length).toBeGreaterThan(0);
    });
  });

  describe('All languages have same keys', () => {
    it('should have matching keys across all languages', () => {
      const enKeys = Object.keys(en.workoutBuilder);
      const esKeys = Object.keys(es.workoutBuilder);
      const frKeys = Object.keys(fr.workoutBuilder);
      const itKeys = Object.keys(italian.workoutBuilder);
      const ptKeys = Object.keys(pt.workoutBuilder);

      expect(esKeys.sort()).toEqual(enKeys.sort());
      expect(frKeys.sort()).toEqual(enKeys.sort());
      expect(itKeys.sort()).toEqual(enKeys.sort());
      expect(ptKeys.sort()).toEqual(enKeys.sort());
    });
  });

  describe('Step template has placeholder', () => {
    it('should have {{current}} and {{total}} placeholders in step key', () => {
      expect(en.workoutBuilder.step).toContain('{{current}}');
      expect(en.workoutBuilder.step).toContain('{{total}}');
      expect(es.workoutBuilder.step).toContain('{{current}}');
      expect(es.workoutBuilder.step).toContain('{{total}}');
      expect(fr.workoutBuilder.step).toContain('{{current}}');
      expect(fr.workoutBuilder.step).toContain('{{total}}');
      expect(italian.workoutBuilder.step).toContain('{{current}}');
      expect(italian.workoutBuilder.step).toContain('{{total}}');
      expect(pt.workoutBuilder.step).toContain('{{current}}');
      expect(pt.workoutBuilder.step).toContain('{{total}}');
    });
  });
});
