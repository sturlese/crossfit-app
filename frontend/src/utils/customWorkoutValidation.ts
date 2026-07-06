import { CreateCustomWorkoutExerciseInput, WodType } from '../types/customWorkout';

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

/**
 * Validates a custom workout before saving
 */
export function validateCustomWorkout(
  wodType: WodType,
  timeCap: number,
  rounds: number,
  exercises: CreateCustomWorkoutExerciseInput[]
): ValidationResult {
  const errors: ValidationError[] = [];

  // Validate exercises
  if (exercises.length === 0) {
    errors.push({
      field: 'exercises',
      message: 'At least one exercise is required',
      code: 'EXERCISES_REQUIRED',
    });
  }

  // Validate time cap (only for AMRAP and EMOM, not For Time)
  if (wodType !== 'For Time' && timeCap <= 0) {
    errors.push({
      field: 'timeCap',
      message: 'Time cap must be greater than 0',
      code: 'INVALID_TIME_CAP',
    });
  }

  // Validate rounds for For Time
  if (wodType === 'For Time' && rounds <= 0) {
    errors.push({
      field: 'rounds',
      message: 'Rounds must be greater than 0 for For Time workouts',
      code: 'INVALID_ROUNDS',
    });
  }

  // Validate EMOM specific rules
  if (wodType === 'EMOM') {
    const emomErrors = validateEmomWorkout(timeCap, exercises);
    errors.push(...emomErrors);
  }

  // Validate each exercise
  exercises.forEach((exercise, index) => {
    const exerciseErrors = validateExercise(exercise, index);
    errors.push(...exerciseErrors);
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates EMOM-specific rules
 * EMOM time must be divisible by number of exercises
 */
export function validateEmomWorkout(
  timeCap: number,
  exercises: CreateCustomWorkoutExerciseInput[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (exercises.length === 0) {
    return errors; // Already handled by general validation
  }

  if (timeCap % exercises.length !== 0) {
    errors.push({
      field: 'emom',
      message: '', // Will be replaced with translation in UI
      code: 'EMOM_TIME_NOT_DIVISIBLE',
    });
  }

  return errors;
}

/**
 * Validates a single exercise
 */
export function validateExercise(
  exercise: CreateCustomWorkoutExerciseInput,
  index: number
): ValidationError[] {
  const errors: ValidationError[] = [];
  const fieldPrefix = `exercises[${index}]`;

  // Exercise name is required
  if (!exercise.exerciseName || exercise.exerciseName.trim() === '') {
    errors.push({
      field: `${fieldPrefix}.exerciseName`,
      message: 'Exercise name is required',
      code: 'EXERCISE_NAME_REQUIRED',
    });
  }

  // Exercise tag is required
  if (!exercise.exerciseTag) {
    errors.push({
      field: `${fieldPrefix}.exerciseTag`,
      message: 'Exercise type is required',
      code: 'EXERCISE_TAG_REQUIRED',
    });
  }

  // Validate based on exercise type
  if (exercise.exerciseTag === 'weightlifting' || exercise.exerciseTag === 'gymnastics') {
    if (!exercise.reps || exercise.reps <= 0) {
      errors.push({
        field: `${fieldPrefix}.reps`,
        message: 'Reps must be greater than 0',
        code: 'INVALID_REPS',
      });
    }
  }

  if (exercise.exerciseTag === 'monostructural') {
    if (!exercise.value || exercise.value <= 0) {
      errors.push({
        field: `${fieldPrefix}.value`,
        message: 'Value must be greater than 0',
        code: 'INVALID_VALUE',
      });
    }
    if (!exercise.metric) {
      errors.push({
        field: `${fieldPrefix}.metric`,
        message: 'Metric (cal/m) is required for cardio exercises',
        code: 'METRIC_REQUIRED',
      });
    }
  }

  // Validate weight if provided
  if (exercise.weight !== undefined && exercise.weight < 0) {
    errors.push({
      field: `${fieldPrefix}.weight`,
      message: 'Weight cannot be negative',
      code: 'INVALID_WEIGHT',
    });
  }

  return errors;
}

/**
 * Generates a default workout name based on type and exercises
 */
export function generateDefaultWorkoutName(
  wodType: WodType,
  timeCap: number,
  rounds: number,
  exercises: CreateCustomWorkoutExerciseInput[]
): string {
  const typeLabel = wodType.toUpperCase();
  const exerciseNames = exercises.slice(0, 3).map((e) => e.exerciseName);
  const exerciseSummary = exerciseNames.join(', ');
  const suffix = exercises.length > 3 ? ` +${exercises.length - 3}` : '';

  if (wodType === 'AMRAP') {
    return `${timeCap}min ${typeLabel}: ${exerciseSummary}${suffix}`;
  } else if (wodType === 'EMOM') {
    return `${timeCap}min ${typeLabel}: ${exerciseSummary}${suffix}`;
  } else {
    return `${rounds}R ${typeLabel}: ${exerciseSummary}${suffix}`;
  }
}

/**
 * Checks if a workout has minimum viable data
 */
export function hasMinimumData(
  exercises: CreateCustomWorkoutExerciseInput[],
  timeCap: number
): boolean {
  return exercises.length > 0 && timeCap > 0;
}

/**
 * Gets EMOM rounds (time divided by exercises)
 */
export function getEmomRounds(timeCap: number, exerciseCount: number): number {
  if (exerciseCount === 0) return 0;
  return Math.floor(timeCap / exerciseCount);
}

/**
 * Checks if EMOM time is valid for given exercise count
 */
export function isValidEmomTime(timeCap: number, exerciseCount: number): boolean {
  if (exerciseCount === 0) return false;
  return timeCap % exerciseCount === 0;
}

/**
 * Suggests valid EMOM times for given exercise count
 */
export function suggestEmomTimes(exerciseCount: number, maxMinutes: number = 30): number[] {
  if (exerciseCount === 0) return [];

  const suggestions: number[] = [];
  for (let i = exerciseCount; i <= maxMinutes; i += exerciseCount) {
    suggestions.push(i);
  }
  return suggestions;
}
