import { StateCreator } from 'zustand';
import {
  CustomWorkout,
  CustomWorkoutDraft,
  CreateCustomWorkoutExerciseInput,
  EMPTY_DRAFT,
} from '../../types/customWorkout';
import { WodType } from '../../types/wodEditor';

export interface CustomWorkoutSlice {
  // Saved workouts state
  customWorkouts: CustomWorkout[];
  customWorkoutsLoading: boolean;
  customWorkoutsError: string | null;

  // Draft state (workout being created/edited)
  draft: CustomWorkoutDraft;
  isDraftDirty: boolean;
  editingWorkoutId: string | null; // null = creating new, string = editing existing

  // Actions - Saved workouts
  setCustomWorkouts: (workouts: CustomWorkout[]) => void;
  addCustomWorkout: (workout: CustomWorkout) => void;
  updateCustomWorkoutInList: (workout: CustomWorkout) => void;
  removeCustomWorkout: (workoutId: string) => void;
  setCustomWorkoutsLoading: (loading: boolean) => void;
  setCustomWorkoutsError: (error: string | null) => void;

  // Actions - Draft
  setDraft: (draft: CustomWorkoutDraft) => void;
  updateDraft: (updates: Partial<CustomWorkoutDraft>) => void;
  setDraftWodType: (wodType: WodType) => void;
  setDraftTimeCap: (timeCap: number | null) => void;
  setDraftRounds: (rounds: number | null) => void;
  setDraftName: (name: string | null) => void;
  addExerciseToDraft: (exercise: CreateCustomWorkoutExerciseInput) => void;
  updateExerciseInDraft: (index: number, exercise: CreateCustomWorkoutExerciseInput) => void;
  removeExerciseFromDraft: (index: number) => void;
  reorderExercisesInDraft: (fromIndex: number, toIndex: number) => void;
  clearDraft: () => void;
  setEditingWorkoutId: (id: string | null) => void;
  loadWorkoutIntoDraft: (workout: CustomWorkout) => void;

  // Utilities
  getDraftExerciseCount: () => number;
  isDraftValid: () => boolean;

  // Reset
  resetCustomWorkouts: () => void;
}

export const createCustomWorkoutSlice: StateCreator<CustomWorkoutSlice> = (set, get) => ({
  // Initial state - Saved workouts
  customWorkouts: [],
  customWorkoutsLoading: false,
  customWorkoutsError: null,

  // Initial state - Draft
  draft: { ...EMPTY_DRAFT },
  isDraftDirty: false,
  editingWorkoutId: null,

  // Actions - Saved workouts
  setCustomWorkouts: (customWorkouts) => set((state) => ({
    ...state,
    customWorkouts,
    customWorkoutsError: null,
  })),

  addCustomWorkout: (workout) => set((state) => ({
    ...state,
    customWorkouts: [workout, ...state.customWorkouts],
  })),

  updateCustomWorkoutInList: (workout) => set((state) => ({
    ...state,
    customWorkouts: state.customWorkouts.map((w) =>
      w.id === workout.id ? workout : w
    ),
  })),

  removeCustomWorkout: (workoutId) => set((state) => ({
    ...state,
    customWorkouts: state.customWorkouts.filter((w) => w.id !== workoutId),
  })),

  setCustomWorkoutsLoading: (customWorkoutsLoading) => set((state) => ({
    ...state,
    customWorkoutsLoading,
  })),

  setCustomWorkoutsError: (customWorkoutsError) => set((state) => ({
    ...state,
    customWorkoutsError,
    customWorkoutsLoading: false,
  })),

  // Actions - Draft
  setDraft: (draft) => set((state) => ({
    ...state,
    draft,
    isDraftDirty: true,
  })),

  updateDraft: (updates) => set((state) => ({
    ...state,
    draft: {
      ...state.draft,
      ...updates,
      lastModified: new Date().toISOString(),
    },
    isDraftDirty: true,
  })),

  setDraftWodType: (wodType) => set((state) => ({
    ...state,
    draft: {
      ...state.draft,
      wodType,
      // Reset timeCap/rounds based on type
      timeCap: wodType === 'For Time' ? null : state.draft.timeCap,
      rounds: wodType === 'For Time' ? state.draft.rounds : null,
      lastModified: new Date().toISOString(),
    },
    isDraftDirty: true,
  })),

  setDraftTimeCap: (timeCap) => set((state) => ({
    ...state,
    draft: {
      ...state.draft,
      timeCap,
      lastModified: new Date().toISOString(),
    },
    isDraftDirty: true,
  })),

  setDraftRounds: (rounds) => set((state) => ({
    ...state,
    draft: {
      ...state.draft,
      rounds,
      lastModified: new Date().toISOString(),
    },
    isDraftDirty: true,
  })),

  setDraftName: (name) => set((state) => ({
    ...state,
    draft: {
      ...state.draft,
      name,
      lastModified: new Date().toISOString(),
    },
    isDraftDirty: true,
  })),

  addExerciseToDraft: (exercise) => set((state) => {
    const newExercise = {
      ...exercise,
      orderIndex: state.draft.exercises.length,
    };
    return {
      ...state,
      draft: {
        ...state.draft,
        exercises: [...state.draft.exercises, newExercise],
        lastModified: new Date().toISOString(),
      },
      isDraftDirty: true,
    };
  }),

  updateExerciseInDraft: (index, exercise) => set((state) => {
    const exercises = [...state.draft.exercises];
    if (index >= 0 && index < exercises.length) {
      exercises[index] = { ...exercise, orderIndex: index };
    }
    return {
      ...state,
      draft: {
        ...state.draft,
        exercises,
        lastModified: new Date().toISOString(),
      },
      isDraftDirty: true,
    };
  }),

  removeExerciseFromDraft: (index) => set((state) => {
    const exercises = state.draft.exercises
      .filter((_, i) => i !== index)
      .map((ex, i) => ({ ...ex, orderIndex: i }));
    return {
      ...state,
      draft: {
        ...state.draft,
        exercises,
        lastModified: new Date().toISOString(),
      },
      isDraftDirty: true,
    };
  }),

  reorderExercisesInDraft: (fromIndex, toIndex) => set((state) => {
    const exercises = [...state.draft.exercises];
    const [removed] = exercises.splice(fromIndex, 1);
    exercises.splice(toIndex, 0, removed);
    // Update order indices
    const reordered = exercises.map((ex, i) => ({ ...ex, orderIndex: i }));
    return {
      ...state,
      draft: {
        ...state.draft,
        exercises: reordered,
        lastModified: new Date().toISOString(),
      },
      isDraftDirty: true,
    };
  }),

  clearDraft: () => set((state) => ({
    ...state,
    draft: { ...EMPTY_DRAFT, lastModified: new Date().toISOString() },
    isDraftDirty: false,
    editingWorkoutId: null,
  })),

  setEditingWorkoutId: (editingWorkoutId) => set((state) => ({
    ...state,
    editingWorkoutId,
  })),

  loadWorkoutIntoDraft: (workout) => set((state) => ({
    ...state,
    draft: {
      wodType: workout.wodType,
      timeCap: workout.timeCap,
      rounds: workout.rounds,
      name: workout.name,
      exercises: (workout.exercises || []).map((ex, i) => ({
        exerciseName: ex.exerciseName,
        exerciseTag: ex.exerciseTag,
        orderIndex: i,
        reps: ex.reps,
        weight: ex.weight,
        unit: ex.unit,
        value: ex.value,
        metric: ex.metric,
        demoUrl: ex.demoUrl,
      })),
      lastModified: new Date().toISOString(),
    },
    editingWorkoutId: workout.id,
    isDraftDirty: false,
  })),

  // Utilities
  getDraftExerciseCount: () => {
    return get().draft.exercises.length;
  },

  isDraftValid: () => {
    const { draft } = get();

    // Must have a WOD type
    if (!draft.wodType) return false;

    // Must have at least one exercise
    if (draft.exercises.length === 0) return false;

    // For Time must have rounds
    if (draft.wodType === 'For Time' && (!draft.rounds || draft.rounds < 1)) {
      return false;
    }

    // AMRAP/EMOM must have timeCap
    if ((draft.wodType === 'AMRAP' || draft.wodType === 'EMOM') && (!draft.timeCap || draft.timeCap < 1)) {
      return false;
    }

    // EMOM timeCap must be multiple of exercise count
    if (draft.wodType === 'EMOM' && draft.timeCap && draft.exercises.length > 0) {
      if (draft.timeCap % draft.exercises.length !== 0) {
        return false;
      }
    }

    return true;
  },

  // Reset
  resetCustomWorkouts: () => set({
    customWorkouts: [],
    customWorkoutsLoading: false,
    customWorkoutsError: null,
    draft: { ...EMPTY_DRAFT },
    isDraftDirty: false,
    editingWorkoutId: null,
  }),
});
