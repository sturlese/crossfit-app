/**
 * useWorkoutStreak Hook
 *
 * Calculates workout streak data - consecutive days of training.
 */

import { useMemo } from 'react';
import { SavedWod } from '../types/wod';
import { StreakData } from '../types/calendar';

/**
 * Get date string key for streak calculation (YYYY-MM-DD)
 */
const getDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Normalize a date to midnight in local timezone
 */
const normalizeDate = (date: Date): Date => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};

/**
 * Get yesterday's date
 */
const getYesterday = (date: Date): Date => {
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  return normalizeDate(yesterday);
};

/**
 * Calculate streak from a set of workout dates
 */
const calculateStreak = (
  workoutDates: Set<string>,
  today: Date
): { currentStreak: number; streakStartDate: Date | null } => {
  if (workoutDates.size === 0) {
    return { currentStreak: 0, streakStartDate: null };
  }

  const todayKey = getDateKey(today);
  const yesterdayKey = getDateKey(getYesterday(today));

  // Streak must start from today or yesterday
  let currentDate: Date;
  if (workoutDates.has(todayKey)) {
    currentDate = normalizeDate(today);
  } else if (workoutDates.has(yesterdayKey)) {
    currentDate = getYesterday(today);
  } else {
    // No recent workout, streak is broken
    return { currentStreak: 0, streakStartDate: null };
  }

  // Count consecutive days backwards
  let streak = 0;
  let streakStartDate = currentDate;

  while (workoutDates.has(getDateKey(currentDate))) {
    streak++;
    streakStartDate = new Date(currentDate);
    currentDate = getYesterday(currentDate);
  }

  return { currentStreak: streak, streakStartDate };
};

/**
 * Calculate best streak ever from workout dates
 */
const calculateBestStreak = (sortedDates: Date[]): number => {
  if (sortedDates.length === 0) return 0;

  let bestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = sortedDates[i - 1];
    const currDate = sortedDates[i];

    // Check if dates are consecutive (difference of 1 day)
    const diffTime = currDate.getTime() - prevDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
    // If diffDays === 0, same day, don't change streak
  }

  return bestStreak;
};

/**
 * Hook to calculate workout streak data
 */
export const useWorkoutStreak = (workouts: SavedWod[]): StreakData => {
  const today = useMemo(() => normalizeDate(new Date()), []);

  const streakData = useMemo(() => {
    if (workouts.length === 0) {
      return {
        currentStreak: 0,
        bestStreak: 0,
        lastWorkoutDate: null,
        streakStartDate: null,
      };
    }

    // Get unique workout dates
    const workoutDateSet = new Set<string>();
    const workoutDates: Date[] = [];
    let lastWorkoutDate: Date | null = null;

    workouts.forEach((workout) => {
      const dateStr = workout.completedAt || workout.createdAt;
      if (!dateStr) return;

      const date = normalizeDate(new Date(dateStr));
      const dateKey = getDateKey(date);

      if (!workoutDateSet.has(dateKey)) {
        workoutDateSet.add(dateKey);
        workoutDates.push(date);
      }

      if (!lastWorkoutDate || date > lastWorkoutDate) {
        lastWorkoutDate = date;
      }
    });

    // Sort dates for best streak calculation
    const sortedDates = [...workoutDates].sort((a, b) => a.getTime() - b.getTime());

    // Calculate current streak
    const { currentStreak, streakStartDate } = calculateStreak(workoutDateSet, today);

    // Calculate best streak
    const bestStreak = Math.max(calculateBestStreak(sortedDates), currentStreak);

    return {
      currentStreak,
      bestStreak,
      lastWorkoutDate,
      streakStartDate,
    };
  }, [workouts, today]);

  return streakData;
};

export default useWorkoutStreak;
