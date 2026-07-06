/**
 * useCustomWorkoutDraft hook
 *
 * Manages draft persistence for custom workout creation.
 * Auto-saves draft to AsyncStorage and provides recovery functionality.
 */

import { useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCustomWorkouts } from '../store/store';
import { CustomWorkoutDraft, EMPTY_DRAFT } from '../types/customWorkout';
import { createLogger } from '../services/logging';

const log = createLogger('CustomWorkoutDraft');

const DRAFT_STORAGE_KEY = 'chalk-custom-workout-draft';
const AUTO_SAVE_DELAY = 1000; // 1 second debounce

export interface UseCustomWorkoutDraftResult {
  // Draft state (from store)
  draft: CustomWorkoutDraft;
  isDraftDirty: boolean;
  editingWorkoutId: string | null;

  // Persistence actions
  saveDraft: () => Promise<void>;
  loadDraft: () => Promise<CustomWorkoutDraft | null>;
  clearSavedDraft: () => Promise<void>;
  hasSavedDraft: () => Promise<boolean>;

  // Recovery
  recoverDraft: () => Promise<boolean>;
  discardRecovery: () => Promise<void>;
}

export const useCustomWorkoutDraft = (): UseCustomWorkoutDraftResult => {
  const {
    draft,
    isDraftDirty,
    editingWorkoutId,
    setDraft,
    clearDraft,
  } = useCustomWorkouts();

  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveDraft = useCallback(async (): Promise<void> => {
    try {
      const draftToSave: CustomWorkoutDraft = {
        ...draft,
        lastModified: new Date().toISOString(),
      };
      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftToSave));
    } catch (error) {
      log.error('Error saving custom workout draft:', error);
    }
  }, [draft]);

  const loadDraft = useCallback(async (): Promise<CustomWorkoutDraft | null> => {
    try {
      const savedDraft = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        return JSON.parse(savedDraft) as CustomWorkoutDraft;
      }
      return null;
    } catch (error) {
      log.error('Error loading custom workout draft:', error);
      return null;
    }
  }, []);

  const clearSavedDraft = useCallback(async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (error) {
      log.error('Error clearing custom workout draft:', error);
    }
  }, []);

  const hasSavedDraft = useCallback(async (): Promise<boolean> => {
    try {
      const savedDraft = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!savedDraft) return false;

      const parsed = JSON.parse(savedDraft) as CustomWorkoutDraft;
      // Consider it a valid draft if it has a wodType or exercises
      return parsed.wodType !== null || parsed.exercises.length > 0;
    } catch (error) {
      log.error('Error checking for saved draft:', error);
      return false;
    }
  }, []);

  const recoverDraft = useCallback(async (): Promise<boolean> => {
    try {
      const savedDraft = await loadDraft();
      if (savedDraft && (savedDraft.wodType !== null || savedDraft.exercises.length > 0)) {
        setDraft(savedDraft);
        return true;
      }
      return false;
    } catch (error) {
      log.error('Error recovering draft:', error);
      return false;
    }
  }, [loadDraft, setDraft]);

  const discardRecovery = useCallback(async (): Promise<void> => {
    clearDraft();
    await clearSavedDraft();
  }, [clearDraft, clearSavedDraft]);

  // Auto-save when draft changes (debounced)
  useEffect(() => {
    if (isDraftDirty) {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }

      autoSaveTimeoutRef.current = setTimeout(() => {
        saveDraft();
      }, AUTO_SAVE_DELAY);
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [draft, isDraftDirty, saveDraft]);

  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  return {
    // Draft state
    draft,
    isDraftDirty,
    editingWorkoutId,

    // Persistence actions
    saveDraft,
    loadDraft,
    clearSavedDraft,
    hasSavedDraft,

    // Recovery
    recoverDraft,
    discardRecovery,
  };
};

/**
 * Utility to check draft age (for showing "resume" prompt)
 */
export const getDraftAge = (draft: CustomWorkoutDraft): number => {
  if (!draft.lastModified) return Infinity;
  const lastModified = new Date(draft.lastModified).getTime();
  const now = Date.now();
  return now - lastModified;
};

/**
 * Check if draft is recent enough to prompt for recovery (24 hours)
 */
export const isDraftRecoverable = (draft: CustomWorkoutDraft): boolean => {
  const MAX_AGE = 24 * 60 * 60 * 1000; // 24 hours
  const age = getDraftAge(draft);
  return age < MAX_AGE && (draft.wodType !== null || draft.exercises.length > 0);
};
