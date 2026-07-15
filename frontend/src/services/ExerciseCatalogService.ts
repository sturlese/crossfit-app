/**
 * ExerciseCatalogService
 *
 * Service for browsing and filtering exercises for the custom workout builder.
 * Wraps the exercise store/repository functionality with builder-specific helpers.
 */

import { ExerciseCatalogEntry } from '../repositories/interfaces/IExerciseRepository';
import { ExerciseTag } from '../types/customWorkout';
import { Colors } from '../components/design-system';

/**
 * Exercise category info for UI display
 * Colors match WodResultScreen for visual consistency
 */
export interface ExerciseCategoryInfo {
  tag: ExerciseTag;
  label: string;
  color: string;
  icon: string;
}

/**
 * Category configuration - uses design system semantic colors
 */
export const EXERCISE_CATEGORIES: ExerciseCategoryInfo[] = [
  {
    tag: 'weightlifting',
    label: 'Weightlifting',
    color: Colors.exercise.weightlifting, // Steel blue
    icon: 'dumbbell',
  },
  {
    tag: 'gymnastics',
    label: 'Gymnastics',
    color: Colors.exercise.gymnastics, // Violet
    icon: 'circle-outline',
  },
  {
    tag: 'monostructural',
    label: 'Cardio',
    color: Colors.exercise.monostructural, // Energy green
    icon: 'heart-pulse',
  },
];

/**
 * Gets category info by tag
 */
export const getCategoryInfo = (tag: ExerciseTag): ExerciseCategoryInfo => {
  return EXERCISE_CATEGORIES.find((c) => c.tag === tag) || EXERCISE_CATEGORIES[0];
};

/**
 * Filters exercises by category/tag
 */
export const filterExercisesByCategory = (
  exercises: ExerciseCatalogEntry[],
  category: ExerciseTag
): ExerciseCatalogEntry[] => {
  return exercises.filter((ex) => ex.tag === category);
};

/**
 * Filters exercises by search term (name)
 */
export const filterExercisesBySearch = (
  exercises: ExerciseCatalogEntry[],
  searchTerm: string
): ExerciseCatalogEntry[] => {
  if (!searchTerm.trim()) return exercises;

  const normalizedSearch = searchTerm.toLowerCase().trim();
  return exercises.filter((ex) =>
    ex.name.toLowerCase().includes(normalizedSearch)
  );
};

/**
 * Filters exercises by category and search term
 */
export const filterExercises = (
  exercises: ExerciseCatalogEntry[],
  category: ExerciseTag | null,
  searchTerm: string
): ExerciseCatalogEntry[] => {
  let filtered = exercises;

  // Filter by category if specified
  if (category) {
    filtered = filterExercisesByCategory(filtered, category);
  }

  // Filter by search term
  if (searchTerm) {
    filtered = filterExercisesBySearch(filtered, searchTerm);
  }

  // Sort by name. Sort a copy: when no category/search is applied, `filtered`
  // still aliases the caller's `exercises` array, and Array.sort mutates in
  // place — which would silently reorder a caller's (often memoized) source.
  return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Gets exercises grouped by category
 */
export const groupExercisesByCategory = (
  exercises: ExerciseCatalogEntry[]
): Record<ExerciseTag, ExerciseCatalogEntry[]> => {
  const grouped: Record<ExerciseTag, ExerciseCatalogEntry[]> = {
    weightlifting: [],
    gymnastics: [],
    monostructural: [],
  };

  exercises.forEach((ex) => {
    const tag = ex.tag as ExerciseTag;
    if (grouped[tag]) {
      grouped[tag].push(ex);
    }
  });

  // Sort each category by name
  Object.keys(grouped).forEach((key) => {
    grouped[key as ExerciseTag].sort((a, b) => a.name.localeCompare(b.name));
  });

  return grouped;
};

/**
 * Gets exercise count per category
 */
export const getExerciseCountByCategory = (
  exercises: ExerciseCatalogEntry[]
): Record<ExerciseTag, number> => {
  const counts: Record<ExerciseTag, number> = {
    weightlifting: 0,
    gymnastics: 0,
    monostructural: 0,
  };

  exercises.forEach((ex) => {
    const tag = ex.tag as ExerciseTag;
    if (counts[tag] !== undefined) {
      counts[tag]++;
    }
  });

  return counts;
};

/**
 * Determines which fields an exercise should have based on its tag
 */
export interface ExerciseFieldConfig {
  hasReps: boolean;
  hasWeight: boolean;
  hasCaloriesOrDistance: boolean;
  defaultReps?: number;
  defaultMetric?: string;
}

export const getExerciseFieldConfig = (exercise: ExerciseCatalogEntry): ExerciseFieldConfig => {
  const tag = exercise.tag;

  if (tag === 'weightlifting') {
    return {
      hasReps: true,
      hasWeight: true,
      hasCaloriesOrDistance: false,
      defaultReps: 10,
    };
  }

  if (tag === 'gymnastics') {
    return {
      hasReps: true,
      hasWeight: false,
      hasCaloriesOrDistance: false,
      defaultReps: 10,
    };
  }

  if (tag === 'monostructural') {
    return {
      hasReps: false,
      hasWeight: false,
      hasCaloriesOrDistance: true,
      defaultMetric: exercise.default_metric || 'cal',
    };
  }

  // Default
  return {
    hasReps: true,
    hasWeight: false,
    hasCaloriesOrDistance: false,
    defaultReps: 10,
  };
};

/**
 * Gets default values for an exercise based on user settings
 */
export const getExerciseDefaultValues = (
  exercise: ExerciseCatalogEntry,
  userUnitsWeight: 'kg' | 'lbs'
): {
  reps?: number;
  weight?: number;
  unit?: 'kg' | 'lbs';
  value?: number;
  metric?: string;
} => {
  const config = getExerciseFieldConfig(exercise);

  if (exercise.tag === 'weightlifting') {
    const weight = userUnitsWeight === 'kg' ? exercise.kg : exercise.lbs;
    return {
      reps: 10,
      weight: weight || undefined,
      unit: userUnitsWeight,
    };
  }

  if (exercise.tag === 'gymnastics') {
    return {
      reps: 10,
    };
  }

  if (exercise.tag === 'monostructural') {
    return {
      value: exercise.default_value || 20,
      metric: exercise.default_metric || 'cal',
    };
  }

  return { reps: 10 };
};

/**
 * Validates if an exercise has required fields set
 */
export const isExerciseConfigured = (exercise: {
  exerciseTag: ExerciseTag;
  reps?: number | null;
  weight?: number | null;
  value?: number | null;
}): boolean => {
  const { exerciseTag, reps, weight, value } = exercise;

  if (exerciseTag === 'weightlifting') {
    return typeof reps === 'number' && reps > 0;
  }

  if (exerciseTag === 'gymnastics') {
    return typeof reps === 'number' && reps > 0;
  }

  if (exerciseTag === 'monostructural') {
    return typeof value === 'number' && value > 0;
  }

  return true;
};
