import { IUserRepository } from './interfaces/IUserRepository';
import { IWorkoutRepository } from './interfaces/IWorkoutRepository';
import { IExerciseRepository } from './interfaces/IExerciseRepository';
import { SupabaseUserRepository } from './implementations/SupabaseUserRepository';
import { SupabaseWorkoutRepository } from './implementations/SupabaseWorkoutRepository';
import { SupabaseExerciseRepository } from './implementations/SupabaseExerciseRepository';
import { createLogger } from '../services/logging';

const log = createLogger('RepositoryContainer');

export type RepositoryType = 'user' | 'workout' | 'exercise';

export class RepositoryContainer {
  private static repositories: Map<RepositoryType, any> = new Map();

  static initialize() {
    this.repositories.set('user', new SupabaseUserRepository());
    this.repositories.set('workout', new SupabaseWorkoutRepository());
    this.repositories.set('exercise', new SupabaseExerciseRepository());
  }

  static get<T>(type: RepositoryType): T {
    if (!this.repositories.has(type)) {
      throw new Error(`Repository ${type} not found. Make sure to call initialize() first.`);
    }
    return this.repositories.get(type) as T;
  }

  static getUser(): IUserRepository {
    return this.get<IUserRepository>('user');
  }

  static getWorkout(): IWorkoutRepository {
    return this.get<IWorkoutRepository>('workout');
  }

  static getExercise(): IExerciseRepository {
    return this.get<IExerciseRepository>('exercise');
  }

  /** For testing - allow overriding repositories. */
  static override<T>(type: RepositoryType, repository: T): void {
    this.repositories.set(type, repository);
  }

  static reset(): void {
    this.repositories.clear();
    this.initialize();
  }
}

try {
  RepositoryContainer.initialize();
  log.info('RepositoryContainer initialized');
} catch (error) {
  log.error('Failed to initialize RepositoryContainer:', error);
  throw error;
}