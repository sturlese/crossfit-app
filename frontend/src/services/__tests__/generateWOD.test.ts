import {
  generateWOD,
  defaultRandomSource,
  RandomSource,
  UserPrefs,
  UserUnits,
} from '../generateWOD';
import { ExerciseCatalogEntry } from '../../repositories/interfaces/IExerciseRepository';

const units: UserUnits = { weight: 'kg', distance: 'km' };

/** RNG that always returns the lower bound and leaves order untouched — fully deterministic. */
const minRng: RandomSource = {
  int: (min) => min,
  shuffle: (items) => [...items],
};

/** RNG driven by a scripted queue of integers, with identity shuffle. */
const scriptedRng = (values: number[]): RandomSource => {
  const queue = [...values];
  return {
    int: () => (queue.length ? (queue.shift() as number) : 0),
    shuffle: (items) => [...items],
  };
};

const exercise = (over: Partial<ExerciseCatalogEntry>): ExerciseCatalogEntry => ({
  exercise_id: 1,
  name: 'Exercise',
  equipment: 'barbell',
  demo_url: 'https://demo/1',
  tag: 'weightlifting',
  kg: 40,
  lbs: 95,
  scales: [{ description: 'scaled', relative_intensity: 0.8 }],
  ...over,
});

const catalog: ExerciseCatalogEntry[] = [
  exercise({ exercise_id: 1, name: 'Clean', tag: 'weightlifting', kg: 60, lbs: 135 }),
  exercise({ exercise_id: 2, name: 'Pull-up', tag: 'gymnastics', equipment: 'pull-up bar' }),
  exercise({
    exercise_id: 3,
    name: 'Row',
    tag: 'monostructural',
    equipment: 'rower',
    default_metric: 'cal',
    default_value: 15,
  }),
  exercise({ exercise_id: 4, name: 'Snatch', tag: 'weightlifting', kg: 50, lbs: 115 }),
];

const prefs = (over: Partial<UserPrefs> = {}): UserPrefs => ({ wodType: 'AMRAP', ...over });

describe('generateWOD', () => {
  it('produces one exercise per movement family when variety is available', () => {
    const wod = generateWOD(catalog, units, prefs(), minRng);

    expect(wod.exercises).toHaveLength(3);
    expect(wod.exercises.map((e) => e.tag)).toEqual(['weightlifting', 'gymnastics', 'monostructural']);
  });

  describe('parameters per WOD type', () => {
    it('AMRAP sets a timeCap and no rounds', () => {
      const wod = generateWOD(catalog, units, prefs({ wodType: 'AMRAP' }), minRng);
      expect(wod.wodType).toBe('AMRAP');
      expect(wod.timeCap).toBe(12);
      expect(wod.rounds).toBeUndefined();
    });

    it('EMOM rounds the timeCap up to a multiple of the exercise count', () => {
      const wod = generateWOD(catalog, units, prefs({ wodType: 'EMOM' }), minRng);
      // numExercises = 3, rawTimeCap = 10 -> ceil(10/3)*3 = 12
      expect(wod.timeCap).toBe(12);
      expect(wod.timeCap! % wod.exercises.length).toBe(0);
    });

    it('EMOM cap stays divisible by the actual exercise count on a small catalog', () => {
      // Only two movement families are available, so selection returns 2
      // exercises even though numExercises resolves to 3. The cap must divide
      // the ACTUAL count, not the requested one, or the EMOM runs a partial
      // final rotation. scriptedRng([3, 15]) -> numExercises 3, rawTimeCap 15.
      const twoFamilies = [
        exercise({ exercise_id: 1, name: 'Clean', tag: 'weightlifting' }),
        exercise({ exercise_id: 2, name: 'Pull-up', tag: 'gymnastics', equipment: 'pull-up bar' }),
      ];

      const wod = generateWOD(twoFamilies, units, prefs({ wodType: 'EMOM' }), scriptedRng([3, 15]));

      expect(wod.exercises).toHaveLength(2);
      // Without the fix timeCap is 15 (ceil(15/3)*3), and 15 % 2 === 1.
      expect(wod.timeCap! % wod.exercises.length).toBe(0);
    });

    it('For Time sets rounds and no timeCap', () => {
      const wod = generateWOD(catalog, units, prefs({ wodType: 'For Time' }), minRng);
      expect(wod.rounds).toBe(3);
      expect(wod.timeCap).toBeUndefined();
    });
  });

  describe('exercise enrichment', () => {
    it('loads weightlifting exercises with weight in the chosen unit and reps', () => {
      const kgWod = generateWOD(catalog, { weight: 'kg', distance: 'km' }, prefs(), minRng);
      const lbsWod = generateWOD(catalog, { weight: 'lbs', distance: 'miles' }, prefs(), minRng);

      const kgLift = kgWod.exercises.find((e) => e.tag === 'weightlifting')!;
      const lbsLift = lbsWod.exercises.find((e) => e.tag === 'weightlifting')!;

      expect(kgLift).toMatchObject({ weight: 60, unit: 'kg', reps: 6 });
      expect(lbsLift).toMatchObject({ weight: 135, unit: 'lbs' });
    });

    it('loads monostructural exercises with metric/value and no reps', () => {
      const wod = generateWOD(catalog, units, prefs(), minRng);
      const mono = wod.exercises.find((e) => e.tag === 'monostructural')!;

      expect(mono).toMatchObject({ metric: 'cal', value: 15 });
      expect(mono.reps).toBeUndefined();
    });

    it('loads gymnastics exercises with reps only', () => {
      const wod = generateWOD(catalog, units, prefs(), minRng);
      const gym = wod.exercises.find((e) => e.tag === 'gymnastics')!;

      expect(gym.reps).toBe(6);
      expect(gym.weight).toBeUndefined();
    });

    it('carries scale options through to the output', () => {
      const wod = generateWOD(catalog, units, prefs(), minRng);
      expect(wod.exercises[0].scales).toEqual([{ description: 'scaled', relative_intensity: 0.8 }]);
    });
  });

  describe('preference filtering', () => {
    it('excludes exercises by id and by name', () => {
      const wod = generateWOD(catalog, units, prefs({ excludedExercises: [1, 'Pull-up'] }), minRng);
      const names = wod.exercises.map((e) => e.name);
      expect(names).not.toContain('Clean');
      expect(names).not.toContain('Pull-up');
    });

    it('excludes exercises requiring unavailable equipment', () => {
      const wod = generateWOD(catalog, units, prefs({ excludedMaterials: ['rower'] }), minRng);
      expect(wod.exercises.map((e) => e.name)).not.toContain('Row');
    });

    it('excludes exercises that load sensitive body zones', () => {
      const withZones = [
        ...catalog,
        exercise({ exercise_id: 5, name: 'Deadlift', affected_zones: ['lower_back'] }),
      ];
      const wod = generateWOD(withZones, units, prefs({ softOn: ['lower_back'] }), minRng);
      expect(wod.exercises.map((e) => e.name)).not.toContain('Deadlift');
    });
  });

  describe('selection fallbacks', () => {
    it('fills remaining slots without repeating exercises', () => {
      const onlyLifts = [
        exercise({ exercise_id: 1, name: 'A', tag: 'weightlifting' }),
        exercise({ exercise_id: 2, name: 'B', tag: 'weightlifting' }),
        exercise({ exercise_id: 3, name: 'C', tag: 'weightlifting' }),
      ];
      // numExercises = 4 requested but only 3 unique exist -> no duplicates, capped at 3.
      const wod = generateWOD(onlyLifts, units, prefs(), scriptedRng([4, 12]));
      const ids = wod.exercises.map((e) => e.name);
      expect(new Set(ids).size).toBe(ids.length);
      expect(wod.exercises).toHaveLength(3);
    });

    it('returns an empty exercise list when the catalog is empty', () => {
      const wod = generateWOD([], units, prefs(), minRng);
      expect(wod.exercises).toHaveLength(0);
    });
  });
});

describe('defaultRandomSource', () => {
  it('int stays within the inclusive bounds', () => {
    for (let i = 0; i < 200; i++) {
      const value = defaultRandomSource.int(3, 7);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(7);
    }
  });

  it('shuffle preserves the elements without mutating the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = defaultRandomSource.shuffle(input);
    expect(result).toHaveLength(input.length);
    expect([...result].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
