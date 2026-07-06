import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { AuthSlice, createAuthSlice } from './slices/authSlice';
import { SettingsSlice, createSettingsSlice } from './slices/settingsSlice';
import { WorkoutSlice, createWorkoutSlice } from './slices/workoutSlice';
import { ExerciseSlice, createExerciseSlice } from './slices/exerciseSlice';
import { CustomWorkoutSlice, createCustomWorkoutSlice } from './slices/customWorkoutSlice';
import { persist } from './middleware/persistenceMiddleware';
import { sync } from './middleware/syncMiddleware';
import { createLogger } from '../services/logging';

const log = createLogger('Store');

export type AppStore = AuthSlice & SettingsSlice & WorkoutSlice & ExerciseSlice & CustomWorkoutSlice;

export const useAppStore = create<AppStore>()(
  persist(
    sync(
      (...a) => ({
        ...createAuthSlice(...a),
        ...createSettingsSlice(...a),
        ...createWorkoutSlice(...a),
        ...createExerciseSlice(...a),
        ...createCustomWorkoutSlice(...a),
      }),
      {
        syncActions: ['setSettings', 'updateSettings', 'addToHistory'],
        onSync: (state, actionName) => {
          // This will be used for syncing with backend services
          log.debug(`Syncing action: ${String(actionName)}`);
        },
      }
    ),
    {
      name: 'chalk-store',
      partialize: (state) => ({
        // Only persist certain parts of the state
        settings: state.settings,
        workoutHistory: state.workoutHistory,
        exerciseCatalog: state.exerciseCatalog,
        lastFetchTime: state.lastFetchTime,
        // Custom workouts - persist draft for recovery
        customWorkouts: state.customWorkouts,
        draft: state.draft,
        isDraftDirty: state.isDraftDirty,
        editingWorkoutId: state.editingWorkoutId,
      }),
      version: 1,
    }
  )
);

// Selector hooks for better performance (using useShallow to prevent infinite loops)
export const useAuth = () => useAppStore(useShallow((state) => ({
  user: state.user,
  isLoading: state.isLoading,
  isAuthenticated: state.isAuthenticated,
  error: state.error,
  canAccess: state.canAccess,
  setUser: state.setUser,
  setLoading: state.setLoading,
  setError: state.setError,
  setAuthenticated: state.setAuthenticated,
  resetAuth: state.resetAuth,
})));

export const useSettings = () => useAppStore(useShallow((state) => ({
  settings: state.settings,
  isLoading: state.isLoading,
  error: state.error,
  isDirty: state.isDirty,
  setSettings: state.setSettings,
  updateSettings: state.updateSettings,
  setLoading: state.setLoading,
  setError: state.setError,
  setDirty: state.setDirty,
  resetSettings: state.resetSettings,
})));

export const useWorkout = () => useAppStore(useShallow((state) => ({
  currentWod: state.currentWod,
  isGenerating: state.isGenerating,
  isOptimizing: state.isOptimizing,
  generationError: state.generationError,
  isWorkoutActive: state.isWorkoutActive,
  workoutStartTime: state.workoutStartTime,
  workoutElapsedTime: state.workoutElapsedTime,
  isWorkoutPaused: state.isWorkoutPaused,
  workoutHistory: state.workoutHistory,
  historyLoading: state.historyLoading,
  historyError: state.historyError,
  setCurrentWod: state.setCurrentWod,
  setGenerating: state.setGenerating,
  setOptimizing: state.setOptimizing,
  setGenerationError: state.setGenerationError,
  startWorkout: state.startWorkout,
  pauseWorkout: state.pauseWorkout,
  resumeWorkout: state.resumeWorkout,
  finishWorkout: state.finishWorkout,
  updateElapsedTime: state.updateElapsedTime,
  setWorkoutHistory: state.setWorkoutHistory,
  addToHistory: state.addToHistory,
  setHistoryLoading: state.setHistoryLoading,
  setHistoryError: state.setHistoryError,
  resetWorkout: state.resetWorkout,
  resetHistory: state.resetHistory,
})));

export const useExercises = () => useAppStore(useShallow((state) => ({
  exerciseCatalog: state.exerciseCatalog,
  catalogLoading: state.catalogLoading,
  catalogError: state.catalogError,
  lastFetchTime: state.lastFetchTime,
  activeFilters: state.activeFilters,
  availableEquipment: state.availableEquipment,
  availableTags: state.availableTags,
  setExerciseCatalog: state.setExerciseCatalog,
  setCatalogLoading: state.setCatalogLoading,
  setCatalogError: state.setCatalogError,
  setLastFetchTime: state.setLastFetchTime,
  setActiveFilters: state.setActiveFilters,
  updateFilters: state.updateFilters,
  clearFilters: state.clearFilters,
  setAvailableEquipment: state.setAvailableEquipment,
  setAvailableTags: state.setAvailableTags,
  getFilteredExercises: state.getFilteredExercises,
  isStale: state.isStale,
  resetExercises: state.resetExercises,
})));

export const useCustomWorkouts = () => useAppStore(useShallow((state) => ({
  // Saved workouts
  customWorkouts: state.customWorkouts,
  customWorkoutsLoading: state.customWorkoutsLoading,
  customWorkoutsError: state.customWorkoutsError,
  setCustomWorkouts: state.setCustomWorkouts,
  addCustomWorkout: state.addCustomWorkout,
  updateCustomWorkoutInList: state.updateCustomWorkoutInList,
  removeCustomWorkout: state.removeCustomWorkout,
  setCustomWorkoutsLoading: state.setCustomWorkoutsLoading,
  setCustomWorkoutsError: state.setCustomWorkoutsError,

  // Draft
  draft: state.draft,
  isDraftDirty: state.isDraftDirty,
  editingWorkoutId: state.editingWorkoutId,
  setDraft: state.setDraft,
  updateDraft: state.updateDraft,
  setDraftWodType: state.setDraftWodType,
  setDraftTimeCap: state.setDraftTimeCap,
  setDraftRounds: state.setDraftRounds,
  setDraftName: state.setDraftName,
  addExerciseToDraft: state.addExerciseToDraft,
  updateExerciseInDraft: state.updateExerciseInDraft,
  removeExerciseFromDraft: state.removeExerciseFromDraft,
  reorderExercisesInDraft: state.reorderExercisesInDraft,
  clearDraft: state.clearDraft,
  setEditingWorkoutId: state.setEditingWorkoutId,
  loadWorkoutIntoDraft: state.loadWorkoutIntoDraft,

  // Utilities
  getDraftExerciseCount: state.getDraftExerciseCount,
  isDraftValid: state.isDraftValid,

  // Reset
  resetCustomWorkouts: state.resetCustomWorkouts,
})));