import { renderHook } from '@testing-library/react-native';
import { useCalendarData } from '../../../src/hooks/useCalendarData';
import { SavedWod } from '../../../src/types/wod';

/**
 * Creates a mock workout for testing
 */
const createMockWorkout = (
  id: string,
  createdAt: string,
  exercises: Array<{ name: string; tag?: 'weightlifting' | 'gymnastics' | 'monostructural' }>
): SavedWod => ({
  id,
  wodType: 'AMRAP',
  exercises: exercises.map((e) => ({
    name: e.name,
    demoUrl: 'https://example.com/demo',
    tag: e.tag,
  })),
  createdAt,
  completedAt: createdAt,
});

describe('useCalendarData', () => {
  describe('with empty workouts', () => {
    it('should return null for first and last workout dates', () => {
      const { result } = renderHook(() => useCalendarData([]));

      expect(result.current.firstWorkoutDate).toBeNull();
      expect(result.current.lastWorkoutDate).toBeNull();
    });

    it('should return empty workoutsByDate map', () => {
      const { result } = renderHook(() => useCalendarData([]));

      expect(result.current.workoutsByDate.size).toBe(0);
    });

    it('should generate month data with no workouts', () => {
      const { result } = renderHook(() => useCalendarData([]));

      const monthData = result.current.getMonthData(2024, 0); // January 2024

      expect(monthData.year).toBe(2024);
      expect(monthData.month).toBe(0);
      expect(monthData.workoutCount).toBe(0);
      expect(monthData.days.length).toBe(42); // 6 rows x 7 days
    });

    it('should return false for hasWorkoutsInMonth', () => {
      const { result } = renderHook(() => useCalendarData([]));

      expect(result.current.hasWorkoutsInMonth(2024, 0)).toBe(false);
    });
  });

  describe('with workouts', () => {
    const mockWorkouts: SavedWod[] = [
      createMockWorkout('1', '2024-01-15T10:00:00Z', [
        { name: 'Deadlift', tag: 'weightlifting' },
        { name: 'Pull-ups', tag: 'gymnastics' },
      ]),
      createMockWorkout('2', '2024-01-15T14:00:00Z', [
        { name: 'Squats', tag: 'weightlifting' },
      ]),
      createMockWorkout('3', '2024-01-20T10:00:00Z', [
        { name: 'Running', tag: 'monostructural' },
        { name: 'Rowing', tag: 'monostructural' },
      ]),
    ];

    it('should calculate first and last workout dates', () => {
      const { result } = renderHook(() => useCalendarData(mockWorkouts));

      expect(result.current.firstWorkoutDate).toEqual(new Date(2024, 0, 15, 0, 0, 0, 0));
      expect(result.current.lastWorkoutDate).toEqual(new Date(2024, 0, 20, 0, 0, 0, 0));
    });

    it('should group workouts by date', () => {
      const { result } = renderHook(() => useCalendarData(mockWorkouts));

      const jan15Workouts = result.current.workoutsByDate.get('2024-01-15');
      const jan20Workouts = result.current.workoutsByDate.get('2024-01-20');

      expect(jan15Workouts).toHaveLength(2);
      expect(jan20Workouts).toHaveLength(1);
    });

    it('should return true for hasWorkoutsInMonth when month has workouts', () => {
      const { result } = renderHook(() => useCalendarData(mockWorkouts));

      expect(result.current.hasWorkoutsInMonth(2024, 0)).toBe(true); // January
      expect(result.current.hasWorkoutsInMonth(2024, 1)).toBe(false); // February
    });

    it('should generate month data with workout counts', () => {
      const { result } = renderHook(() => useCalendarData(mockWorkouts));

      const monthData = result.current.getMonthData(2024, 0);

      expect(monthData.workoutCount).toBe(3);
    });

    it('should mark days with workouts', () => {
      const { result } = renderHook(() => useCalendarData(mockWorkouts));

      const monthData = result.current.getMonthData(2024, 0);

      // Find January 15th (should have 2 workouts)
      const jan15 = monthData.days.find(
        (d) => d.isCurrentMonth && d.dayOfMonth === 15
      );

      expect(jan15).toBeDefined();
      expect(jan15?.workouts).toHaveLength(2);
    });
  });

  describe('dominant category calculation', () => {
    it('should calculate dominant category as weightlifting', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', '2024-01-15T10:00:00Z', [
          { name: 'Deadlift', tag: 'weightlifting' },
          { name: 'Squats', tag: 'weightlifting' },
          { name: 'Pull-ups', tag: 'gymnastics' },
        ]),
      ];

      const { result } = renderHook(() => useCalendarData(workouts));
      const monthData = result.current.getMonthData(2024, 0);

      const jan15 = monthData.days.find(
        (d) => d.isCurrentMonth && d.dayOfMonth === 15
      );

      expect(jan15?.dominantCategory).toBe('weightlifting');
    });

    it('should calculate dominant category as monostructural', () => {
      const workouts: SavedWod[] = [
        createMockWorkout('1', '2024-01-15T10:00:00Z', [
          { name: 'Running', tag: 'monostructural' },
          { name: 'Rowing', tag: 'monostructural' },
          { name: 'Pull-ups', tag: 'gymnastics' },
        ]),
      ];

      const { result } = renderHook(() => useCalendarData(workouts));
      const monthData = result.current.getMonthData(2024, 0);

      const jan15 = monthData.days.find(
        (d) => d.isCurrentMonth && d.dayOfMonth === 15
      );

      expect(jan15?.dominantCategory).toBe('monostructural');
    });

    it('should return null for days without workouts', () => {
      const { result } = renderHook(() => useCalendarData([]));
      const monthData = result.current.getMonthData(2024, 0);

      const anyDay = monthData.days[10];

      expect(anyDay.dominantCategory).toBeNull();
    });
  });

  describe('calendar grid generation', () => {
    it('should generate 42 days (6 rows)', () => {
      const { result } = renderHook(() => useCalendarData([]));
      const monthData = result.current.getMonthData(2024, 0);

      expect(monthData.days).toHaveLength(42);
    });

    it('should include padding days from previous month', () => {
      const { result } = renderHook(() => useCalendarData([]));
      // January 2024 starts on Monday, so no padding needed at start
      const janData = result.current.getMonthData(2024, 0);

      // Check first day is January 1st (Monday)
      const firstDay = janData.days[0];
      expect(firstDay.dayOfMonth).toBe(1);
      expect(firstDay.isCurrentMonth).toBe(true);
    });

    it('should include padding days from next month', () => {
      const { result } = renderHook(() => useCalendarData([]));
      const monthData = result.current.getMonthData(2024, 0); // January has 31 days

      // January 2024 has 31 days, starts on Monday
      // So we need 31 days + 11 padding at end = 42
      const lastCurrentMonthDay = monthData.days.findIndex(
        (d, i) => i > 0 && !d.isCurrentMonth
      );

      // Days after current month should be marked as not current
      expect(monthData.days[lastCurrentMonthDay].isCurrentMonth).toBe(false);
    });

    it('should mark today correctly', () => {
      const { result } = renderHook(() => useCalendarData([]));
      const today = new Date();
      const monthData = result.current.getMonthData(today.getFullYear(), today.getMonth());

      const todayDay = monthData.days.find((d) => d.isToday);

      expect(todayDay).toBeDefined();
      expect(todayDay?.dayOfMonth).toBe(today.getDate());
    });
  });

  describe('memoization', () => {
    it('should return same getMonthData function on re-render with same workouts', () => {
      const workouts: SavedWod[] = [];
      const { result, rerender } = renderHook(() => useCalendarData(workouts));

      const firstGetMonthData = result.current.getMonthData;
      rerender({});
      const secondGetMonthData = result.current.getMonthData;

      expect(firstGetMonthData).toBe(secondGetMonthData);
    });

    it('should update when workouts change', () => {
      const initialWorkouts: SavedWod[] = [];
      const { result, rerender } = renderHook(
        ({ workouts }) => useCalendarData(workouts),
        { initialProps: { workouts: initialWorkouts } }
      );

      expect(result.current.workoutsByDate.size).toBe(0);

      const newWorkouts: SavedWod[] = [
        createMockWorkout('1', '2024-01-15T10:00:00Z', [{ name: 'Deadlift', tag: 'weightlifting' }]),
      ];
      rerender({ workouts: newWorkouts });

      expect(result.current.workoutsByDate.size).toBe(1);
    });
  });
});
