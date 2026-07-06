import { Wod, WodExercise, WodType, WorkoutSource } from '../../types/wod';

/**
 * Workout history entry - represents a saved workout in the database
 *
 * Uses snake_case field names to match database columns.
 * The exercises field is now properly typed instead of any[].
 */
export interface WorkoutHistoryEntry {
  id: string;
  user_id: string;
  wod_id: string;
  wod_type: WodType;
  exercises: WodExercise[];
  time_cap?: number;
  rounds?: number;
  created_at: string;
  completed_at?: string;
  completed_time?: number; // in seconds
  comment?: string;
  source?: WorkoutSource;
  custom_workout_id?: string | null;
}

export interface SaveWorkoutParams {
  userId: string;
  wod: Wod;
  completedTime?: number;
  completedAt?: string;
  comment?: string;
}

export interface IWorkoutRepository {
  getHistory(userId: string, limit?: number, offset?: number): Promise<WorkoutHistoryEntry[]>;
  saveWorkout(params: SaveWorkoutParams): Promise<WorkoutHistoryEntry>;
  getWorkout(workoutId: string): Promise<WorkoutHistoryEntry | null>;
  updateWorkout(workoutId: string, updates: Partial<WorkoutHistoryEntry>): Promise<WorkoutHistoryEntry>;
  deleteWorkout(workoutId: string): Promise<void>;
  getWorkoutStats(userId: string): Promise<{
    totalWorkouts: number;
    averageTime: number;
    favoriteType: string;
  }>;
}
