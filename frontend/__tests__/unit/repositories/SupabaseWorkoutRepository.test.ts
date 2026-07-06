import { SupabaseWorkoutRepository } from '../../../src/repositories/implementations/SupabaseWorkoutRepository';
import { supabase } from '../../../src/services/supabase';

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('SupabaseWorkoutRepository', () => {
  let repository: SupabaseWorkoutRepository;
  let mockFrom: jest.Mock;

  const mockWorkout = {
    id: 'workout-1',
    user_id: 'user-123',
    wod_id: 'wod-1',
    wod_type: 'AMRAP',
    exercises: [{ name: 'Push-ups', demoUrl: '', reps: 10 }],
    time_cap: 15,
    rounds: 5,
    created_at: '2024-01-01T00:00:00Z',
    completed_at: '2024-01-01T00:15:00Z',
    completed_time: 900,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new SupabaseWorkoutRepository();
    mockFrom = jest.fn();
    (mockSupabase.from as jest.Mock) = mockFrom;
  });

  describe('getHistory', () => {
    it('should return workout history', async () => {
      const mockRange = jest.fn().mockResolvedValue({ data: [mockWorkout], error: null });
      const mockOrder = jest.fn().mockReturnValue({ range: mockRange });
      const mockEq = jest.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getHistory('user-123', 20, 0);

      expect(mockFrom).toHaveBeenCalledWith('workout_history');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('user_id', 'user-123');
      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
      expect(mockRange).toHaveBeenCalledWith(0, 19);
      expect(result).toEqual([mockWorkout]);
    });

    it('should return empty array when no data', async () => {
      const mockRange = jest.fn().mockResolvedValue({ data: null, error: null });
      const mockOrder = jest.fn().mockReturnValue({ range: mockRange });
      const mockEq = jest.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getHistory('user-123');

      expect(result).toEqual([]);
    });

    it('should apply custom limit and offset', async () => {
      const mockRange = jest.fn().mockResolvedValue({ data: [], error: null });
      const mockOrder = jest.fn().mockReturnValue({ range: mockRange });
      const mockEq = jest.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      await repository.getHistory('user-123', 10, 5);

      expect(mockRange).toHaveBeenCalledWith(5, 14);
    });

    it('should throw error on database failure', async () => {
      const mockRange = jest.fn().mockResolvedValue({ data: null, error: { message: 'Query failed' } });
      const mockOrder = jest.fn().mockReturnValue({ range: mockRange });
      const mockEq = jest.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      await expect(repository.getHistory('user-123'))
        .rejects.toThrow('Failed to get workout history: Query failed');
    });
  });

  describe('saveWorkout', () => {
    it('should save a workout', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: mockWorkout, error: null });
      const mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = jest.fn().mockReturnValue({ select: mockSelect });
      mockFrom.mockReturnValue({ insert: mockInsert });

      const result = await repository.saveWorkout({
        userId: 'user-123',
        wod: {
          id: 'wod-1',
          wodType: 'AMRAP',
          exercises: [{ name: 'Push-ups', demoUrl: '', reps: 10 }],
          timeCap: 15,
          rounds: 5,
        },
        completedAt: '2024-01-01T00:15:00Z',
        completedTime: 900,
      });

      expect(mockFrom).toHaveBeenCalledWith('workout_history');
      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        user_id: 'user-123',
        wod_id: 'wod-1',
        wod_type: 'AMRAP',
      }));
      expect(result).toEqual(mockWorkout);
    });

    it('should use current date when completedAt not provided', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: mockWorkout, error: null });
      const mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = jest.fn().mockReturnValue({ select: mockSelect });
      mockFrom.mockReturnValue({ insert: mockInsert });

      await repository.saveWorkout({
        userId: 'user-123',
        wod: { id: 'wod-1', wodType: 'AMRAP', exercises: [] },
      });

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        completed_at: expect.any(String),
      }));
    });

    it('should throw error on save failure', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: null, error: { message: 'Insert failed' } });
      const mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = jest.fn().mockReturnValue({ select: mockSelect });
      mockFrom.mockReturnValue({ insert: mockInsert });

      await expect(repository.saveWorkout({
        userId: 'user-123',
        wod: { id: 'wod-1', wodType: 'AMRAP', exercises: [] },
      })).rejects.toThrow('Failed to save workout: Insert failed');
    });
  });

  describe('getWorkout', () => {
    it('should return workout when found', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: mockWorkout, error: null });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getWorkout('workout-1');

      expect(mockFrom).toHaveBeenCalledWith('workout_history');
      expect(mockEq).toHaveBeenCalledWith('id', 'workout-1');
      expect(result).toEqual(mockWorkout);
    });

    it('should return null when not found (PGRST116)', async () => {
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' }
      });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getWorkout('workout-1');

      expect(result).toBeNull();
    });

    it('should throw error for other errors', async () => {
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'OTHER', message: 'Failed' }
      });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      await expect(repository.getWorkout('workout-1'))
        .rejects.toThrow('Failed to get workout: Failed');
    });
  });

  describe('updateWorkout', () => {
    it('should update workout', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: mockWorkout, error: null });
      const mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
      const mockEq = jest.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ update: mockUpdate });

      const result = await repository.updateWorkout('workout-1', { completed_time: 850 });

      expect(mockUpdate).toHaveBeenCalledWith({ completed_time: 850 });
      expect(mockEq).toHaveBeenCalledWith('id', 'workout-1');
      expect(result).toEqual(mockWorkout);
    });

    it('should throw error on update failure', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: null, error: { message: 'Update failed' } });
      const mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
      const mockEq = jest.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ update: mockUpdate });

      await expect(repository.updateWorkout('workout-1', {}))
        .rejects.toThrow('Failed to update workout: Update failed');
    });
  });

  describe('deleteWorkout', () => {
    it('should delete workout', async () => {
      const mockEq = jest.fn().mockResolvedValue({ error: null });
      const mockDelete = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ delete: mockDelete });

      await repository.deleteWorkout('workout-1');

      expect(mockFrom).toHaveBeenCalledWith('workout_history');
      expect(mockEq).toHaveBeenCalledWith('id', 'workout-1');
    });

    it('should throw error on delete failure', async () => {
      const mockEq = jest.fn().mockResolvedValue({ error: { message: 'Delete failed' } });
      const mockDelete = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ delete: mockDelete });

      await expect(repository.deleteWorkout('workout-1'))
        .rejects.toThrow('Failed to delete workout: Delete failed');
    });
  });

  describe('getWorkoutStats', () => {
    it('should return workout statistics', async () => {
      // First call for total
      const mockSelect1 = jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          data: [{ id: '1' }, { id: '2' }],
          error: null
        })
      });

      // Second call for stats
      const mockNot = jest.fn().mockResolvedValue({
        data: [
          { completed_time: 600, wod_type: 'AMRAP' },
          { completed_time: 800, wod_type: 'AMRAP' },
          { completed_time: 700, wod_type: 'EMOM' },
        ],
        error: null
      });
      const mockEq2 = jest.fn().mockReturnValue({ not: mockNot });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });

      let callCount = 0;
      mockFrom.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return { select: mockSelect1 };
        }
        return { select: mockSelect2 };
      });

      const result = await repository.getWorkoutStats('user-123');

      expect(result.totalWorkouts).toBe(2);
      expect(result.averageTime).toBe(700); // (600 + 800 + 700) / 3
      expect(result.favoriteType).toBe('AMRAP'); // Most common
    });

    it('should return default values when no workouts', async () => {
      const mockSelect1 = jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ data: [], error: null })
      });

      const mockNot = jest.fn().mockResolvedValue({ data: [], error: null });
      const mockEq2 = jest.fn().mockReturnValue({ not: mockNot });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });

      let callCount = 0;
      mockFrom.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return { select: mockSelect1 };
        }
        return { select: mockSelect2 };
      });

      const result = await repository.getWorkoutStats('user-123');

      expect(result.totalWorkouts).toBe(0);
      expect(result.averageTime).toBe(0);
      expect(result.favoriteType).toBe('AMRAP');
    });

    it('should throw error on database failure', async () => {
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ data: null, error: { message: 'Query failed' } })
        })
      });

      await expect(repository.getWorkoutStats('user-123'))
        .rejects.toThrow('Failed to get workout stats: Query failed');
    });
  });
});
