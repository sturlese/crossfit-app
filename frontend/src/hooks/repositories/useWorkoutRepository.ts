import { useState, useCallback } from 'react';
import { WorkoutHistoryEntry, SaveWorkoutParams } from '../../repositories';
import { SupabaseWorkoutRepository } from '../../repositories/implementations/SupabaseWorkoutRepository';

export const useWorkoutRepository = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use direct instantiation instead of DI container
  const workoutRepository = new SupabaseWorkoutRepository();

  const getHistory = useCallback(async (userId: string, limit?: number, offset?: number): Promise<WorkoutHistoryEntry[]> => {
    try {
      setIsLoading(true);
      setError(null);
      const history = await workoutRepository.getHistory(userId, limit, offset);
      return history;
    } catch (err: any) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  const saveWorkout = useCallback(async (params: SaveWorkoutParams): Promise<WorkoutHistoryEntry | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const savedWorkout = await workoutRepository.saveWorkout(params);
      return savedWorkout;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  const getWorkout = useCallback(async (workoutId: string): Promise<WorkoutHistoryEntry | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const workout = await workoutRepository.getWorkout(workoutId);
      return workout;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  const updateWorkout = useCallback(async (workoutId: string, updates: Partial<WorkoutHistoryEntry>): Promise<WorkoutHistoryEntry | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedWorkout = await workoutRepository.updateWorkout(workoutId, updates);
      return updatedWorkout;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  const deleteWorkout = useCallback(async (workoutId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      await workoutRepository.deleteWorkout(workoutId);
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  const getWorkoutStats = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const stats = await workoutRepository.getWorkoutStats(userId);
      return stats;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [workoutRepository]);

  return {
    isLoading,
    error,
    getHistory,
    saveWorkout,
    getWorkout,
    updateWorkout,
    deleteWorkout,
    getWorkoutStats,
  };
};