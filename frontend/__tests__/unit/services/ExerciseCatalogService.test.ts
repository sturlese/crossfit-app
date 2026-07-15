import {
  EXERCISE_CATEGORIES,
  getCategoryInfo,
  filterExercisesByCategory,
  filterExercisesBySearch,
  filterExercises,
  groupExercisesByCategory,
  getExerciseCountByCategory,
  getExerciseFieldConfig,
  getExerciseDefaultValues,
  isExerciseConfigured,
} from '../../../src/services/ExerciseCatalogService';
import { ExerciseCatalogEntry } from '../../../src/repositories/interfaces/IExerciseRepository';

describe('ExerciseCatalogService', () => {
  const createMockExercise = (
    id: string,
    overrides?: Partial<ExerciseCatalogEntry>
  ): ExerciseCatalogEntry => ({
    exercise_id: Number(id),
    name: `Exercise ${id}`,
    demo_url: `https://example.com/${id}`,
    tag: 'weightlifting',
    equipment: 'barbell',
    affected_zones: ['legs'],
    active: true,
    sex: 'M',
    kg: 50,
    lbs: 110,
    ...overrides,
  });

  describe('EXERCISE_CATEGORIES', () => {
    it('should have three categories', () => {
      expect(EXERCISE_CATEGORIES).toHaveLength(3);
    });

    it('should include weightlifting', () => {
      const category = EXERCISE_CATEGORIES.find((c) => c.tag === 'weightlifting');
      expect(category).toBeDefined();
      expect(category?.label).toBe('Weightlifting');
    });

    it('should include gymnastics', () => {
      const category = EXERCISE_CATEGORIES.find((c) => c.tag === 'gymnastics');
      expect(category).toBeDefined();
      expect(category?.label).toBe('Gymnastics');
    });

    it('should include monostructural', () => {
      const category = EXERCISE_CATEGORIES.find((c) => c.tag === 'monostructural');
      expect(category).toBeDefined();
      expect(category?.label).toBe('Cardio');
    });
  });

  describe('getCategoryInfo', () => {
    it('should return correct info for weightlifting', () => {
      const info = getCategoryInfo('weightlifting');
      expect(info.tag).toBe('weightlifting');
      expect(info.label).toBe('Weightlifting');
      expect(info.icon).toBe('dumbbell');
    });

    it('should return correct info for gymnastics', () => {
      const info = getCategoryInfo('gymnastics');
      expect(info.tag).toBe('gymnastics');
      expect(info.label).toBe('Gymnastics');
    });

    it('should return correct info for monostructural', () => {
      const info = getCategoryInfo('monostructural');
      expect(info.tag).toBe('monostructural');
      expect(info.label).toBe('Cardio');
    });

    it('should return default (weightlifting) for unknown tag', () => {
      const info = getCategoryInfo('unknown' as any);
      expect(info.tag).toBe('weightlifting');
    });
  });

  describe('filterExercisesByCategory', () => {
    const exercises = [
      createMockExercise('1', { tag: 'weightlifting' }),
      createMockExercise('2', { tag: 'gymnastics' }),
      createMockExercise('3', { tag: 'weightlifting' }),
      createMockExercise('4', { tag: 'monostructural' }),
    ];

    it('should filter by weightlifting', () => {
      const filtered = filterExercisesByCategory(exercises, 'weightlifting');
      expect(filtered).toHaveLength(2);
      expect(filtered.every((e) => e.tag === 'weightlifting')).toBe(true);
    });

    it('should filter by gymnastics', () => {
      const filtered = filterExercisesByCategory(exercises, 'gymnastics');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].tag).toBe('gymnastics');
    });

    it('should filter by monostructural', () => {
      const filtered = filterExercisesByCategory(exercises, 'monostructural');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].tag).toBe('monostructural');
    });

    it('should return empty array when no matches', () => {
      const filteredExercises = [createMockExercise('1', { tag: 'weightlifting' })];
      const filtered = filterExercisesByCategory(filteredExercises, 'gymnastics');
      expect(filtered).toHaveLength(0);
    });
  });

  describe('filterExercisesBySearch', () => {
    const exercises = [
      createMockExercise('1', { name: 'Deadlift' }),
      createMockExercise('2', { name: 'Back Squat' }),
      createMockExercise('3', { name: 'Front Squat' }),
      createMockExercise('4', { name: 'Bench Press' }),
    ];

    it('should return all exercises for empty search', () => {
      const filtered = filterExercisesBySearch(exercises, '');
      expect(filtered).toHaveLength(4);
    });

    it('should return all exercises for whitespace search', () => {
      const filtered = filterExercisesBySearch(exercises, '   ');
      expect(filtered).toHaveLength(4);
    });

    it('should filter by exact name match', () => {
      const filtered = filterExercisesBySearch(exercises, 'Deadlift');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Deadlift');
    });

    it('should filter by partial name match', () => {
      const filtered = filterExercisesBySearch(exercises, 'Squat');
      expect(filtered).toHaveLength(2);
      expect(filtered.every((e) => e.name.includes('Squat'))).toBe(true);
    });

    it('should be case-insensitive', () => {
      const filtered = filterExercisesBySearch(exercises, 'DEADLIFT');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Deadlift');
    });

    it('should handle partial lowercase search', () => {
      const filtered = filterExercisesBySearch(exercises, 'bench');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Bench Press');
    });

    it('should return empty array when no matches', () => {
      const filtered = filterExercisesBySearch(exercises, 'Running');
      expect(filtered).toHaveLength(0);
    });
  });

  describe('filterExercises', () => {
    const exercises = [
      createMockExercise('1', { name: 'Deadlift', tag: 'weightlifting' }),
      createMockExercise('2', { name: 'Back Squat', tag: 'weightlifting' }),
      createMockExercise('3', { name: 'Pull Up', tag: 'gymnastics' }),
      createMockExercise('4', { name: 'Running', tag: 'monostructural' }),
    ];

    it('should return all sorted exercises when no filters', () => {
      const filtered = filterExercises(exercises, null, '');
      expect(filtered).toHaveLength(4);
      // Should be sorted by name
      expect(filtered[0].name).toBe('Back Squat');
      expect(filtered[1].name).toBe('Deadlift');
    });

    it('should filter by category only', () => {
      const filtered = filterExercises(exercises, 'weightlifting', '');
      expect(filtered).toHaveLength(2);
      expect(filtered.every((e) => e.tag === 'weightlifting')).toBe(true);
    });

    it('should filter by search only', () => {
      const filtered = filterExercises(exercises, null, 'squat');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Back Squat');
    });

    it('should filter by both category and search', () => {
      const filtered = filterExercises(exercises, 'weightlifting', 'Squat');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Back Squat');
    });

    it('should return empty when category matches but search does not', () => {
      const filtered = filterExercises(exercises, 'gymnastics', 'Running');
      expect(filtered).toHaveLength(0);
    });

    it('should not mutate the input array when no filters are applied', () => {
      // With neither a category nor a search term, `filtered` aliases the input,
      // so an in-place sort would reorder the caller's array. Use a local array
      // whose order differs from the sorted order to detect the mutation.
      const input = [
        createMockExercise('1', { name: 'Zebra', tag: 'weightlifting' }),
        createMockExercise('2', { name: 'Apple', tag: 'gymnastics' }),
      ];

      filterExercises(input, null, '');

      expect(input.map((e) => e.name)).toEqual(['Zebra', 'Apple']);
    });
  });

  describe('groupExercisesByCategory', () => {
    const exercises = [
      createMockExercise('1', { name: 'Deadlift', tag: 'weightlifting' }),
      createMockExercise('2', { name: 'Back Squat', tag: 'weightlifting' }),
      createMockExercise('3', { name: 'Pull Up', tag: 'gymnastics' }),
      createMockExercise('4', { name: 'Running', tag: 'monostructural' }),
      createMockExercise('5', { name: 'Burpee', tag: 'gymnastics' }),
    ];

    it('should group exercises by category', () => {
      const grouped = groupExercisesByCategory(exercises);

      expect(grouped.weightlifting).toHaveLength(2);
      expect(grouped.gymnastics).toHaveLength(2);
      expect(grouped.monostructural).toHaveLength(1);
    });

    it('should sort exercises within each category by name', () => {
      const grouped = groupExercisesByCategory(exercises);

      expect(grouped.weightlifting[0].name).toBe('Back Squat');
      expect(grouped.weightlifting[1].name).toBe('Deadlift');
      expect(grouped.gymnastics[0].name).toBe('Burpee');
      expect(grouped.gymnastics[1].name).toBe('Pull Up');
    });

    it('should handle empty exercises array', () => {
      const grouped = groupExercisesByCategory([]);

      expect(grouped.weightlifting).toHaveLength(0);
      expect(grouped.gymnastics).toHaveLength(0);
      expect(grouped.monostructural).toHaveLength(0);
    });

    it('should ignore exercises with unknown tags', () => {
      const unknownExercise = createMockExercise('unknown', { tag: 'unknown' as any });
      const grouped = groupExercisesByCategory([...exercises, unknownExercise]);

      const total =
        grouped.weightlifting.length +
        grouped.gymnastics.length +
        grouped.monostructural.length;
      expect(total).toBe(5);
    });
  });

  describe('getExerciseCountByCategory', () => {
    const exercises = [
      createMockExercise('1', { tag: 'weightlifting' }),
      createMockExercise('2', { tag: 'weightlifting' }),
      createMockExercise('3', { tag: 'gymnastics' }),
    ];

    it('should return correct counts', () => {
      const counts = getExerciseCountByCategory(exercises);

      expect(counts.weightlifting).toBe(2);
      expect(counts.gymnastics).toBe(1);
      expect(counts.monostructural).toBe(0);
    });

    it('should handle empty exercises array', () => {
      const counts = getExerciseCountByCategory([]);

      expect(counts.weightlifting).toBe(0);
      expect(counts.gymnastics).toBe(0);
      expect(counts.monostructural).toBe(0);
    });
  });

  describe('getExerciseFieldConfig', () => {
    it('should return correct config for weightlifting', () => {
      const exercise = createMockExercise('1', { tag: 'weightlifting' });
      const config = getExerciseFieldConfig(exercise);

      expect(config.hasReps).toBe(true);
      expect(config.hasWeight).toBe(true);
      expect(config.hasCaloriesOrDistance).toBe(false);
      expect(config.defaultReps).toBe(10);
    });

    it('should return correct config for gymnastics', () => {
      const exercise = createMockExercise('1', { tag: 'gymnastics' });
      const config = getExerciseFieldConfig(exercise);

      expect(config.hasReps).toBe(true);
      expect(config.hasWeight).toBe(false);
      expect(config.hasCaloriesOrDistance).toBe(false);
      expect(config.defaultReps).toBe(10);
    });

    it('should return correct config for monostructural', () => {
      const exercise = createMockExercise('1', {
        tag: 'monostructural',
        default_metric: 'cal',
      });
      const config = getExerciseFieldConfig(exercise);

      expect(config.hasReps).toBe(false);
      expect(config.hasWeight).toBe(false);
      expect(config.hasCaloriesOrDistance).toBe(true);
      expect(config.defaultMetric).toBe('cal');
    });

    it('should use default metric for monostructural without default_metric', () => {
      const exercise = createMockExercise('1', { tag: 'monostructural' });
      const config = getExerciseFieldConfig(exercise);

      expect(config.defaultMetric).toBe('cal');
    });
  });

  describe('getExerciseDefaultValues', () => {
    it('should return weight in kg for weightlifting with kg preference', () => {
      const exercise = createMockExercise('1', {
        tag: 'weightlifting',
        kg: 60,
        lbs: 132,
      });
      const defaults = getExerciseDefaultValues(exercise, 'kg');

      expect(defaults.reps).toBe(10);
      expect(defaults.weight).toBe(60);
      expect(defaults.unit).toBe('kg');
    });

    it('should return weight in lbs for weightlifting with lbs preference', () => {
      const exercise = createMockExercise('1', {
        tag: 'weightlifting',
        kg: 60,
        lbs: 132,
      });
      const defaults = getExerciseDefaultValues(exercise, 'lbs');

      expect(defaults.reps).toBe(10);
      expect(defaults.weight).toBe(132);
      expect(defaults.unit).toBe('lbs');
    });

    it('should return undefined weight when exercise has no weight', () => {
      const exercise = createMockExercise('1', {
        tag: 'weightlifting',
        kg: undefined,
        lbs: undefined,
      });
      const defaults = getExerciseDefaultValues(exercise, 'kg');

      expect(defaults.weight).toBeUndefined();
    });

    it('should return only reps for gymnastics', () => {
      const exercise = createMockExercise('1', { tag: 'gymnastics' });
      const defaults = getExerciseDefaultValues(exercise, 'kg');

      expect(defaults.reps).toBe(10);
      expect(defaults.weight).toBeUndefined();
      expect(defaults.unit).toBeUndefined();
    });

    it('should return value and metric for monostructural', () => {
      const exercise = createMockExercise('1', {
        tag: 'monostructural',
        default_value: 500,
        default_metric: 'meters',
      });
      const defaults = getExerciseDefaultValues(exercise, 'kg');

      expect(defaults.value).toBe(500);
      expect(defaults.metric).toBe('meters');
      expect(defaults.reps).toBeUndefined();
    });

    it('should use default values for monostructural without defaults', () => {
      const exercise = createMockExercise('1', { tag: 'monostructural' });
      const defaults = getExerciseDefaultValues(exercise, 'kg');

      expect(defaults.value).toBe(20);
      expect(defaults.metric).toBe('cal');
    });
  });

  describe('isExerciseConfigured', () => {
    it('should return true for configured weightlifting', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'weightlifting',
          reps: 10,
          weight: 50,
        })
      ).toBe(true);
    });

    it('should return false for weightlifting without reps', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'weightlifting',
          reps: null,
          weight: 50,
        })
      ).toBe(false);
    });

    it('should return false for weightlifting with zero reps', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'weightlifting',
          reps: 0,
          weight: 50,
        })
      ).toBe(false);
    });

    it('should return true for configured gymnastics', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'gymnastics',
          reps: 15,
        })
      ).toBe(true);
    });

    it('should return false for gymnastics without reps', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'gymnastics',
          reps: null,
        })
      ).toBe(false);
    });

    it('should return true for configured monostructural', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'monostructural',
          value: 20,
        })
      ).toBe(true);
    });

    it('should return false for monostructural without value', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'monostructural',
          value: null,
        })
      ).toBe(false);
    });

    it('should return false for monostructural with zero value', () => {
      expect(
        isExerciseConfigured({
          exerciseTag: 'monostructural',
          value: 0,
        })
      ).toBe(false);
    });
  });
});
