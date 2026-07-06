import { StateCreator } from 'zustand';
import { Wod } from '../../types/wod';
import { WorkoutHistoryEntry } from '../../repositories/interfaces/IWorkoutRepository';

export interface WorkoutSlice {
  // Current workout state
  currentWod: Wod | null;
  isGenerating: boolean;
  isOptimizing: boolean;
  generationError: string | null;

  // Workout execution state
  isWorkoutActive: boolean;
  workoutStartTime: Date | null;
  workoutElapsedTime: number; // in seconds
  isWorkoutPaused: boolean;

  // History state
  workoutHistory: WorkoutHistoryEntry[];
  historyLoading: boolean;
  historyError: string | null;

  // Actions - Generation
  setCurrentWod: (wod: Wod | null) => void;
  updateCurrentWod: (updates: Partial<Wod>) => void;
  setGenerating: (generating: boolean) => void;
  setOptimizing: (optimizing: boolean) => void;
  setGenerationError: (error: string | null) => void;
  
  // Actions - Execution
  startWorkout: () => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  finishWorkout: () => void;
  updateElapsedTime: (elapsed: number) => void;
  
  // Actions - History
  setWorkoutHistory: (history: WorkoutHistoryEntry[]) => void;
  addToHistory: (workout: WorkoutHistoryEntry) => void;
  setHistoryLoading: (loading: boolean) => void;
  setHistoryError: (error: string | null) => void;
  
  // Reset
  resetWorkout: () => void;
  resetHistory: () => void;
}

export const createWorkoutSlice: StateCreator<WorkoutSlice> = (set, get) => ({
  // Initial state - Generation
  currentWod: null,
  isGenerating: false,
  isOptimizing: false,
  generationError: null,
  
  // Initial state - Execution
  isWorkoutActive: false,
  workoutStartTime: null,
  workoutElapsedTime: 0,
  isWorkoutPaused: false,
  
  // Initial state - History
  workoutHistory: [],
  historyLoading: false,
  historyError: null,
  
  // Actions - Generation
  setCurrentWod: (currentWod) => set((state) => ({
    ...state,
    currentWod,
    generationError: null,
  })),

  updateCurrentWod: (updates) => set((state) => ({
    ...state,
    currentWod: state.currentWod
      ? { ...state.currentWod, ...updates }
      : null,
  })),

  setGenerating: (isGenerating) => set((state) => ({
    ...state,
    isGenerating,
  })),
  
  setOptimizing: (isOptimizing) => set((state) => ({
    ...state,
    isOptimizing,
  })),
  
  setGenerationError: (generationError) => set((state) => ({
    ...state,
    generationError,
    isGenerating: false,
    isOptimizing: false,
  })),
  
  // Actions - Execution
  startWorkout: () => set((state) => ({
    ...state,
    isWorkoutActive: true,
    workoutStartTime: new Date(),
    workoutElapsedTime: 0,
    isWorkoutPaused: false,
  })),
  
  pauseWorkout: () => set((state) => ({
    ...state,
    isWorkoutPaused: true,
  })),
  
  resumeWorkout: () => set((state) => ({
    ...state,
    isWorkoutPaused: false,
  })),
  
  finishWorkout: () => set((state) => ({
    ...state,
    isWorkoutActive: false,
    workoutStartTime: null,
    isWorkoutPaused: false,
  })),
  
  updateElapsedTime: (workoutElapsedTime) => set((state) => ({
    ...state,
    workoutElapsedTime,
  })),
  
  // Actions - History
  setWorkoutHistory: (workoutHistory) => set((state) => ({
    ...state,
    workoutHistory,
    historyError: null,
  })),
  
  addToHistory: (workout) => set((state) => ({
    ...state,
    workoutHistory: [workout, ...state.workoutHistory],
  })),
  
  setHistoryLoading: (historyLoading) => set((state) => ({
    ...state,
    historyLoading,
  })),
  
  setHistoryError: (historyError) => set((state) => ({
    ...state,
    historyError,
    historyLoading: false,
  })),
  
  // Reset
  resetWorkout: () => set((state) => ({
    ...state,
    currentWod: null,
    isGenerating: false,
    isOptimizing: false,
    generationError: null,
    isWorkoutActive: false,
    workoutStartTime: null,
    workoutElapsedTime: 0,
    isWorkoutPaused: false,
  })),
  
  resetHistory: () => set((state) => ({
    ...state,
    workoutHistory: [],
    historyLoading: false,
    historyError: null,
  })),
});