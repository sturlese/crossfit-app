/**
 * Tests for customWorkout types and utility functions
 */

import {
  generateWorkoutName,
  mapRowToCustomWorkout,
  mapRowToCustomWorkoutExercise,
  mapCustomWorkoutToWod,
  EMPTY_DRAFT,
  CustomWorkout,
  CustomWorkoutRow,
  CustomWorkoutExerciseRow,
  CustomWorkoutDraft,
  CreateCustomWorkoutInput,
  ExerciseTag,
  WeightUnit,
} from '../../../src/types/customWorkout';
import { WodType } from '../../../src/types/wodEditor';

describe('customWorkout types', () => {
  describe('generateWorkoutName', () => {
    it('should generate name for AMRAP workout', () => {
      const name = generateWorkoutName('AMRAP', 15, null, 4);
      expect(name).toBe('AMRAP 15 min - 4 ex');
    });

    it('should generate name for EMOM workout', () => {
      const name = generateWorkoutName('EMOM', 12, null, 3);
      expect(name).toBe('EMOM 12 min - 3 ex');
    });

    it('should generate name for For Time workout', () => {
      const name = generateWorkoutName('For Time', null, 5, 4);
      expect(name).toBe('For Time 5 rounds - 4 ex');
    });

    it('should handle zero values', () => {
      const name = generateWorkoutName('AMRAP', 0, null, 0);
      expect(name).toBe('AMRAP 0 min - 0 ex');
    });

    it('should handle null timeCap for For Time', () => {
      const name = generateWorkoutName('For Time', null, 3, 3);
      expect(name).toBe('For Time 3 rounds - 3 ex');
    });

    it('should handle null rounds for AMRAP', () => {
      const name = generateWorkoutName('AMRAP', 20, null, 5);
      expect(name).toBe('AMRAP 20 min - 5 ex');
    });
  });

  describe('mapRowToCustomWorkout', () => {
    it('should map database row to CustomWorkout type', () => {
      const row: CustomWorkoutRow = {
        id: 'uuid-123',
        user_id: 'user-456',
        name: 'My Workout',
        wod_type: 'AMRAP',
        time_cap: 15,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: '2026-01-06T12:00:00Z',
      };

      const result = mapRowToCustomWorkout(row);

      expect(result).toEqual({
        id: 'uuid-123',
        userId: 'user-456',
        name: 'My Workout',
        wodType: 'AMRAP',
        timeCap: 15,
        rounds: null,
        exerciseCount: 0,
        createdAt: '2026-01-06T10:00:00Z',
        updatedAt: '2026-01-06T10:00:00Z',
        lastUsedAt: '2026-01-06T12:00:00Z',
      });
    });

    it('should handle null values correctly', () => {
      const row: CustomWorkoutRow = {
        id: 'uuid-123',
        user_id: 'user-456',
        name: null,
        wod_type: 'For Time',
        time_cap: null,
        rounds: 5,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const result = mapRowToCustomWorkout(row);

      expect(result.name).toBeNull();
      expect(result.timeCap).toBeNull();
      expect(result.rounds).toBe(5);
      expect(result.lastUsedAt).toBeNull();
      expect(result.exerciseCount).toBe(0);
    });

    it('should accept exerciseCount parameter', () => {
      const row: CustomWorkoutRow = {
        id: 'uuid-123',
        user_id: 'user-456',
        name: 'Test',
        wod_type: 'AMRAP',
        time_cap: 15,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const result = mapRowToCustomWorkout(row, 5);

      expect(result.exerciseCount).toBe(5);
    });

    it('should map EMOM workout type', () => {
      const row: CustomWorkoutRow = {
        id: 'uuid-123',
        user_id: 'user-456',
        name: 'EMOM Test',
        wod_type: 'EMOM',
        time_cap: 12,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const result = mapRowToCustomWorkout(row);
      expect(result.wodType).toBe('EMOM');
    });
  });

  describe('mapRowToCustomWorkoutExercise', () => {
    it('should map database row to CustomWorkoutExercise type', () => {
      const row: CustomWorkoutExerciseRow = {
        id: 'ex-123',
        workout_id: 'wod-456',
        exercise_name: 'Back Squat',
        exercise_tag: 'weightlifting',
        order_index: 0,
        reps: 10,
        weight: 60,
        unit: 'kg',
        value: null,
        metric: null,
        demo_url: 'https://youtube.com/watch?v=123',
      };

      const result = mapRowToCustomWorkoutExercise(row);

      expect(result).toEqual({
        id: 'ex-123',
        workoutId: 'wod-456',
        exerciseName: 'Back Squat',
        exerciseTag: 'weightlifting',
        orderIndex: 0,
        reps: 10,
        weight: 60,
        unit: 'kg',
        value: null,
        metric: null,
        demoUrl: 'https://youtube.com/watch?v=123',
      });
    });

    it('should handle gymnastics exercise', () => {
      const row: CustomWorkoutExerciseRow = {
        id: 'ex-123',
        workout_id: 'wod-456',
        exercise_name: 'Pull-ups',
        exercise_tag: 'gymnastics',
        order_index: 1,
        reps: 15,
        weight: null,
        unit: null,
        value: null,
        metric: null,
        demo_url: null,
      };

      const result = mapRowToCustomWorkoutExercise(row);

      expect(result.exerciseTag).toBe('gymnastics');
      expect(result.weight).toBeNull();
      expect(result.unit).toBeNull();
      expect(result.demoUrl).toBeNull();
    });

    it('should handle monostructural exercise with calories', () => {
      const row: CustomWorkoutExerciseRow = {
        id: 'ex-123',
        workout_id: 'wod-456',
        exercise_name: 'Assault Bike',
        exercise_tag: 'monostructural',
        order_index: 2,
        reps: null,
        weight: null,
        unit: null,
        value: 20,
        metric: 'cal',
        demo_url: null,
      };

      const result = mapRowToCustomWorkoutExercise(row);

      expect(result.exerciseTag).toBe('monostructural');
      expect(result.reps).toBeNull();
      expect(result.value).toBe(20);
      expect(result.metric).toBe('cal');
    });

    it('should handle monostructural exercise with distance', () => {
      const row: CustomWorkoutExerciseRow = {
        id: 'ex-123',
        workout_id: 'wod-456',
        exercise_name: 'Row',
        exercise_tag: 'monostructural',
        order_index: 0,
        reps: null,
        weight: null,
        unit: null,
        value: 500,
        metric: 'meters',
        demo_url: null,
      };

      const result = mapRowToCustomWorkoutExercise(row);

      expect(result.value).toBe(500);
      expect(result.metric).toBe('meters');
    });

    it('should handle lbs unit', () => {
      const row: CustomWorkoutExerciseRow = {
        id: 'ex-123',
        workout_id: 'wod-456',
        exercise_name: 'Deadlift',
        exercise_tag: 'weightlifting',
        order_index: 0,
        reps: 5,
        weight: 135,
        unit: 'lbs',
        value: null,
        metric: null,
        demo_url: null,
      };

      const result = mapRowToCustomWorkoutExercise(row);

      expect(result.weight).toBe(135);
      expect(result.unit).toBe('lbs');
    });
  });

  describe('mapCustomWorkoutToWod', () => {
    it('should map CustomWorkout to ActiveWorkout-compatible format', () => {
      const workout: CustomWorkout = {
        id: 'wod-123',
        userId: 'user-456',
        name: 'Test Workout',
        wodType: 'AMRAP',
        timeCap: 15,
        rounds: null,
        exerciseCount: 2,
        createdAt: '2026-01-06T10:00:00Z',
        updatedAt: '2026-01-06T10:00:00Z',
        lastUsedAt: null,
        exercises: [
          {
            id: 'ex-1',
            workoutId: 'wod-123',
            exerciseName: 'Squats',
            exerciseTag: 'weightlifting',
            orderIndex: 0,
            reps: 10,
            weight: 60,
            unit: 'kg',
            value: null,
            metric: null,
            demoUrl: 'https://example.com',
          },
          {
            id: 'ex-2',
            workoutId: 'wod-123',
            exerciseName: 'Pull-ups',
            exerciseTag: 'gymnastics',
            orderIndex: 1,
            reps: 15,
            weight: null,
            unit: null,
            value: null,
            metric: null,
            demoUrl: null,
          },
        ],
      };

      const result = mapCustomWorkoutToWod(workout);

      expect(result.wodType).toBe('AMRAP');
      expect(result.timeCap).toBe(15);
      expect(result.rounds).toBeUndefined();
      expect(result.exercises).toHaveLength(2);
      expect(result.exercises[0]).toEqual({
        name: 'Squats',
        tag: 'weightlifting',
        reps: 10,
        weight: 60,
        unit: 'kg',
        value: undefined,
        metric: undefined,
        demoUrl: 'https://example.com',
      });
      expect(result.exercises[1]).toEqual({
        name: 'Pull-ups',
        tag: 'gymnastics',
        reps: 15,
        weight: undefined,
        unit: undefined,
        value: undefined,
        metric: undefined,
        demoUrl: '',  // Empty string when original is null (demoUrl is required in WodExercise)
      });
    });

    it('should handle For Time workout', () => {
      const workout: CustomWorkout = {
        id: 'wod-123',
        userId: 'user-456',
        name: 'For Time Test',
        wodType: 'For Time',
        timeCap: null,
        rounds: 5,
        exerciseCount: 0,
        createdAt: '2026-01-06T10:00:00Z',
        updatedAt: '2026-01-06T10:00:00Z',
        lastUsedAt: null,
        exercises: [],
      };

      const result = mapCustomWorkoutToWod(workout);

      expect(result.wodType).toBe('For Time');
      expect(result.timeCap).toBeUndefined();
      expect(result.rounds).toBe(5);
    });

    it('should handle workout without exercises', () => {
      const workout: CustomWorkout = {
        id: 'wod-123',
        userId: 'user-456',
        name: 'Empty',
        wodType: 'EMOM',
        timeCap: 12,
        rounds: null,
        exerciseCount: 0,
        createdAt: '2026-01-06T10:00:00Z',
        updatedAt: '2026-01-06T10:00:00Z',
        lastUsedAt: null,
      };

      const result = mapCustomWorkoutToWod(workout);

      expect(result.exercises).toEqual([]);
    });
  });

  describe('EMPTY_DRAFT', () => {
    it('should have correct initial values', () => {
      expect(EMPTY_DRAFT.wodType).toBeNull();
      expect(EMPTY_DRAFT.timeCap).toBeNull();
      expect(EMPTY_DRAFT.rounds).toBeNull();
      expect(EMPTY_DRAFT.exercises).toEqual([]);
      expect(EMPTY_DRAFT.name).toBeNull();
      expect(EMPTY_DRAFT.lastModified).toBeDefined();
    });

    it('should be a valid CustomWorkoutDraft', () => {
      const draft: CustomWorkoutDraft = EMPTY_DRAFT;
      expect(draft).toBeDefined();
    });
  });

  describe('Type definitions', () => {
    it('should accept valid ExerciseTag values', () => {
      const tags: ExerciseTag[] = ['weightlifting', 'gymnastics', 'monostructural'];
      expect(tags).toHaveLength(3);
    });

    it('should accept valid WeightUnit values', () => {
      const units: WeightUnit[] = ['kg', 'lbs'];
      expect(units).toHaveLength(2);
    });

    it('should accept valid WodType values', () => {
      const types: WodType[] = ['AMRAP', 'EMOM', 'For Time'];
      expect(types).toHaveLength(3);
    });

    it('should create valid CreateCustomWorkoutInput', () => {
      const input: CreateCustomWorkoutInput = {
        wodType: 'AMRAP',
        timeCap: 15,
        exercises: [
          {
            exerciseName: 'Squats',
            exerciseTag: 'weightlifting',
            orderIndex: 0,
            reps: 10,
            weight: 60,
            unit: 'kg',
          },
        ],
      };

      expect(input.wodType).toBe('AMRAP');
      expect(input.exercises).toHaveLength(1);
    });

    it('should allow optional fields in CreateCustomWorkoutInput', () => {
      const input: CreateCustomWorkoutInput = {
        wodType: 'For Time',
        rounds: 5,
        exercises: [],
      };

      expect(input.name).toBeUndefined();
      expect(input.timeCap).toBeUndefined();
    });
  });
});
