import { WorkoutHistoryEntry } from '../../src/repositories/interfaces/IWorkoutRepository';
import { UserSettings } from '../../src/repositories/interfaces/IUserRepository';
import { ExerciseCatalogEntry } from '../../src/repositories/interfaces/IExerciseRepository';
import { Wod } from '../../src/types/wod';
import { Exercise } from '../../src/types';

// Factory for creating test user settings
export const createTestUserSettings = (overrides: Partial<UserSettings> = {}): UserSettings => ({
  id: 'test-settings-123',
  user_id: 'test-user-123',
  units_weight: 'kg',
  units_distance: 'km',
  sex: 'M',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides,
});

// Factory for creating test exercises
export const createTestExercise = (overrides: Partial<Exercise> = {}): Exercise => ({
  name: 'Test Exercise',
  demoUrl: 'https://youtube.com/watch?v=test',
  reps: 10,
  weight: 0,
  unit: 'kg',
  ...overrides,
});

// Factory for creating test WODs
export const createTestWod = (overrides: Partial<Wod> = {}): Wod => ({
  id: `test-wod-${Date.now()}`,
  wodType: 'AMRAP',
  exercises: [
    createTestExercise({ name: 'Push-ups', reps: 10 }),
    createTestExercise({ name: 'Squats', reps: 15 }),
  ],
  timeCap: 15,
  createdAt: new Date().toISOString(),
  ...overrides,
});

// Factory for creating test workout history entries
export const createTestWorkoutHistoryEntry = (overrides: Partial<WorkoutHistoryEntry> = {}): WorkoutHistoryEntry => ({
  id: `test-workout-${Date.now()}`,
  user_id: 'test-user-123',
  wod_id: 'test-wod-123',
  wod_type: 'AMRAP',
  exercises: [
    { name: 'Push-ups', demoUrl: 'https://youtube.com/watch?v=pushups', reps: 10 },
    { name: 'Squats', demoUrl: 'https://youtube.com/watch?v=squats', reps: 15 },
  ],
  time_cap: 15,
  created_at: new Date().toISOString(),
  ...overrides,
});

// Factory for creating test exercise catalog entries
export const createTestExerciseCatalogEntry = (overrides: Partial<ExerciseCatalogEntry> = {}): ExerciseCatalogEntry => ({
  exercise_id: Math.floor(Math.random() * 1000),
  name: 'Test Exercise',
  equipment: 'bodyweight',
  demo_url: 'https://youtube.com/watch?v=test',
  tag: 'gymnastics',
  active: true,
  ...overrides,
});

// Factory for creating multiple test items
export const createTestExerciseList = (count: number = 3): Exercise[] => {
  return Array.from({ length: count }, (_, index) => 
    createTestExercise({ 
      name: `Exercise ${index + 1}`,
      reps: 10 + index * 2,
    })
  );
};

export const createTestWorkoutHistory = (count: number = 5, userId: string = 'test-user-123'): WorkoutHistoryEntry[] => {
  return Array.from({ length: count }, (_, index) => 
    createTestWorkoutHistoryEntry({
      id: `workout-${index + 1}`,
      user_id: userId,
      wod_id: `wod-${index + 1}`,
      created_at: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString(), // Different days
      completed_at: new Date(Date.now() - index * 24 * 60 * 60 * 1000 + 15 * 60 * 1000).toISOString(), // 15 min later
      completed_time: 900 + index * 60, // Different completion times
    })
  );
};

export const createTestExerciseCatalog = (count: number = 10): ExerciseCatalogEntry[] => {
  const categories = ['weightlifting', 'gymnastics', 'monostructural'];
  const equipments = ['barbell', 'dumbbell', 'bodyweight', 'kettlebell', 'none'];
  
  return Array.from({ length: count }, (_, index) => 
    createTestExerciseCatalogEntry({
      exercise_id: index + 1,
      name: `Exercise ${index + 1}`,
      tag: categories[index % categories.length] as any,
      equipment: equipments[index % equipments.length],
      kg: index % 2 === 0 ? 50 + index * 5 : undefined,
      lbs: index % 2 === 0 ? 110 + index * 10 : undefined,
      sex: index % 3 === 0 ? 'M' : index % 3 === 1 ? 'F' : undefined,
    })
  );
};

// Utility functions for test scenarios
export const createAuthenticatedUser = () => ({
  id: 'test-user-123',
  email: 'test@example.com',
  name: 'Test User',
  provider: 'dev' as const,
});

export const createUnauthenticatedState = () => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
});

export const createAuthenticatedState = (userOverrides = {}) => ({
  user: { ...createAuthenticatedUser(), ...userOverrides },
  isLoading: false,
  isAuthenticated: true,
  error: null,
});

export const createLoadingState = () => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
});

export const createErrorState = (errorMessage: string = 'Test error') => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: {
    code: 'TEST_ERROR',
    message: errorMessage,
  },
});

// Mock data for different workout types
export const createAMRAPWod = (overrides: Partial<Wod> = {}): Wod => 
  createTestWod({
    wodType: 'AMRAP',
    timeCap: 15,
    rounds: undefined,
    ...overrides,
  });

export const createEMOMWod = (overrides: Partial<Wod> = {}): Wod => 
  createTestWod({
    wodType: 'EMOM',
    timeCap: 12,
    rounds: undefined,
    ...overrides,
  });

export const createForTimeWod = (overrides: Partial<Wod> = {}): Wod =>
  createTestWod({
    wodType: 'For Time',
    timeCap: undefined,
    rounds: 5,
    ...overrides,
  });

// Factories for WOD editing tests

/**
 * Creates a WOD with the proper structure for editing tests
 * Uses the actual Wod interface structure with wodType instead of type
 */
export const createEditableWod = (overrides: Partial<{
  wodType: string;
  timeCap?: number;
  rounds?: number;
  exercises: Array<{
    name: string;
    demoUrl: string;
    weight?: number;
    unit?: 'kg' | 'lbs';
    metric?: string;
    value?: number;
    scales: Array<{ description: string; relative_intensity: number | string }>;
    reps?: number;
  }>;
}> = {}) => ({
  wodType: 'AMRAP' as string,
  timeCap: 15,
  exercises: [
    {
      name: 'Kettlebell Snatch',
      demoUrl: 'https://youtube.com/watch?v=test1',
      reps: 13,
      weight: 24,
      unit: 'kg' as const,
      scales: [{ description: 'RX', relative_intensity: 1 }],
    },
    {
      name: 'Ring Dip',
      demoUrl: 'https://youtube.com/watch?v=test2',
      reps: 9,
      scales: [{ description: 'RX', relative_intensity: 1 }],
    },
    {
      name: 'Ski Erg',
      demoUrl: 'https://youtube.com/watch?v=test3',
      metric: 'cal',
      value: 15,
      scales: [{ description: 'RX', relative_intensity: 1 }],
    },
  ],
  ...overrides,
});

/**
 * Creates an editable AMRAP WOD
 */
export const createEditableAMRAP = (overrides = {}) =>
  createEditableWod({
    wodType: 'AMRAP',
    timeCap: 14,
    ...overrides,
  });

/**
 * Creates an editable EMOM WOD with valid timeCap (multiple of exercise count)
 */
export const createEditableEMOM = (exerciseCount: number = 3, overrides = {}) =>
  createEditableWod({
    wodType: 'EMOM',
    timeCap: exerciseCount * 4, // Default to 4 rounds per exercise
    exercises: Array.from({ length: exerciseCount }, (_, i) => ({
      name: `Exercise ${i + 1}`,
      demoUrl: `https://youtube.com/watch?v=test${i}`,
      reps: 10 + i,
      scales: [{ description: 'RX', relative_intensity: 1 }],
    })),
    ...overrides,
  });

/**
 * Creates an editable For Time WOD
 */
export const createEditableForTime = (overrides = {}) =>
  createEditableWod({
    wodType: 'For Time',
    timeCap: undefined,
    rounds: 5,
    ...overrides,
  });

/**
 * Creates an exercise with weightlifting properties (reps + weight)
 */
export const createWeightliftingExercise = (overrides = {}) => ({
  name: 'Barbell Back Squat',
  demoUrl: 'https://youtube.com/watch?v=squat',
  reps: 10,
  weight: 60,
  unit: 'kg' as const,
  scales: [{ description: 'RX', relative_intensity: 1 }],
  ...overrides,
});

/**
 * Creates an exercise with gymnastics properties (reps only)
 */
export const createGymnasticsExercise = (overrides = {}) => ({
  name: 'Pull-ups',
  demoUrl: 'https://youtube.com/watch?v=pullups',
  reps: 8,
  scales: [{ description: 'RX', relative_intensity: 1 }],
  ...overrides,
});

/**
 * Creates an exercise with monostructural properties (calories)
 */
export const createCardioExerciseCalories = (overrides = {}) => ({
  name: 'Row',
  demoUrl: 'https://youtube.com/watch?v=row',
  metric: 'cal',
  value: 20,
  scales: [{ description: 'RX', relative_intensity: 1 }],
  ...overrides,
});

/**
 * Creates an exercise with monostructural properties (distance)
 */
export const createCardioExerciseDistance = (overrides = {}) => ({
  name: 'Run',
  demoUrl: 'https://youtube.com/watch?v=run',
  metric: 'meters',
  value: 400,
  scales: [{ description: 'RX', relative_intensity: 1 }],
  ...overrides,
});