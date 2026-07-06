/**
 * Type Index - Re-exports all types from their source modules
 *
 * This file provides a convenient single import point for common types.
 * The actual type definitions live in their respective modules.
 */

import type { WodExercise as WodExerciseType } from './wod';

// === WOD Types (from wod.ts - the single source of truth) ===
export {
  WodType,
  ExerciseTag,
  WeightUnit,
  WorkoutSource,
  ExerciseScale,
  WodExercise,
  WarmupStep,
  Wod,
  SavedWod,
  isSavedWod,
  createSavedWod,
} from './wod';

// === Custom Workout Types ===
export {
  CustomWorkoutExercise,
  CustomWorkout,
  CreateCustomWorkoutInput,
  CreateCustomWorkoutExerciseInput,
  UpdateCustomWorkoutInput,
  CustomWorkoutRow,
  CustomWorkoutExerciseRow,
  CustomWorkoutDraft,
  generateWorkoutName,
  mapRowToCustomWorkout,
  mapRowToCustomWorkoutExercise,
  mapCustomWorkoutToWod,
  EMPTY_DRAFT,
} from './customWorkout';

// === WOD Editor Types ===
export {
  EditableValueType,
  ExerciseUpdate,
  WodParameterUpdate,
  EditableExerciseField,
  ExerciseEditConfig,
  EmomValidation,
  getExerciseEditConfig,
  getValidEmomMinutes,
  validateEmomTimeCap,
  VALUE_CONSTRAINTS,
} from './wodEditor';

// === User Settings Types ===

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type FitnessGoal = 'endurance' | 'strength' | 'fat_loss' | 'maintenance';

export interface UserSettings {
  unitsWeight: 'kg' | 'lbs';
  unitsDistance: 'km' | 'miles';
  sex: 'M' | 'F';
  language: 'en' | 'es' | 'pt' | 'it' | 'fr';
  onboardingCompleted?: boolean;
  excludedEquipment: string[];
  sensitiveZones: string[];
  experienceLevel?: ExperienceLevel;
  fitnessGoal?: FitnessGoal;
}

// === Legacy Export for backwards compatibility ===
// The old Exercise interface from index.ts is no longer needed
// All code should use WodExercise from wod.ts
// If you need this type, use WodExercise instead
export type Exercise = WodExerciseType;
