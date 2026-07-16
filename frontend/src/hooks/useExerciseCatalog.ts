/**
 * useExerciseCatalog hook
 *
 * Provides filtered exercise catalog for the custom workout builder.
 * Uses the existing exercise store with builder-specific filtering.
 */

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useExercises, useAppStore } from '../store/store';
import { ExerciseTag } from '../types/customWorkout';
import {
  filterExercises,
  groupExercisesByCategory,
  getExerciseCountByCategory,
  EXERCISE_CATEGORIES,
  getCategoryInfo,
  getExerciseFieldConfig,
  getExerciseDefaultValues,
} from '../services/ExerciseCatalogService';
import { ExerciseCatalogEntry } from '../repositories/interfaces/IExerciseRepository';
import { supabase } from '../services/supabase';
import { createLogger } from '../services/logging';

const log = createLogger('ExerciseCatalog');

export interface UseExerciseCatalogResult {
  // Data
  exercises: ExerciseCatalogEntry[];
  filteredExercises: ExerciseCatalogEntry[];
  groupedExercises: Record<ExerciseTag, ExerciseCatalogEntry[]>;
  categoryCounts: Record<ExerciseTag, number>;
  categories: typeof EXERCISE_CATEGORIES;

  // Filter state
  selectedCategory: ExerciseTag | null;
  searchTerm: string;

  // Filter actions
  setSelectedCategory: (category: ExerciseTag | null) => void;
  setSearchTerm: (term: string) => void;
  clearFilters: () => void;

  // Loading state
  isLoading: boolean;
  error: string | null;

  // Helpers
  getCategoryInfo: typeof getCategoryInfo;
  getExerciseFieldConfig: typeof getExerciseFieldConfig;
  getExerciseDefaultValues: (exercise: ExerciseCatalogEntry, unitsWeight: 'kg' | 'lbs') => ReturnType<typeof getExerciseDefaultValues>;
}

export const useExerciseCatalog = (): UseExerciseCatalogResult => {
  const settings = useAppStore((state) => state.settings);
  const {
    exerciseCatalog,
    catalogLoading,
    catalogError,
    setExerciseCatalog,
    setCatalogLoading,
    setCatalogError,
  } = useExercises();

  const [selectedCategory, setSelectedCategory] = useState<ExerciseTag | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const attemptedSexRef = useRef<string | null>(null);

  useEffect(() => {
    const loadExercises = async () => {
      const userSex = settings?.sex || 'male';

      if (exerciseCatalog.length > 0 || catalogLoading) return;
      // An empty or failed response leaves the catalog empty, so the loading
      // flag toggling back would re-enter this effect and retry forever. Only
      // attempt the fetch once per sex.
      if (attemptedSexRef.current === userSex) return;

      attemptedSexRef.current = userSex;
      setCatalogLoading(true);
      try {
        const { data, error } = await supabase
          .from('exercise_catalog_view')
          .select('*')
          .or(`sex.is.null,sex.eq.${userSex}`)
          .order('name');

        if (error) {
          log.error('Error loading exercise catalog:', error);
          setCatalogError(error.message);
        } else if (data) {
          setExerciseCatalog(data as ExerciseCatalogEntry[]);
        }
      } catch (e) {
        log.error('Error loading exercise catalog:', e);
        setCatalogError('Failed to load exercises');
      } finally {
        setCatalogLoading(false);
      }
    };

    loadExercises();
  }, [exerciseCatalog.length, catalogLoading, settings?.sex, setExerciseCatalog, setCatalogLoading, setCatalogError]);

  const activeExercises = useMemo(() => {
    return exerciseCatalog.filter((ex) => ex.active !== false);
  }, [exerciseCatalog]);

  const filteredExercises = useMemo(() => {
    return filterExercises(activeExercises, selectedCategory, searchTerm);
  }, [activeExercises, selectedCategory, searchTerm]);

  const groupedExercises = useMemo(() => {
    return groupExercisesByCategory(activeExercises);
  }, [activeExercises]);

  const categoryCounts = useMemo(() => {
    return getExerciseCountByCategory(activeExercises);
  }, [activeExercises]);

  const clearFilters = useCallback(() => {
    setSelectedCategory(null);
    setSearchTerm('');
  }, []);

  const getDefaultValues = useCallback((exercise: ExerciseCatalogEntry, unitsWeight: 'kg' | 'lbs') => {
    return getExerciseDefaultValues(exercise, unitsWeight);
  }, []);

  return {
    // Data
    exercises: activeExercises,
    filteredExercises,
    groupedExercises,
    categoryCounts,
    categories: EXERCISE_CATEGORIES,

    // Filter state
    selectedCategory,
    searchTerm,

    // Filter actions
    setSelectedCategory,
    setSearchTerm,
    clearFilters,

    // Loading state
    isLoading: catalogLoading,
    error: catalogError,

    // Helpers
    getCategoryInfo,
    getExerciseFieldConfig,
    getExerciseDefaultValues: getDefaultValues,
  };
};
