/**
 * Calendar Types for Workout History
 *
 * Types for the calendar-based workout history view.
 */

import { SavedWod, ExerciseTag } from './wod';

/**
 * View mode for history screen
 */
export type HistoryViewMode = 'calendar' | 'list';

/**
 * Data for a single calendar day
 */
export interface CalendarDayData {
  /** The date for this day */
  date: Date;
  /** Day of month (1-31) */
  dayOfMonth: number;
  /** Whether this day is in the currently displayed month */
  isCurrentMonth: boolean;
  /** Whether this day is today */
  isToday: boolean;
  /** Workouts completed on this day */
  workouts: SavedWod[];
  /** Dominant exercise category (most common in workouts) */
  dominantCategory: ExerciseTag | null;
}

/**
 * Data for a calendar month
 */
export interface CalendarMonthData {
  /** Year (e.g., 2024) */
  year: number;
  /** Month (0-11, JS standard) */
  month: number;
  /** All days in the grid (including padding days from prev/next months) */
  days: CalendarDayData[];
  /** Total workouts in this month */
  workoutCount: number;
}

/**
 * Workout streak information
 */
export interface StreakData {
  /** Current consecutive workout days */
  currentStreak: number;
  /** Best streak ever achieved */
  bestStreak: number;
  /** Date of most recent workout */
  lastWorkoutDate: Date | null;
  /** Start date of current streak */
  streakStartDate: Date | null;
}

/**
 * Props for CalendarDay component
 */
export interface CalendarDayProps {
  /** Day data */
  data: CalendarDayData;
  /** Whether this day is currently selected */
  isSelected: boolean;
  /** Callback when day is pressed */
  onPress: (data: CalendarDayData) => void;
  /** Size of the day cell */
  size: number;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Props for MonthNavigator component
 */
export interface MonthNavigatorProps {
  /** Currently displayed month */
  currentMonth: Date;
  /** Callback when month changes */
  onMonthChange: (date: Date) => void;
  /** Optional: check if month has workouts */
  hasWorkoutsInMonth?: (date: Date) => boolean;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Props for ViewToggle component
 */
export interface ViewToggleProps {
  /** Current view mode */
  view: HistoryViewMode;
  /** Callback when view changes */
  onViewChange: (view: HistoryViewMode) => void;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Props for StreakCounter component
 */
export interface StreakCounterProps {
  /** Current streak count */
  currentStreak: number;
  /** Best streak count */
  bestStreak: number;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Props for WorkoutDaySheet component
 */
export interface WorkoutDaySheetProps {
  /** Whether the sheet is visible */
  isVisible: boolean;
  /** The selected date */
  date: Date | null;
  /** Workouts on the selected date */
  workouts: SavedWod[];
  /** Callback when sheet is closed */
  onClose: () => void;
  /** Optional callback when a workout is pressed */
  onWorkoutPress?: (workout: SavedWod) => void;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Props for WorkoutCalendar component
 */
export interface WorkoutCalendarProps {
  /** All workouts to display */
  workouts: SavedWod[];
  /** Callback when a day is pressed */
  onDayPress: (date: Date, workouts: SavedWod[]) => void;
  /** Initial month to display */
  initialMonth?: Date;
  /** Test ID for testing */
  testID?: string;
}
