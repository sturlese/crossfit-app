import { useState, useCallback, useRef } from 'react';
import { supabase } from '../services/supabase';
import { EQUIPMENT_LIST } from '../constants/equipment';
import { createLogger } from '../services/logging';

const log = createLogger('ExerciseData');

const DEFAULT_MATERIALS = [...EQUIPMENT_LIST].sort();

interface ExerciseDataState {
  materials: string[];
  allExercises: any[];
  loading: boolean;
  error: string | null;
}

export const useExerciseData = (userSex: string) => {
  const [state, setState] = useState<ExerciseDataState>({
    materials: DEFAULT_MATERIALS,
    allExercises: [],
    loading: false,
    error: null,
  });

  // Ref to track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);

  const fetchExercises = useCallback(async () => {
    if (!isMountedRef.current) return;
    
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // Use Promise.all to fetch exercises and materials in parallel to reduce loading time
      const [exercisesResult, materialsResult] = await Promise.all([
        supabase
          .from('exercise_catalog_view')
          .select('*')
          .or(`sex.is.null,sex.eq.${userSex}`)
          .order('name'),
        supabase.from('exercises').select('equipment')
      ]);

      const newState: Partial<ExerciseDataState> = { error: null };

      if (!exercisesResult.error && exercisesResult.data) {
        newState.allExercises = exercisesResult.data;
      } else {
        const errorMsg = `Failed to fetch exercises: ${exercisesResult.error?.message || 'Unknown error'}`;
        log.error(errorMsg);
        newState.error = errorMsg;
      }

      if (!materialsResult.error && materialsResult.data && materialsResult.data.length > 0) {
        const uniqueMaterials = Array.from(new Set(materialsResult.data.map((e: any) => e.equipment)))
          .filter(Boolean)
          .sort();
        if (uniqueMaterials.length > 0) {
          newState.materials = uniqueMaterials;
          log.debug('Materials loaded from DB:', uniqueMaterials.length);
        } else {
          log.debug('No materials found in DB, using defaults');
          newState.materials = DEFAULT_MATERIALS;
        }
      } else {
        log.debug('Materials fetch failed, using defaults');
        newState.materials = DEFAULT_MATERIALS;
      }

      if (isMountedRef.current) {
        setState(prev => ({ ...prev, ...newState, loading: false }));
      }
    } catch (error) {
      const errorMsg = `Network error fetching exercises: ${error instanceof Error ? error.message : 'Unknown error'}`;
      log.error(errorMsg);

      if (isMountedRef.current) {
        setState(prev => ({ 
          ...prev, 
          materials: DEFAULT_MATERIALS, 
          loading: false,
          error: errorMsg
        }));
      }
    }
  }, [userSex]);

  // Cleanup function to prevent memory leaks
  const cleanup = useCallback(() => {
    isMountedRef.current = false;
  }, []);

  return {
    ...state,
    fetchExercises,
    cleanup,
  };
};