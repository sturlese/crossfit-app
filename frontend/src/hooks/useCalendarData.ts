/**
 * useCalendarData Hook
 *
 * Transforms flat workout array into calendar-friendly data structure.
 * Handles month generation, day data, and dominant category calculation.
 */

import { useMemo } from 'react';
import { SavedWod, ExerciseTag } from '../types/wod';
import { CalendarDayData, CalendarMonthData } from '../types/calendar';

/**
 * Normalize a date to midnight in local timezone
 */
const normalizeDate = (date: Date): Date => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};

/**
 * Get date string key for workout lookup (YYYY-MM-DD)
 */
const getDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Determine the dominant exercise category in a workout
 */
const getDominantCategory = (workouts: SavedWod[]): ExerciseTag | null => {
  if (workouts.length === 0) return null;

  const categoryCount: Record<string, number> = {
    weightlifting: 0,
    gymnastics: 0,
    monostructural: 0,
  };

  workouts.forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      if (exercise.tag && categoryCount[exercise.tag] !== undefined) {
        categoryCount[exercise.tag]++;
      }
    });
  });

  let maxCategory: ExerciseTag | null = null;
  let maxCount = 0;

  (Object.entries(categoryCount) as [ExerciseTag, number][]).forEach(([category, count]) => {
    if (count > maxCount) {
      maxCount = count;
      maxCategory = category;
    }
  });

  return maxCategory;
};

/**
 * Get the first day of a month
 */
const getFirstDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month, 1);
};

/**
 * Get the last day of a month
 */
const getLastDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month + 1, 0);
};

/**
 * Generate calendar grid days for a month (including padding from prev/next months)
 * Week starts on Monday (ISO standard)
 */
const generateMonthDays = (
  year: number,
  month: number,
  workoutsByDate: Map<string, SavedWod[]>,
  today: Date
): CalendarDayData[] => {
  const days: CalendarDayData[] = [];
  const firstDay = getFirstDayOfMonth(year, month);
  const lastDay = getLastDayOfMonth(year, month);
  const todayKey = getDateKey(today);

  // Get the day of week for the first day (0 = Sunday, 1 = Monday, etc.)
  // Convert to Monday-based (0 = Monday, 6 = Sunday)
  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek < 0) startDayOfWeek = 6; // Sunday becomes 6

  // Add padding days from previous month
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const lastDayPrevMonth = getLastDayOfMonth(prevYear, prevMonth);

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const date = new Date(prevYear, prevMonth, lastDayPrevMonth.getDate() - i);
    const dateKey = getDateKey(date);
    const workouts = workoutsByDate.get(dateKey) || [];

    days.push({
      date: normalizeDate(date),
      dayOfMonth: date.getDate(),
      isCurrentMonth: false,
      isToday: dateKey === todayKey,
      workouts,
      dominantCategory: getDominantCategory(workouts),
    });
  }

  // Add days of current month
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month, day);
    const dateKey = getDateKey(date);
    const workouts = workoutsByDate.get(dateKey) || [];

    days.push({
      date: normalizeDate(date),
      dayOfMonth: day,
      isCurrentMonth: true,
      isToday: dateKey === todayKey,
      workouts,
      dominantCategory: getDominantCategory(workouts),
    });
  }

  // Add padding days from next month to complete the grid (6 rows max = 42 days)
  const remainingDays = 42 - days.length;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(nextYear, nextMonth, day);
    const dateKey = getDateKey(date);
    const workouts = workoutsByDate.get(dateKey) || [];

    days.push({
      date: normalizeDate(date),
      dayOfMonth: day,
      isCurrentMonth: false,
      isToday: dateKey === todayKey,
      workouts,
      dominantCategory: getDominantCategory(workouts),
    });
  }

  return days;
};

/**
 * Return type for useCalendarData hook
 */
export interface CalendarData {
  /** Get data for a specific month */
  getMonthData: (year: number, month: number) => CalendarMonthData;
  /** Map of date keys to workouts for quick lookup */
  workoutsByDate: Map<string, SavedWod[]>;
  /** Date of first workout */
  firstWorkoutDate: Date | null;
  /** Date of most recent workout */
  lastWorkoutDate: Date | null;
  /** Check if a month has any workouts */
  hasWorkoutsInMonth: (year: number, month: number) => boolean;
}

/**
 * Hook to transform workout data into calendar-friendly format
 */
export const useCalendarData = (workouts: SavedWod[]): CalendarData => {
  const today = useMemo(() => normalizeDate(new Date()), []);

  // Create a map of date -> workouts for quick lookup
  const workoutsByDate = useMemo(() => {
    const map = new Map<string, SavedWod[]>();

    workouts.forEach((workout) => {
      const dateStr = workout.completedAt || workout.createdAt;
      if (!dateStr) return;

      const date = new Date(dateStr);
      const dateKey = getDateKey(date);

      const existing = map.get(dateKey) || [];
      map.set(dateKey, [...existing, workout]);
    });

    return map;
  }, [workouts]);

  // Calculate first and last workout dates
  const { firstWorkoutDate, lastWorkoutDate } = useMemo(() => {
    if (workouts.length === 0) {
      return { firstWorkoutDate: null, lastWorkoutDate: null };
    }

    let first: Date | null = null;
    let last: Date | null = null;

    workouts.forEach((workout) => {
      const dateStr = workout.completedAt || workout.createdAt;
      if (!dateStr) return;

      const date = new Date(dateStr);

      if (!first || date < first) first = date;
      if (!last || date > last) last = date;
    });

    return {
      firstWorkoutDate: first ? normalizeDate(first) : null,
      lastWorkoutDate: last ? normalizeDate(last) : null,
    };
  }, [workouts]);

  // Generate month data function
  const getMonthData = useMemo(() => {
    return (year: number, month: number): CalendarMonthData => {
      const days = generateMonthDays(year, month, workoutsByDate, today);

      // Count workouts in current month only
      const workoutCount = days
        .filter((day) => day.isCurrentMonth)
        .reduce((sum, day) => sum + day.workouts.length, 0);

      return {
        year,
        month,
        days,
        workoutCount,
      };
    };
  }, [workoutsByDate, today]);

  // Check if a month has workouts
  const hasWorkoutsInMonth = useMemo(() => {
    return (year: number, month: number): boolean => {
      // Check all days in the month
      const firstDay = getFirstDayOfMonth(year, month);
      const lastDay = getLastDayOfMonth(year, month);

      for (let day = firstDay.getDate(); day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);
        if (workoutsByDate.has(dateKey) && workoutsByDate.get(dateKey)!.length > 0) {
          return true;
        }
      }
      return false;
    };
  }, [workoutsByDate]);

  return {
    getMonthData,
    workoutsByDate,
    firstWorkoutDate,
    lastWorkoutDate,
    hasWorkoutsInMonth,
  };
};

export default useCalendarData;
