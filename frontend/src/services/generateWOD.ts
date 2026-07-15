import { Wod, WodExercise, ExerciseTag, WeightUnit } from '../types/wod';
import { ExerciseCatalogEntry } from '../repositories/interfaces/IExerciseRepository';

export type { ExerciseCatalogEntry };

export type UserUnits = { weight: WeightUnit; distance: 'km' | 'miles' };

export type GeneratedWodType = 'AMRAP' | 'For Time' | 'EMOM';

export type UserPrefs = {
  wodType: GeneratedWodType;
  excludedExercises?: (string | number)[];
  excludedMaterials?: string[];
  /** Body zones the athlete wants to avoid loading. */
  softOn?: string[];
  sex?: 'M' | 'F';
};

/**
 * Source of randomness for WOD generation. Injecting it keeps {@link generateWOD}
 * pure and deterministic under test.
 */
export interface RandomSource {
  /** Inclusive integer in `[min, max]`. */
  int(min: number, max: number): number;
  /** Returns a new shuffled array without mutating the input. */
  shuffle<T>(items: readonly T[]): T[];
}

export const defaultRandomSource: RandomSource = {
  int: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
  shuffle: (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },
};

const REP_RANGE = { min: 6, max: 15 } as const;
const FAMILIES: ExerciseTag[] = ['weightlifting', 'gymnastics', 'monostructural'];

interface WodParameters {
  numExercises: number;
  timeCap?: number;
  rounds?: number;
}

const isExcluded = (exercise: ExerciseCatalogEntry, prefs: UserPrefs): boolean => {
  const excluded = prefs.excludedExercises ?? [];
  return excluded.includes(exercise.exercise_id) || excluded.includes(exercise.name);
};

const usesExcludedMaterial = (exercise: ExerciseCatalogEntry, prefs: UserPrefs): boolean => {
  const excludedMaterials = prefs.excludedMaterials ?? [];
  return excludedMaterials.length > 0 && excludedMaterials.includes(exercise.equipment);
};

const touchesSoftZone = (exercise: ExerciseCatalogEntry, prefs: UserPrefs): boolean => {
  const softOn = prefs.softOn ?? [];
  return softOn.length > 0 && (exercise.affected_zones ?? []).some((zone) => softOn.includes(zone));
};

/** Keeps only exercises the athlete's preferences allow. */
const filterAvailable = (
  exercises: ExerciseCatalogEntry[],
  prefs: UserPrefs,
): ExerciseCatalogEntry[] =>
  exercises.filter(
    (exercise) =>
      !isExcluded(exercise, prefs) &&
      !usesExcludedMaterial(exercise, prefs) &&
      !touchesSoftZone(exercise, prefs),
  );

const groupByFamily = (
  exercises: ExerciseCatalogEntry[],
): Record<ExerciseTag, ExerciseCatalogEntry[]> => ({
  weightlifting: exercises.filter((ex) => ex.tag === 'weightlifting'),
  gymnastics: exercises.filter((ex) => ex.tag === 'gymnastics'),
  monostructural: exercises.filter((ex) => ex.tag === 'monostructural'),
});

/** Picks the number of exercises and the format-specific timing for a WOD type. */
const resolveParameters = (wodType: GeneratedWodType, rng: RandomSource): WodParameters => {
  const numExercises = rng.int(3, 4);

  switch (wodType) {
    case 'AMRAP':
      return { numExercises, timeCap: rng.int(12, 20) };
    case 'EMOM':
      // EMOM rotates one exercise per minute, so the cap must divide evenly by
      // the exercise count. The actual count is only known after selection (a
      // small catalog may yield fewer than numExercises), so the cap is
      // normalised in generateWOD rather than here.
      return { numExercises, timeCap: rng.int(10, 20) };
    case 'For Time':
      return { numExercises, rounds: rng.int(3, 5) };
  }
};

const pickOne = (pool: ExerciseCatalogEntry[], rng: RandomSource): ExerciseCatalogEntry =>
  pool[rng.int(0, pool.length - 1)];

/**
 * Selects exercises favouring a varied stimulus: one from each movement family
 * when possible, then fills the remaining slots without repetition.
 */
const selectExercises = (
  available: ExerciseCatalogEntry[],
  families: Record<ExerciseTag, ExerciseCatalogEntry[]>,
  numExercises: number,
  rng: RandomSource,
): ExerciseCatalogEntry[] => {
  const selected: ExerciseCatalogEntry[] = [];
  const chosenIds = new Set<number>();

  const add = (exercise: ExerciseCatalogEntry): void => {
    selected.push(exercise);
    chosenIds.add(exercise.exercise_id);
  };

  const hasEveryFamily = FAMILIES.every((family) => families[family].length > 0);
  if (hasEveryFamily) {
    FAMILIES.forEach((family) => add(pickOne(families[family], rng)));
  }

  const pool = available.filter((ex) => !chosenIds.has(ex.exercise_id));
  while (selected.length < numExercises && pool.length > 0) {
    const [next] = pool.splice(rng.int(0, pool.length - 1), 1);
    add(next);
  }

  if (selected.length < numExercises) {
    for (const exercise of rng.shuffle(available)) {
      if (selected.length === numExercises) break;
      if (!chosenIds.has(exercise.exercise_id)) add(exercise);
    }
  }

  return selected.slice(0, numExercises);
};

/** Turns a catalog entry into a workout exercise with format-appropriate loading. */
const enrichExercise = (
  entry: ExerciseCatalogEntry,
  units: UserUnits,
  rng: RandomSource,
): WodExercise => {
  const base: WodExercise = {
    name: entry.name,
    demoUrl: entry.demo_url,
    tag: entry.tag,
    scales: entry.scales,
  };

  switch (entry.tag) {
    case 'weightlifting':
      return {
        ...base,
        weight: units.weight === 'kg' ? entry.kg : entry.lbs,
        unit: units.weight,
        reps: rng.int(REP_RANGE.min, REP_RANGE.max),
      };
    case 'gymnastics':
      return { ...base, reps: rng.int(REP_RANGE.min, REP_RANGE.max) };
    case 'monostructural':
      return { ...base, metric: entry.default_metric, value: entry.default_value };
  }
};

/**
 * Generates a random WOD from the exercise catalog honouring the athlete's
 * preferences (exclusions, unavailable equipment and sensitive body zones).
 */
export function generateWOD(
  exercises: ExerciseCatalogEntry[],
  userUnits: UserUnits,
  userPrefs: UserPrefs,
  rng: RandomSource = defaultRandomSource,
): Wod {
  const available = filterAvailable(exercises, userPrefs);
  const families = groupByFamily(available);
  const { numExercises, timeCap, rounds } = resolveParameters(userPrefs.wodType, rng);
  const selected = selectExercises(available, families, numExercises, rng);
  const wodExercises = selected.map((entry) => enrichExercise(entry, userUnits, rng));

  // Normalise the EMOM cap to the number of exercises actually selected, which
  // may be fewer than requested when the catalog is small, so the WOD still
  // rotates whole one-minute cycles.
  const finalTimeCap =
    userPrefs.wodType === 'EMOM' && timeCap !== undefined && wodExercises.length > 0
      ? Math.ceil(timeCap / wodExercises.length) * wodExercises.length
      : timeCap;

  return {
    wodType: userPrefs.wodType,
    timeCap: finalTimeCap,
    rounds,
    exercises: wodExercises,
  };
}
