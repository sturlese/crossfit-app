/**
 * Types for Custom Workout functionality
 *
 * Allows users to create, save, and reuse their own workouts.
 *
 * Note: Core types (WodType, ExerciseTag, WeightUnit, WorkoutSource)
 * are imported from wod.ts - the single source of truth.
 */

import { WodType, ExerciseTag, WeightUnit, Wod, WodExercise } from './wod';

// Re-export for convenience (but wod.ts is the source)
export { WodType, ExerciseTag, WeightUnit };

/**
 * Custom workout exercise - stored in custom_workout_exercises table
 */
export interface CustomWorkoutExercise {
  id: string;
  workoutId: string;
  exerciseName: string;
  exerciseTag: ExerciseTag;
  orderIndex: number;
  reps: number | null;
  weight: number | null;
  unit: WeightUnit | null;
  value: number | null; // for calories/distance
  metric: string | null; // 'cal', 'meters', etc.
  demoUrl: string | null;
}

/**
 * Custom workout - stored in custom_workouts table
 */
export interface CustomWorkout {
  id: string;
  userId: string;
  name: string | null;
  wodType: WodType;
  timeCap: number | null; // for AMRAP/EMOM
  rounds: number | null; // for For Time
  exerciseCount: number; // count of exercises
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
  exercises?: CustomWorkoutExercise[]; // populated when fetching with exercises
}

/**
 * Input for creating a new custom workout
 */
export interface CreateCustomWorkoutInput {
  name?: string | null;
  wodType: WodType;
  timeCap?: number | null;
  rounds?: number | null;
  exercises: CreateCustomWorkoutExerciseInput[];
}

/**
 * Input for creating a custom workout exercise
 */
export interface CreateCustomWorkoutExerciseInput {
  exerciseName: string;
  exerciseTag: ExerciseTag;
  orderIndex: number;
  reps?: number | null;
  weight?: number | null;
  unit?: WeightUnit | null;
  value?: number | null;
  metric?: string | null;
  demoUrl?: string | null;
}

/**
 * Input for updating an existing custom workout
 */
export interface UpdateCustomWorkoutInput {
  id: string;
  name?: string | null;
  wodType?: WodType;
  timeCap?: number | null;
  rounds?: number | null;
  exercises?: CreateCustomWorkoutExerciseInput[];
}

/**
 * Database row type for custom_workouts table
 */
export interface CustomWorkoutRow {
  id: string;
  user_id: string;
  name: string | null;
  wod_type: string;
  time_cap: number | null;
  rounds: number | null;
  created_at: string;
  updated_at: string;
  last_used_at: string | null;
}

/**
 * Database row type for custom_workout_exercises table
 */
export interface CustomWorkoutExerciseRow {
  id: string;
  workout_id: string;
  exercise_name: string;
  exercise_tag: string;
  order_index: number;
  reps: number | null;
  weight: number | null;
  unit: string | null;
  value: number | null;
  metric: string | null;
  demo_url: string | null;
}

/**
 * Draft workout being created (stored in AsyncStorage)
 */
export interface CustomWorkoutDraft {
  wodType: WodType | null;
  timeCap: number | null;
  rounds: number | null;
  exercises: CreateCustomWorkoutExerciseInput[];
  name: string | null;
  lastModified: string;
}

/**
 * Generates an auto-name for a workout based on its type and parameters
 */
export const generateWorkoutName = (
  wodType: WodType,
  timeCap: number | null,
  rounds: number | null,
  exerciseCount: number
): string => {
  const param = wodType === 'For Time'
    ? `${rounds || 0} rounds`
    : `${timeCap || 0} min`;
  return `${wodType} ${param} - ${exerciseCount} ex`;
};

/**
 * Maps database row to CustomWorkout type
 */
export const mapRowToCustomWorkout = (row: CustomWorkoutRow, exerciseCount = 0): CustomWorkout => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  wodType: row.wod_type as WodType,
  timeCap: row.time_cap,
  rounds: row.rounds,
  exerciseCount,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  lastUsedAt: row.last_used_at,
});

/**
 * Maps database row to CustomWorkoutExercise type
 */
export const mapRowToCustomWorkoutExercise = (row: CustomWorkoutExerciseRow): CustomWorkoutExercise => ({
  id: row.id,
  workoutId: row.workout_id,
  exerciseName: row.exercise_name,
  exerciseTag: row.exercise_tag as ExerciseTag,
  orderIndex: row.order_index,
  reps: row.reps,
  weight: row.weight,
  unit: row.unit as WeightUnit | null,
  value: row.value,
  metric: row.metric,
  demoUrl: row.demo_url,
});

/**
 * Maps CustomWorkout to the unified Wod type
 *
 * This function converts a CustomWorkout (from the database) to the
 * unified Wod interface used throughout the application.
 */
export const mapCustomWorkoutToWod = (workout: CustomWorkout): Wod => ({
  wodType: workout.wodType,
  timeCap: workout.timeCap ?? undefined,
  rounds: workout.rounds ?? undefined,
  exercises: (workout.exercises || []).map((ex): WodExercise => ({
    name: ex.exerciseName,
    demoUrl: ex.demoUrl ?? '',
    tag: ex.exerciseTag,
    reps: ex.reps ?? undefined,
    weight: ex.weight ?? undefined,
    unit: ex.unit ?? undefined,
    value: ex.value ?? undefined,
    metric: ex.metric ?? undefined,
  })),
});

/**
 * Empty draft for initializing new workout creation
 */
export const EMPTY_DRAFT: CustomWorkoutDraft = {
  wodType: null,
  timeCap: null,
  rounds: null,
  exercises: [],
  name: null,
  lastModified: new Date().toISOString(),
};
