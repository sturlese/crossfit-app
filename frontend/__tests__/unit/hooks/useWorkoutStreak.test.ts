import { renderHook } from '@testing-library/react-native';
import { useWorkoutStreak } from '../../../src/hooks/useWorkoutStreak';
import { SavedWod } from '../../../src/types/wod';

/**
 * Creates a mock workout for testing
 */
const createMockWorkout = (id: string, dateStr: string): SavedWod => ({
  id,
  wodType: 'AMRAP',
  exercises: [{ name: 'Test Exercise', demoUrl: 'https://example.com' }],
  createdAt: dateStr,
  completedAt: dateStr,
});

/**
 * Format date as ISO string for a specific day offset from today
 */
const getDateOffset = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(10, 0, 0, 0);
  return date.toISOString();
};

describe('useWorkoutStreak', () => {
  describe('with no workouts', () => {
    it('should return zero streak data', () => {
      const { result } = renderHook(() => useWorkoutStreak([]));

      expect(result.current.currentStreak).toBe(0);
      expect(result.current.bestStreak).toBe(0);
      expect(result.current.lastWorkoutDate).toBeNull();
      expect(result.current.streakStartDate).toBeNull();
    });
  });

  describe('current streak calculation', () => {
    it('should count streak starting from today', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)), // Today
        createMockWorkout('2', getDateOffset(1)), // Yesterday
        createMockWorkout('3', getDateOffset(2)), // 2 days ago
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(3);
    });

    it('should count streak starting from yesterday', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(1)), // Yesterday
        createMockWorkout('2', getDateOffset(2)), // 2 days ago
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(2);
    });

    it('should return zero if no workout today or yesterday', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(3)), // 3 days ago
        createMockWorkout('2', getDateOffset(4)), // 4 days ago
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(0);
    });

    it('should handle gap in streak', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)), // Today
        // Gap - no workout yesterday
        createMockWorkout('2', getDateOffset(2)), // 2 days ago
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(1); // Only today counts
    });

    it('should handle multiple workouts on same day', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)), // Today morning
        createMockWorkout('2', getDateOffset(0)), // Today afternoon (same day)
        createMockWorkout('3', getDateOffset(1)), // Yesterday
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(2); // Today + Yesterday
    });
  });

  describe('best streak calculation', () => {
    it('should track best streak separately from current', () => {
      // Create a past streak that was longer than current
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)), // Today (current streak = 1)
        // Gap
        createMockWorkout('2', getDateOffset(10)), // Past streak
        createMockWorkout('3', getDateOffset(11)),
        createMockWorkout('4', getDateOffset(12)),
        createMockWorkout('5', getDateOffset(13)),
        createMockWorkout('6', getDateOffset(14)), // 5-day past streak
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(1);
      expect(result.current.bestStreak).toBe(5);
    });

    it('should use current streak as best if its the longest', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)),
        createMockWorkout('2', getDateOffset(1)),
        createMockWorkout('3', getDateOffset(2)),
        createMockWorkout('4', getDateOffset(3)),
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(4);
      expect(result.current.bestStreak).toBe(4);
    });

    it('should calculate best streak from non-consecutive workouts', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(20)),
        createMockWorkout('2', getDateOffset(21)),
        createMockWorkout('3', getDateOffset(22)), // 3-day streak
        // Gap
        createMockWorkout('4', getDateOffset(30)),
        createMockWorkout('5', getDateOffset(31)), // 2-day streak
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.bestStreak).toBe(3);
    });
  });

  describe('last workout date', () => {
    it('should return the most recent workout date', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(5)),
        createMockWorkout('2', getDateOffset(0)), // Most recent
        createMockWorkout('3', getDateOffset(10)),
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      expect(result.current.lastWorkoutDate).toEqual(today);
    });
  });

  describe('streak start date', () => {
    it('should return the start date of current streak', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(0)),
        createMockWorkout('2', getDateOffset(1)),
        createMockWorkout('3', getDateOffset(2)), // Start of streak
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      const expectedStart = new Date();
      expectedStart.setDate(expectedStart.getDate() - 2);
      expectedStart.setHours(0, 0, 0, 0);

      expect(result.current.streakStartDate).toEqual(expectedStart);
    });

    it('should return null if streak is broken', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', getDateOffset(5)), // Too old
      ];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.streakStartDate).toBeNull();
    });
  });

  describe('edge cases', () => {
    it('should handle single workout today', () => {
      const workouts: SavedWod[] = [createMockWorkout('1', getDateOffset(0))];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(1);
      expect(result.current.bestStreak).toBe(1);
    });

    it('should handle single workout yesterday', () => {
      const workouts: SavedWod[] = [createMockWorkout('1', getDateOffset(1))];

      const { result } = renderHook(() => useWorkoutStreak(workouts));

      expect(result.current.currentStreak).toBe(1);
      expect(result.current.bestStreak).toBe(1);
    });

    it('should handle workouts missing completedAt', () => {
      const workout: SavedWod = {
        id: '1',
        wodType: 'AMRAP',
        exercises: [],
        createdAt: getDateOffset(0),
        // No completedAt
      };

      const { result } = renderHook(() => useWorkoutStreak([workout]));

      expect(result.current.currentStreak).toBe(1);
    });
  });

  describe('memoization', () => {
    it('should return same data on re-render with same workouts', () => {
      const workouts: SavedWod[] = [createMockWorkout('1', getDateOffset(0))];
      const { result, rerender } = renderHook(() => useWorkoutStreak(workouts));

      const firstResult = result.current;
      rerender({});
      const secondResult = result.current;

      expect(firstResult).toBe(secondResult);
    });
  });
});
