import { IWorkoutRepository, WorkoutHistoryEntry, SaveWorkoutParams } from '../interfaces/IWorkoutRepository';
import { supabase } from '../../services/supabase';
import { createLogger } from '../../services/logging';

const log = createLogger('WorkoutRepository');

export class SupabaseWorkoutRepository implements IWorkoutRepository {
  async getHistory(userId: string, limit = 20, offset = 0): Promise<WorkoutHistoryEntry[]> {
    try {
      const { data, error } = await supabase
        .from('workout_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        throw new Error(`Failed to get workout history: ${error.message}`);
      }

      return data || [];
    } catch (error: any) {
      log.error('Error getting workout history:', error);
      throw error;
    }
  }

  async saveWorkout(params: SaveWorkoutParams): Promise<WorkoutHistoryEntry> {
    try {
      const workoutData = {
        user_id: params.userId,
        wod_id: params.wod.id || '',
        wod_type: params.wod.wodType,
        exercises: params.wod.exercises,
        time_cap: params.wod.timeCap,
        rounds: params.wod.rounds,
        completed_at: params.completedAt || new Date().toISOString(),
        completed_time: params.completedTime,
      };

      const { data, error } = await supabase
        .from('workout_history')
        .insert(workoutData)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save workout: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error saving workout:', error);
      throw error;
    }
  }

  async getWorkout(workoutId: string): Promise<WorkoutHistoryEntry | null> {
    try {
      const { data, error } = await supabase
        .from('workout_history')
        .select('*')
        .eq('id', workoutId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw new Error(`Failed to get workout: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error getting workout:', error);
      throw error;
    }
  }

  async updateWorkout(workoutId: string, updates: Partial<WorkoutHistoryEntry>): Promise<WorkoutHistoryEntry> {
    try {
      const { data, error } = await supabase
        .from('workout_history')
        .update(updates)
        .eq('id', workoutId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update workout: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error updating workout:', error);
      throw error;
    }
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('workout_history')
        .delete()
        .eq('id', workoutId);

      if (error) {
        throw new Error(`Failed to delete workout: ${error.message}`);
      }
    } catch (error: any) {
      log.error('Error deleting workout:', error);
      throw error;
    }
  }

  async getWorkoutStats(userId: string): Promise<{
    totalWorkouts: number;
    averageTime: number;
    favoriteType: string;
  }> {
    try {
      const { data: totalData, error: totalError } = await supabase
        .from('workout_history')
        .select('id', { count: 'exact' })
        .eq('user_id', userId);

      if (totalError) {
        throw new Error(`Failed to get workout stats: ${totalError.message}`);
      }

      const totalWorkouts = totalData?.length || 0;

      const { data: statsData, error: statsError } = await supabase
        .from('workout_history')
        .select('completed_time, wod_type')
        .eq('user_id', userId)
        .not('completed_time', 'is', null);

      if (statsError) {
        throw new Error(`Failed to get workout stats: ${statsError.message}`);
      }

      const completedWorkouts = statsData || [];
      const averageTime = completedWorkouts.length > 0
        ? completedWorkouts.reduce((sum, w) => sum + (w.completed_time || 0), 0) / completedWorkouts.length
        : 0;

      const typeCounts = completedWorkouts.reduce((acc, w) => {
        acc[w.wod_type] = (acc[w.wod_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const favoriteType = Object.entries(typeCounts)
        .sort(([, a], [, b]) => b - a)[0]?.[0] || 'AMRAP';

      return {
        totalWorkouts,
        averageTime,
        favoriteType,
      };
    } catch (error: any) {
      log.error('Error getting workout stats:', error);
      throw error;
    }
  }
}