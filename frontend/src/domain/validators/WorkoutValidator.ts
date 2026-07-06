import { Workout, WorkoutPreferences } from '../models/Workout';
import { Exercise } from '../models/Exercise';

export interface ValidationRule<T> {
  validate(item: T): ValidationResult;
  name: string;
  severity: 'error' | 'warning' | 'info';
}

export interface ValidationResult {
  isValid: boolean;
  message?: string;
  details?: any;
}

export class WorkoutValidator {
  private workoutRules: ValidationRule<Workout>[] = [];
  private exerciseRules: ValidationRule<Exercise>[] = [];
  private preferencesRules: ValidationRule<WorkoutPreferences>[] = [];

  constructor() {
    this.initializeRules();
  }

  validateWorkout(workout: Workout): ValidationResult {
    const results = this.workoutRules.map(rule => ({
      rule: rule.name,
      severity: rule.severity,
      ...rule.validate(workout),
    }));

    const errors = results.filter(r => !r.isValid && r.severity === 'error');
    const warnings = results.filter(r => !r.isValid && r.severity === 'warning');

    return {
      isValid: errors.length === 0,
      message: errors.length > 0 ? errors.map(e => e.message).join('; ') : undefined,
      details: {
        errors: errors.map(e => e.message),
        warnings: warnings.map(w => w.message),
        allResults: results,
      },
    };
  }

  validateExercise(exercise: Exercise): ValidationResult {
    const results = this.exerciseRules.map(rule => ({
      rule: rule.name,
      severity: rule.severity,
      ...rule.validate(exercise),
    }));

    const errors = results.filter(r => !r.isValid && r.severity === 'error');
    const warnings = results.filter(r => !r.isValid && r.severity === 'warning');

    return {
      isValid: errors.length === 0,
      message: errors.length > 0 ? errors.map(e => e.message).join('; ') : undefined,
      details: {
        errors: errors.map(e => e.message),
        warnings: warnings.map(w => w.message),
        allResults: results,
      },
    };
  }

  validatePreferences(preferences: WorkoutPreferences): ValidationResult {
    const results = this.preferencesRules.map(rule => ({
      rule: rule.name,
      severity: rule.severity,
      ...rule.validate(preferences),
    }));

    const errors = results.filter(r => !r.isValid && r.severity === 'error');
    const warnings = results.filter(r => !r.isValid && r.severity === 'warning');

    return {
      isValid: errors.length === 0,
      message: errors.length > 0 ? errors.map(e => e.message).join('; ') : undefined,
      details: {
        errors: errors.map(e => e.message),
        warnings: warnings.map(w => w.message),
        allResults: results,
      },
    };
  }

  private initializeRules(): void {
    // Workout validation rules
    this.workoutRules = [
      {
        name: 'has_exercises',
        severity: 'error',
        validate: (workout) => ({
          isValid: workout.exercises && workout.exercises.length > 0,
          message: 'Workout must have at least one exercise',
        }),
      },
      {
        name: 'exercise_count_appropriate',
        severity: 'warning',
        validate: (workout) => ({
          isValid: workout.exercises.length >= 3 && workout.exercises.length <= 6,
          message: `Workout has ${workout.exercises.length} exercises. Recommended: 3-6 exercises`,
        }),
      },
      {
        name: 'has_time_structure',
        severity: 'error',
        validate: (workout) => ({
          isValid: Boolean(workout.timeCap || workout.rounds),
          message: 'Workout must have either time cap or rounds specified',
        }),
      },
      {
        name: 'time_cap_reasonable',
        severity: 'warning',
        validate: (workout) => {
          if (!workout.timeCap) return { isValid: true };
          const isReasonable = workout.timeCap >= 5 && workout.timeCap <= 45;
          return {
            isValid: isReasonable,
            message: `Time cap of ${workout.timeCap} minutes may be ${workout.timeCap < 5 ? 'too short' : 'too long'}`,
          };
        },
      },
      {
        name: 'rounds_reasonable',
        severity: 'warning',
        validate: (workout) => {
          if (!workout.rounds) return { isValid: true };
          const isReasonable = workout.rounds >= 2 && workout.rounds <= 7;
          return {
            isValid: isReasonable,
            message: `${workout.rounds} rounds may be ${workout.rounds < 2 ? 'too few' : 'too many'}`,
          };
        },
      },
      {
        name: 'exercise_variety',
        severity: 'warning',
        validate: (workout) => {
          const categories = new Set(workout.exercises.map(ex => ex.category));
          return {
            isValid: categories.size >= 2,
            message: 'Workout should include exercises from multiple categories for variety',
          };
        },
      },
    ];

    // Exercise validation rules
    this.exerciseRules = [
      {
        name: 'has_name',
        severity: 'error',
        validate: (exercise) => ({
          isValid: !!exercise.name && exercise.name.trim().length > 0,
          message: 'Exercise must have a name',
        }),
      },
      {
        name: 'has_demo_url',
        severity: 'warning',
        validate: (exercise) => ({
          isValid: !!exercise.demoUrl,
          message: 'Exercise should have a demonstration URL',
        }),
      },
      {
        name: 'reps_reasonable',
        severity: 'warning',
        validate: (exercise) => {
          if (!exercise.reps) return { isValid: true };
          const isReasonable = exercise.reps >= 3 && exercise.reps <= 50;
          return {
            isValid: isReasonable,
            message: `${exercise.reps} reps for ${exercise.name} may be ${exercise.reps < 3 ? 'too few' : 'too many'}`,
          };
        },
      },
      {
        name: 'weight_reasonable',
        severity: 'warning',
        validate: (exercise) => {
          if (!exercise.weight) return { isValid: true };
          const unit = exercise.weightUnit || 'kg';
          const maxWeight = unit === 'kg' ? 200 : 450; // kg or lbs
          const minWeight = unit === 'kg' ? 5 : 10;
          
          const isReasonable = exercise.weight >= minWeight && exercise.weight <= maxWeight;
          return {
            isValid: isReasonable,
            message: `${exercise.weight}${unit} for ${exercise.name} may be ${exercise.weight < minWeight ? 'too light' : 'too heavy'}`,
          };
        },
      },
      {
        name: 'distance_reasonable',
        severity: 'warning',
        validate: (exercise) => {
          if (!exercise.distance) return { isValid: true };
          const unit = exercise.distanceUnit || 'meters';
          let maxDistance = 5000; // meters
          let minDistance = 50;
          
          if (unit === 'km') {
            maxDistance = 5;
            minDistance = 0.1;
          } else if (unit === 'miles') {
            maxDistance = 3;
            minDistance = 0.1;
          }
          
          const isReasonable = exercise.distance >= minDistance && exercise.distance <= maxDistance;
          return {
            isValid: isReasonable,
            message: `${exercise.distance} ${unit} for ${exercise.name} may be ${exercise.distance < minDistance ? 'too short' : 'too long'}`,
          };
        },
      },
    ];

    // Preferences validation rules
    this.preferencesRules = [
      {
        name: 'valid_workout_type',
        severity: 'error',
        validate: (prefs) => ({
          isValid: ['AMRAP', 'EMOM', 'For Time'].includes(prefs.wodType),
          message: 'Invalid workout type specified',
        }),
      },
      {
        name: 'excluded_exercises_reasonable',
        severity: 'warning',
        validate: (prefs) => {
          const count = prefs.excludedExercises?.length || 0;
          return {
            isValid: count < 20,
            message: `${count} excluded exercises may significantly limit workout variety`,
          };
        },
      },
      {
        name: 'excluded_materials_reasonable',
        severity: 'warning',
        validate: (prefs) => {
          const count = prefs.excludedMaterials?.length || 0;
          return {
            isValid: count < 5,
            message: `${count} excluded equipment types may significantly limit exercise options`,
          };
        },
      },
      {
        name: 'soft_zones_reasonable',
        severity: 'info',
        validate: (prefs) => {
          const count = prefs.softOn?.length || 0;
          return {
            isValid: count < 4,
            message: `${count} sensitive body zones noted - exercises will be selected carefully`,
          };
        },
      },
    ];
  }

  addWorkoutRule(rule: ValidationRule<Workout>): void {
    this.workoutRules.push(rule);
  }

  addExerciseRule(rule: ValidationRule<Exercise>): void {
    this.exerciseRules.push(rule);
  }

  addPreferencesRule(rule: ValidationRule<WorkoutPreferences>): void {
    this.preferencesRules.push(rule);
  }
}