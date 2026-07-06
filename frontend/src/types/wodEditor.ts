/**
 * Types for WOD editing functionality
 */

export type WodType = 'AMRAP' | 'EMOM' | 'For Time';

export type EditableValueType = 'reps' | 'weight' | 'calories' | 'distance' | 'timeCap' | 'rounds';

export interface ExerciseUpdate {
  exerciseIndex: number;
  field: 'reps' | 'weight' | 'value';
  newValue: number;
}

export interface WodParameterUpdate {
  field: 'timeCap' | 'rounds';
  newValue: number;
}

export interface EditableExerciseField {
  type: EditableValueType;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step: number;
}

/**
 * Configuration for editable fields based on exercise category
 */
export interface ExerciseEditConfig {
  hasReps: boolean;
  hasWeight: boolean;
  hasCalories: boolean;
  hasDistance: boolean;
}

/**
 * Validation result for EMOM time cap
 */
export interface EmomValidation {
  isValid: boolean;
  validOptions: number[];
  nearestValid: number;
}

/**
 * Gets the edit configuration based on exercise data
 */
export const getExerciseEditConfig = (exercise: {
  reps?: number;
  weight?: number;
  metric?: string;
  value?: number;
}): ExerciseEditConfig => {
  return {
    hasReps: exercise.reps !== undefined,
    hasWeight: exercise.weight !== undefined,
    hasCalories: exercise.metric === 'cal' && exercise.value !== undefined,
    hasDistance: (exercise.metric === 'meters' || exercise.metric === 'km') && exercise.value !== undefined,
  };
};

/**
 * Gets valid EMOM minutes (must be multiple of exercise count)
 */
export const getValidEmomMinutes = (
  numExercises: number,
  minMinutes: number = 6,
  maxMinutes: number = 30
): number[] => {
  if (numExercises <= 0) return [];

  const validMinutes: number[] = [];
  for (let i = numExercises; i <= maxMinutes; i += numExercises) {
    if (i >= minMinutes) {
      validMinutes.push(i);
    }
  }
  return validMinutes;
};

/**
 * Validates if a timeCap is valid for EMOM
 */
export const validateEmomTimeCap = (
  timeCap: number,
  numExercises: number,
  minMinutes: number = 6,
  maxMinutes: number = 30
): EmomValidation => {
  const validOptions = getValidEmomMinutes(numExercises, minMinutes, maxMinutes);
  const isValid = validOptions.includes(timeCap);

  // Find nearest valid option
  let nearestValid = validOptions[0] || numExercises;
  let minDiff = Math.abs(timeCap - nearestValid);

  for (const option of validOptions) {
    const diff = Math.abs(timeCap - option);
    if (diff < minDiff) {
      minDiff = diff;
      nearestValid = option;
    }
  }

  return { isValid, validOptions, nearestValid };
};

/**
 * Value constraints for different editable fields
 */
export const VALUE_CONSTRAINTS: Record<EditableValueType, { min: number; max: number; step: number }> = {
  reps: { min: 1, max: 100, step: 1 },
  weight: { min: 0, max: 500, step: 2.5 },
  calories: { min: 1, max: 100, step: 1 },
  distance: { min: 50, max: 5000, step: 50 },
  timeCap: { min: 5, max: 30, step: 1 },
  rounds: { min: 1, max: 10, step: 1 },
};
