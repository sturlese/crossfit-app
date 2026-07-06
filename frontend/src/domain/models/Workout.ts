/**
 * Domain models for Workout/WOD
 *
 * Note: WodType is imported from types/wod.ts - the single source of truth.
 * This file contains domain-specific interfaces for workout generation.
 */

import { Exercise } from './Exercise';
import { WodType } from '../../types/wod';

// Re-export for backwards compatibility
export { WodType };

export interface Workout {
  id: string;
  type: WodType;
  exercises: Exercise[];
  timeCap?: number; // in minutes
  rounds?: number;
  createdAt: Date;
  completedAt?: Date;
  completedTime?: number; // in seconds
}

export interface WorkoutPreferences {
  wodType: WodType;
  excludedExercises?: (string | number)[];
  excludedMaterials?: string[];
  softOn?: string[]; // body zones to go easy on
  sex?: 'M' | 'F';
}

export interface WorkoutGenerationParams {
  preferences: WorkoutPreferences;
  userSettings: {
    unitsWeight: 'kg' | 'lbs';
    unitsDistance: 'km' | 'miles';
    sex?: 'M' | 'F';
  };
  exerciseCatalog: any[]; // Will be typed from Exercise model
}

export interface WorkoutResult {
  workout: Workout;
  metadata: {
    generatedAt: Date;
    generationTime: number; // milliseconds
    optimized: boolean;
    seed?: string;
  };
}
