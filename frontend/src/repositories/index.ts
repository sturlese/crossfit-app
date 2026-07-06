// Interfaces
export type { IUserRepository, UserSettings } from './interfaces/IUserRepository';
export type { IWorkoutRepository, WorkoutHistoryEntry, SaveWorkoutParams } from './interfaces/IWorkoutRepository';
export type { IExerciseRepository, ExerciseCatalogEntry, ExerciseFilters } from './interfaces/IExerciseRepository';

// Implementations
export { SupabaseUserRepository } from './implementations/SupabaseUserRepository';
export { SupabaseWorkoutRepository } from './implementations/SupabaseWorkoutRepository';
export { SupabaseExerciseRepository } from './implementations/SupabaseExerciseRepository';

// Container
export { RepositoryContainer, type RepositoryType } from './RepositoryContainer';