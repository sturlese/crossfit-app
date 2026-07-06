/**
 * Tests for CustomWorkoutService
 */

import {
  getCustomWorkouts,
  getCustomWorkoutById,
  createCustomWorkout,
  updateCustomWorkout,
  deleteCustomWorkout,
  duplicateCustomWorkout,
  markWorkoutAsUsed,
  getCustomWorkoutsCount,
} from '../../../src/services/CustomWorkoutService';
import { supabase } from '../../../src/services/supabase';
import { CreateCustomWorkoutInput } from '../../../src/types/customWorkout';

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('CustomWorkoutService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCustomWorkouts', () => {
    it('should return empty array when no workouts exist', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkouts('user-123');

      expect(result).toEqual([]);
      expect(mockFrom).toHaveBeenCalledWith('custom_workouts');
    });

    it('should return mapped workouts on success', async () => {
      const mockData = [
        {
          id: 'wod-1',
          user_id: 'user-123',
          name: 'Test Workout',
          wod_type: 'AMRAP',
          time_cap: 15,
          rounds: null,
          created_at: '2026-01-06T10:00:00Z',
          updated_at: '2026-01-06T10:00:00Z',
          last_used_at: null,
        },
      ];

      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({ data: mockData, error: null }),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkouts('user-123');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('wod-1');
      expect(result[0].wodType).toBe('AMRAP');
      expect(result[0].timeCap).toBe(15);
    });

    it('should return empty array on error', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({ data: null, error: { message: 'Error' } }),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkouts('user-123');

      expect(result).toEqual([]);
    });

    it('should handle unexpected errors', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              order: jest.fn().mockRejectedValue(new Error('Network error')),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkouts('user-123');

      expect(result).toEqual([]);
    });
  });

  describe('getCustomWorkoutById', () => {
    it('should return workout with exercises on success', async () => {
      const mockWorkout = {
        id: 'wod-1',
        user_id: 'user-123',
        name: 'Test',
        wod_type: 'AMRAP',
        time_cap: 15,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const mockExercises = [
        {
          id: 'ex-1',
          workout_id: 'wod-1',
          exercise_name: 'Squats',
          exercise_tag: 'weightlifting',
          order_index: 0,
          reps: 10,
          weight: 60,
          unit: 'kg',
          value: null,
          metric: null,
          demo_url: null,
        },
      ];

      let callCount = 0;
      const mockFrom = jest.fn().mockImplementation((table) => {
        callCount++;
        if (table === 'custom_workouts') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({ data: mockWorkout, error: null }),
                }),
              }),
            }),
          };
        } else {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                order: jest.fn().mockResolvedValue({ data: mockExercises, error: null }),
              }),
            }),
          };
        }
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkoutById('wod-1', 'user-123');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('wod-1');
      expect(result?.exercises).toHaveLength(1);
      expect(result?.exercises?.[0].exerciseName).toBe('Squats');
    });

    it('should return null on workout not found', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkoutById('wod-1', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('createCustomWorkout', () => {
    it('should create workout with exercises', async () => {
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

      const mockWorkoutData = {
        id: 'new-wod-id',
        user_id: 'user-123',
        name: 'AMRAP 15 min - 1 ex',
        wod_type: 'AMRAP',
        time_cap: 15,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const mockExerciseData = [
        {
          id: 'ex-1',
          workout_id: 'new-wod-id',
          exercise_name: 'Squats',
          exercise_tag: 'weightlifting',
          order_index: 0,
          reps: 10,
          weight: 60,
          unit: 'kg',
          value: null,
          metric: null,
          demo_url: null,
        },
      ];

      let insertCallCount = 0;
      const mockFrom = jest.fn().mockImplementation((table) => {
        if (table === 'custom_workouts') {
          return {
            insert: jest.fn().mockReturnValue({
              select: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({ data: mockWorkoutData, error: null }),
              }),
            }),
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({ data: mockWorkoutData, error: null }),
                }),
              }),
            }),
          };
        } else {
          insertCallCount++;
          return {
            insert: jest.fn().mockResolvedValue({ error: null }),
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                order: jest.fn().mockResolvedValue({ data: mockExerciseData, error: null }),
              }),
            }),
          };
        }
      });
      mockSupabase.from = mockFrom;

      const result = await createCustomWorkout('user-123', input);

      expect(result).not.toBeNull();
      expect(mockFrom).toHaveBeenCalledWith('custom_workouts');
    });

    it('should generate name if not provided', async () => {
      const input: CreateCustomWorkoutInput = {
        wodType: 'For Time',
        rounds: 5,
        exercises: [],
      };

      const mockWorkoutData = {
        id: 'new-wod-id',
        user_id: 'user-123',
        name: 'For Time 5 rounds - 0 ex',
        wod_type: 'For Time',
        time_cap: null,
        rounds: 5,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T10:00:00Z',
        last_used_at: null,
      };

      const mockFrom = jest.fn().mockImplementation((table) => ({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockWorkoutData, error: null }),
          }),
        }),
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: mockWorkoutData, error: null }),
            }),
            order: jest.fn().mockResolvedValue({ data: [], error: null }),
          }),
        }),
      }));
      mockSupabase.from = mockFrom;

      const result = await createCustomWorkout('user-123', input);

      expect(result?.name).toBe('For Time 5 rounds - 0 ex');
    });

    it('should return null on workout insert error', async () => {
      const input: CreateCustomWorkoutInput = {
        wodType: 'AMRAP',
        timeCap: 15,
        exercises: [],
      };

      const mockFrom = jest.fn().mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: { message: 'Insert failed' } }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await createCustomWorkout('user-123', input);

      expect(result).toBeNull();
    });
  });

  describe('deleteCustomWorkout', () => {
    it('should return true on successful deletion', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: null }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await deleteCustomWorkout('wod-1', 'user-123');

      expect(result).toBe(true);
      expect(mockFrom).toHaveBeenCalledWith('custom_workouts');
    });

    it('should return false on error', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: { message: 'Delete failed' } }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await deleteCustomWorkout('wod-1', 'user-123');

      expect(result).toBe(false);
    });

    it('should handle unexpected errors', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockRejectedValue(new Error('Network error')),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await deleteCustomWorkout('wod-1', 'user-123');

      expect(result).toBe(false);
    });
  });

  describe('markWorkoutAsUsed', () => {
    it('should return true on success', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: null }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await markWorkoutAsUsed('wod-1', 'user-123');

      expect(result).toBe(true);
    });

    it('should return false on error', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: { message: 'Update failed' } }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await markWorkoutAsUsed('wod-1', 'user-123');

      expect(result).toBe(false);
    });
  });

  describe('getCustomWorkoutsCount', () => {
    it('should return count on success', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ count: 5, error: null }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkoutsCount('user-123');

      expect(result).toBe(5);
    });

    it('should return 0 on error', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ count: null, error: { message: 'Error' } }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkoutsCount('user-123');

      expect(result).toBe(0);
    });

    it('should return 0 when count is null', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ count: null, error: null }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await getCustomWorkoutsCount('user-123');

      expect(result).toBe(0);
    });
  });

  describe('updateCustomWorkout', () => {
    it('should update workout name', async () => {
      const mockUpdatedData = {
        id: 'wod-1',
        user_id: 'user-123',
        name: 'Updated Name',
        wod_type: 'AMRAP',
        time_cap: 15,
        rounds: null,
        created_at: '2026-01-06T10:00:00Z',
        updated_at: '2026-01-06T11:00:00Z',
        last_used_at: null,
      };

      const mockFrom = jest.fn().mockImplementation((table) => ({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: null }),
          }),
        }),
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: mockUpdatedData, error: null }),
            }),
            order: jest.fn().mockResolvedValue({ data: [], error: null }),
          }),
        }),
      }));
      mockSupabase.from = mockFrom;

      const result = await updateCustomWorkout('user-123', {
        id: 'wod-1',
        name: 'Updated Name',
      });

      expect(result?.name).toBe('Updated Name');
    });

    it('should return null on update error', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: { message: 'Update failed' } }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await updateCustomWorkout('user-123', {
        id: 'wod-1',
        name: 'New Name',
      });

      expect(result).toBeNull();
    });
  });

  describe('duplicateCustomWorkout', () => {
    it('should return null when original workout not found', async () => {
      const mockFrom = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
            }),
          }),
        }),
      });
      mockSupabase.from = mockFrom;

      const result = await duplicateCustomWorkout('wod-1', 'user-123');

      expect(result).toBeNull();
    });
  });
});
