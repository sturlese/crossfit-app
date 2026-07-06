/**
 * CustomWorkoutService
 *
 * Service for managing user-created custom workouts.
 * Handles CRUD operations for custom workouts and their exercises.
 */

import { supabase } from './supabase';
import {
  CustomWorkout,
  CustomWorkoutExercise,
  CustomWorkoutRow,
  CustomWorkoutExerciseRow,
  CreateCustomWorkoutInput,
  UpdateCustomWorkoutInput,
  mapRowToCustomWorkout,
  mapRowToCustomWorkoutExercise,
  generateWorkoutName,
  mapCustomWorkoutToWod,
} from '../types/customWorkout';
import { createLogger } from './logging';

const log = createLogger('CustomWorkout');

// Re-export for convenience
export { mapCustomWorkoutToWod };

/**
 * Get all custom workouts for a user, ordered by last used
 */
export const getCustomWorkouts = async (userId: string): Promise<CustomWorkout[]> => {
  try {
    const { data, error } = await supabase
      .from('custom_workouts')
      .select(`
        *,
        custom_workout_exercises (*)
      `)
      .eq('user_id', userId)
      .order('last_used_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) {
      log.error('Error getting custom workouts:', error);
      return [];
    }

    return (data || []).map((row: any) => {
      const exercises = row.custom_workout_exercises || [];
      const workout = mapRowToCustomWorkout(row, exercises.length);
      workout.exercises = exercises
        .sort((a: any, b: any) => a.order_index - b.order_index)
        .map(mapRowToCustomWorkoutExercise);
      return workout;
    });
  } catch (e) {
    log.error('Unexpected error getting custom workouts:', e);
    return [];
  }
};

/**
 * Get a single custom workout by ID with its exercises
 */
export const getCustomWorkoutById = async (
  workoutId: string,
  userId: string
): Promise<CustomWorkout | null> => {
  try {
    const { data: workoutData, error: workoutError } = await supabase
      .from('custom_workouts')
      .select('*')
      .eq('id', workoutId)
      .eq('user_id', userId)
      .single();

    if (workoutError) {
      log.error('Error getting custom workout:', workoutError);
      return null;
    }

    const { data: exercisesData, error: exercisesError } = await supabase
      .from('custom_workout_exercises')
      .select('*')
      .eq('workout_id', workoutId)
      .order('order_index', { ascending: true });

    if (exercisesError) {
      log.error('Error getting custom workout exercises:', exercisesError);
      return null;
    }

    const exercises = exercisesData || [];
    const workout = mapRowToCustomWorkout(workoutData, exercises.length);
    workout.exercises = exercises.map(mapRowToCustomWorkoutExercise);

    return workout;
  } catch (e) {
    log.error('Unexpected error getting custom workout:', e);
    return null;
  }
};

/**
 * Create a new custom workout with exercises
 */
export const createCustomWorkout = async (
  userId: string,
  input: CreateCustomWorkoutInput
): Promise<CustomWorkout | null> => {
  try {
    const workoutName = input.name || generateWorkoutName(
      input.wodType,
      input.timeCap ?? null,
      input.rounds ?? null,
      input.exercises.length
    );

    const { data: workoutData, error: workoutError } = await supabase
      .from('custom_workouts')
      .insert({
        user_id: userId,
        name: workoutName,
        wod_type: input.wodType,
        time_cap: input.timeCap ?? null,
        rounds: input.rounds ?? null,
      })
      .select()
      .single();

    if (workoutError) {
      log.error('Error creating custom workout:', workoutError);
      return null;
    }

    const workoutId = workoutData.id;

    log.debug('Exercises to insert:', input.exercises.length, input.exercises);
    if (input.exercises.length > 0) {
      const exercisesToInsert = input.exercises.map((ex, index) => ({
        workout_id: workoutId,
        exercise_name: ex.exerciseName,
        exercise_tag: ex.exerciseTag,
        order_index: ex.orderIndex ?? index,
        reps: ex.reps ?? null,
        weight: ex.weight ?? null,
        unit: ex.unit ?? null,
        value: ex.value ?? null,
        metric: ex.metric ?? null,
        demo_url: ex.demoUrl ?? null,
      }));

      const { error: exercisesError } = await supabase
        .from('custom_workout_exercises')
        .insert(exercisesToInsert);

      if (exercisesError) {
        log.error('Error creating custom workout exercises:', exercisesError);
        // Rollback: delete the workout
        await supabase.from('custom_workouts').delete().eq('id', workoutId);
        return null;
      }
    }

    return getCustomWorkoutById(workoutId, userId);
  } catch (e) {
    log.error('Unexpected error creating custom workout:', e);
    return null;
  }
};

/**
 * Update an existing custom workout
 */
export const updateCustomWorkout = async (
  userId: string,
  input: UpdateCustomWorkoutInput
): Promise<CustomWorkout | null> => {
  try {
    const workoutId = input.id;

    // Build update object only with provided fields
    const updateData: Record<string, unknown> = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.wodType !== undefined) updateData.wod_type = input.wodType;
    if (input.timeCap !== undefined) updateData.time_cap = input.timeCap;
    if (input.rounds !== undefined) updateData.rounds = input.rounds;

    if (Object.keys(updateData).length > 0) {
      const { error: workoutError } = await supabase
        .from('custom_workouts')
        .update(updateData)
        .eq('id', workoutId)
        .eq('user_id', userId);

      if (workoutError) {
        log.error('Error updating custom workout:', workoutError);
        return null;
      }
    }

    if (input.exercises !== undefined) {
      const { error: deleteError } = await supabase
        .from('custom_workout_exercises')
        .delete()
        .eq('workout_id', workoutId);

      if (deleteError) {
        log.error('Error deleting old exercises:', deleteError);
        return null;
      }

      if (input.exercises.length > 0) {
        const exercisesToInsert = input.exercises.map((ex, index) => ({
          workout_id: workoutId,
          exercise_name: ex.exerciseName,
          exercise_tag: ex.exerciseTag,
          order_index: ex.orderIndex ?? index,
          reps: ex.reps ?? null,
          weight: ex.weight ?? null,
          unit: ex.unit ?? null,
          value: ex.value ?? null,
          metric: ex.metric ?? null,
          demo_url: ex.demoUrl ?? null,
        }));

        const { error: insertError } = await supabase
          .from('custom_workout_exercises')
          .insert(exercisesToInsert);

        if (insertError) {
          log.error('Error inserting updated exercises:', insertError);
          return null;
        }
      }
    }

    return getCustomWorkoutById(workoutId, userId);
  } catch (e) {
    log.error('Unexpected error updating custom workout:', e);
    return null;
  }
};

/**
 * Delete a custom workout (exercises are deleted via CASCADE)
 */
export const deleteCustomWorkout = async (
  workoutId: string,
  userId: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('custom_workouts')
      .delete()
      .eq('id', workoutId)
      .eq('user_id', userId);

    if (error) {
      log.error('Error deleting custom workout:', error);
      return false;
    }

    return true;
  } catch (e) {
    log.error('Unexpected error deleting custom workout:', e);
    return false;
  }
};

/**
 * Duplicate an existing custom workout
 */
export const duplicateCustomWorkout = async (
  workoutId: string,
  userId: string
): Promise<CustomWorkout | null> => {
  try {
    const original = await getCustomWorkoutById(workoutId, userId);
    if (!original) {
      log.error('Original workout not found');
      return null;
    }

    // Create new workout with same data but different name
    const duplicateName = original.name
      ? `${original.name} (copy)`
      : generateWorkoutName(
          original.wodType,
          original.timeCap,
          original.rounds,
          original.exercises?.length || 0
        ) + ' (copy)';

    return createCustomWorkout(userId, {
      name: duplicateName,
      wodType: original.wodType,
      timeCap: original.timeCap,
      rounds: original.rounds,
      exercises: (original.exercises || []).map((ex, index) => ({
        exerciseName: ex.exerciseName,
        exerciseTag: ex.exerciseTag,
        orderIndex: index,
        reps: ex.reps,
        weight: ex.weight,
        unit: ex.unit,
        value: ex.value,
        metric: ex.metric,
        demoUrl: ex.demoUrl,
      })),
    });
  } catch (e) {
    log.error('Unexpected error duplicating custom workout:', e);
    return null;
  }
};

/**
 * Update last_used_at timestamp when starting a workout
 */
export const markWorkoutAsUsed = async (
  workoutId: string,
  userId: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('custom_workouts')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', workoutId)
      .eq('user_id', userId);

    if (error) {
      log.error('Error marking workout as used:', error);
      return false;
    }

    return true;
  } catch (e) {
    log.error('Unexpected error marking workout as used:', e);
    return false;
  }
};

/**
 * Get count of custom workouts for a user
 */
export const getCustomWorkoutsCount = async (userId: string): Promise<number> => {
  try {
    const { count, error } = await supabase
      .from('custom_workouts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) {
      log.error('Error getting custom workouts count:', error);
      return 0;
    }

    return count || 0;
  } catch (e) {
    log.error('Unexpected error getting custom workouts count:', e);
    return 0;
  }
};
