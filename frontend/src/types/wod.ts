/**
 * Unified WOD (Workout of the Day) Type System
 *
 * This is the SINGLE SOURCE OF TRUTH for all WOD-related types.
 * All other modules should import from here or re-export from here.
 *
 * Type Hierarchy:
 * - WodType: The workout format (AMRAP, EMOM, For Time)
 * - WodExercise: An exercise within a workout
 * - Wod: The complete workout structure (supports both active and saved states)
 */

import { WodType, ExerciseEditConfig, getExerciseEditConfig } from './wodEditor';

// Re-export WodType so consumers don't need to know about wodEditor
export { WodType };

/**
 * Exercise category/tag for UI color coding and classification
 */
export type ExerciseTag = 'weightlifting' | 'gymnastics' | 'monostructural';

/**
 * Weight unit
 */
export type WeightUnit = 'kg' | 'lbs';

/**
 * Source of a workout - for distinguishing in history
 * null/undefined = legacy workouts (before custom feature) - treated as 'generated'
 */
export type WorkoutSource = 'generated' | 'custom' | null;

/**
 * Exercise scale/modification option
 */
export interface ExerciseScale {
  description: string;
  relative_intensity: number | string;
}

/**
 * Unified WOD Exercise - used across all workout contexts
 *
 * This interface supports all exercise types:
 * - Weightlifting: uses weight, unit, reps
 * - Gymnastics: uses reps
 * - Monostructural: uses metric, value (for calories/distance)
 */
export interface WodExercise {
  /** Exercise name (display name) */
  name: string;

  /** URL to exercise demonstration video */
  demoUrl: string;

  /** Exercise category for UI color coding */
  tag?: ExerciseTag;

  /** Number of repetitions (weightlifting, gymnastics) */
  reps?: number;

  /** Weight value (weightlifting) */
  weight?: number;

  /** Weight unit (weightlifting) */
  unit?: WeightUnit;

  /** Metric type: 'cal', 'meters', 'km' (monostructural) */
  metric?: string;

  /** Metric value: calories or distance (monostructural) */
  value?: number;

  /** Scaling options for the exercise */
  scales?: ExerciseScale[];
}

/**
 * Warmup step structure
 */
export interface WarmupStep {
  name: string;
  reps?: string;
  duration?: string;
  type: 'general' | 'specific';
  description: string;
}

/**
 * Unified WOD (Workout of the Day)
 *
 * This interface supports both:
 * - Active workouts (being generated/edited): only core fields
 * - Saved workouts (in history): includes metadata fields
 *
 * Metadata fields (id, createdAt, etc.) are optional to support active workouts.
 */
export interface Wod {
  // === Core WOD fields (always present) ===

  /** Workout format: AMRAP, EMOM, or For Time */
  wodType: WodType;

  /** List of exercises in the workout */
  exercises: WodExercise[];

  /** Time cap in minutes (AMRAP, EMOM) */
  timeCap?: number;

  /** Number of rounds (For Time) */
  rounds?: number;

  /** Warmup routine */
  warmup?: WarmupStep[];

  // === Metadata fields (present in saved workouts) ===

  /** Unique identifier (present when saved) */
  id?: string;

  /** ISO timestamp when workout was created */
  createdAt?: string;

  /** ISO timestamp when workout was completed */
  completedAt?: string;

  /** Time taken to complete in seconds */
  completedTime?: number;

  /** User comment about the workout */
  comment?: string;

  /** Source: 'generated', 'custom', or null (legacy) */
  source?: WorkoutSource;

  /** Reference to custom workout if source is 'custom' */
  customWorkoutId?: string;
}

/**
 * Saved WOD with required metadata fields
 * Use this type when you know the WOD has been saved to history
 */
export interface SavedWod extends Wod {
  id: string;
  createdAt: string;
}

/**
 * Type guard to check if a WOD has been saved
 */
export const isSavedWod = (wod: Wod): wod is SavedWod => {
  return wod.id !== undefined && wod.createdAt !== undefined;
};

/**
 * Creates a SavedWod from a Wod by adding metadata
 */
export const createSavedWod = (
  wod: Wod,
  metadata: {
    id: string;
    createdAt: string;
    completedAt?: string;
    completedTime?: number;
    comment?: string;
    source?: WorkoutSource;
    customWorkoutId?: string;
  }
): SavedWod => ({
  ...wod,
  ...metadata,
});

// Re-export utilities from wodEditor for convenience
export { ExerciseEditConfig, getExerciseEditConfig };
