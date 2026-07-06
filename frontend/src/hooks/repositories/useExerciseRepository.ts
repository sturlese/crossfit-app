import { useState, useCallback } from 'react';
import { ExerciseCatalogEntry, ExerciseFilters } from '../../repositories';
import { SupabaseExerciseRepository } from '../../repositories/implementations/SupabaseExerciseRepository';

export const useExerciseRepository = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use direct instantiation instead of DI container
  const exerciseRepository = new SupabaseExerciseRepository();

  const getExerciseCatalog = useCallback(async (filters?: ExerciseFilters): Promise<ExerciseCatalogEntry[]> => {
    try {
      setIsLoading(true);
      setError(null);
      const catalog = await exerciseRepository.getExerciseCatalog(filters);
      return catalog;
    } catch (err: any) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [exerciseRepository]);

  const getExerciseById = useCallback(async (id: number): Promise<ExerciseCatalogEntry | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const exercise = await exerciseRepository.getExerciseById(id);
      return exercise;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [exerciseRepository]);

  const getExercisesByTag = useCallback(async (tag: string): Promise<ExerciseCatalogEntry[]> => {
    try {
      setIsLoading(true);
      setError(null);
      const exercises = await exerciseRepository.getExercisesByTag(tag);
      return exercises;
    } catch (err: any) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [exerciseRepository]);

  const getAvailableEquipment = useCallback(async (): Promise<string[]> => {
    try {
      setIsLoading(true);
      setError(null);
      const equipment = await exerciseRepository.getAvailableEquipment();
      return equipment;
    } catch (err: any) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [exerciseRepository]);

  const getAvailableTags = useCallback(async (): Promise<string[]> => {
    try {
      setIsLoading(true);
      setError(null);
      const tags = await exerciseRepository.getAvailableTags();
      return tags;
    } catch (err: any) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [exerciseRepository]);

  return {
    isLoading,
    error,
    getExerciseCatalog,
    getExerciseById,
    getExercisesByTag,
    getAvailableEquipment,
    getAvailableTags,
  };
};