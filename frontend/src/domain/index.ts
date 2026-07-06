// Models
export type { Exercise, ExerciseTemplate, ExerciseSelection, ExerciseCategory, MovementPattern, BodyZone } from './models/Exercise';
export type { Workout, WorkoutPreferences, WorkoutGenerationParams, WorkoutResult, WodType } from './models/Workout';
export type { User, UserPreferences, UserStats, UserProgress, Achievement, PersonalRecord } from './models/User';

// Services
export { WodGenerationService, type IWodGenerationService, type ValidationResult } from './services/WodGenerationService';
export { ExerciseSelectionService, type IExerciseSelectionService, type SelectionConstraints } from './services/ExerciseSelectionService';
export { WorkoutOptimizationService, type IWorkoutOptimizationService, type OptimizationResult, type OptimizationChange } from './services/WorkoutOptimizationService';

// Validators
export { WorkoutValidator, type ValidationRule } from './validators/WorkoutValidator';
export { UserPreferencesValidator, type PreferencesValidationResult } from './validators/UserPreferencesValidator';