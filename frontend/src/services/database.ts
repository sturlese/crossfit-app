import { supabase } from './supabase';
import { UserSettings } from '../types';
import { Wod, SavedWod } from '../types/wod';
import { createLogger } from './logging';

const log = createLogger('Database');

// Settings
export const getUserSettings = async (userId: string): Promise<UserSettings | null> => {
  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No settings found, return the default values
        log.debug('No saved settings, using default values');
        return {
          unitsWeight: 'kg',
          unitsDistance: 'km',
          sex: 'M',
          language: 'en',
          excludedEquipment: [],
          sensitiveZones: [],
        };
      }
      log.error('Error getting user settings:', error);
      return null;
    }

    // Convert the database column names to the code format
    return {
      unitsWeight: data.units_weight,
      unitsDistance: data.units_distance,
      sex: data.sex || 'M',
      language: data.language || 'en',
      excludedEquipment: data.excluded_equipment || [],
      sensitiveZones: data.sensitive_zones || [],
    };
  } catch (e) {
    log.error('Unexpected error getting settings:', e);
    return null;
  }
};

export const saveUserSettings = async (userId: string, settings: UserSettings): Promise<boolean> => {
  try {
    // Make sure sex is 'M' or 'F'
    const validSex = settings.sex === 'F' ? 'F' : 'M';

    const { error } = await supabase
      .from('user_settings')
      .upsert({
          user_id: userId,
          units_weight: settings.unitsWeight,
          units_distance: settings.unitsDistance,
          sex: validSex,
          language: settings.language || 'en',
      }, { onConflict: 'user_id' });

    if (error) {
      log.error('Error saving user settings:', error);
      return false;
    }

    return true;
  } catch (e) {
    log.error('Unexpected error saving settings:', e);
    return false;
  }
};

// Workout History
export const getWorkoutHistory = async (
  userId: string,
  options?: { limit?: number }
): Promise<SavedWod[]> => {
  try {
    let query = supabase
      .from('workout_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Apply limit only if specified
    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error) {
      log.error('Error getting workout history:', error);
      return [];
    }

    // Map database columns to unified Wod interface
    // source: null/undefined = legacy (treated as 'generated')
    const mapped: SavedWod[] = (data || []).map((w) => ({
      id: w.id,
      wodType: w.wod_type,
      exercises: typeof w.exercises === 'string' ? JSON.parse(w.exercises) : w.exercises,
      timeCap: w.time_cap,
      rounds: w.rounds,
      createdAt: w.created_at,
      completedAt: w.completed_at,
      completedTime: w.completed_time,
      comment: w.comment,
      source: w.source || null, // Backward compatible: null = generated
      customWorkoutId: w.custom_workout_id || undefined,
    }));

    return mapped;

  } catch (networkError) {
    log.error('Network error getting workout history:', networkError);
    return [];
  }
};

export const saveWorkout = async (userId: string, workout: Wod, comment?: string): Promise<boolean> => {
  // Only save if the WOD is completed
  if (!workout.completedAt) {
    log.error('Cannot save an incomplete WOD');
    return false;
  }

  const insertData = {
    user_id: userId,
    wod_id: workout.id,
    wod_type: workout.wodType,
    exercises: workout.exercises,
    time_cap: workout.timeCap,
    rounds: workout.rounds,
    warmup: workout.warmup || null,
    created_at: workout.createdAt,
    completed_at: workout.completedAt,
    completed_time: workout.completedTime,
    comment: comment || null,
    // New fields - backward compatible (nullable)
    source: workout.source || 'generated', // Default to 'generated' for new workouts
    custom_workout_id: workout.customWorkoutId || null,
  };

  const { error, data } = await supabase
    .from('workout_history')
    .insert(insertData)
    .select();

  if (error) {
    log.error('Error saving workout:', error);
    return false;
  }

  log.info('Workout saved successfully');
  return true;
}; 