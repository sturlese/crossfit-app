import { create, StoreApi, UseBoundStore } from 'zustand';
import {
  CustomWorkoutSlice,
  createCustomWorkoutSlice,
} from '../../../src/store/slices/customWorkoutSlice';
import {
  CustomWorkout,
  CustomWorkoutDraft,
  CreateCustomWorkoutExerciseInput,
  EMPTY_DRAFT,
} from '../../../src/types/customWorkout';

describe('CustomWorkoutSlice', () => {
  let useStore: UseBoundStore<StoreApi<CustomWorkoutSlice>>;

  beforeEach(() => {
    useStore = create<CustomWorkoutSlice>(createCustomWorkoutSlice);
  });

  const createMockWorkout = (id: string, overrides?: Partial<CustomWorkout>): CustomWorkout => ({
    id,
    userId: 'user-123',
    name: `Workout ${id}`,
    wodType: 'AMRAP',
    timeCap: 15,
    rounds: null,
    exerciseCount: 0,
    createdAt: '2025-01-06T10:00:00Z',
    updatedAt: '2025-01-06T10:00:00Z',
    lastUsedAt: null,
    exercises: [],
    ...overrides,
  });

  const createMockExercise = (
    name: string,
    overrides?: Partial<CreateCustomWorkoutExerciseInput>
  ): CreateCustomWorkoutExerciseInput => ({
    exerciseName: name,
    exerciseTag: 'weightlifting',
    orderIndex: 0,
    reps: 10,
    weight: 50,
    unit: 'kg',
    ...overrides,
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useStore.getState();

      expect(state.customWorkouts).toEqual([]);
      expect(state.customWorkoutsLoading).toBe(false);
      expect(state.customWorkoutsError).toBeNull();
      expect(state.draft).toEqual(expect.objectContaining({
        wodType: null,
        timeCap: null,
        rounds: null,
        exercises: [],
        name: null,
      }));
      expect(state.isDraftDirty).toBe(false);
      expect(state.editingWorkoutId).toBeNull();
    });
  });

  describe('Saved Workouts Actions', () => {
    it('should setCustomWorkouts', () => {
      const workouts = [createMockWorkout('1'), createMockWorkout('2')];

      useStore.getState().setCustomWorkouts(workouts);

      const state = useStore.getState();
      expect(state.customWorkouts).toEqual(workouts);
      expect(state.customWorkoutsError).toBeNull();
    });

    it('should addCustomWorkout at the beginning', () => {
      const workout1 = createMockWorkout('1');
      const workout2 = createMockWorkout('2');

      useStore.getState().addCustomWorkout(workout1);
      useStore.getState().addCustomWorkout(workout2);

      const state = useStore.getState();
      expect(state.customWorkouts).toHaveLength(2);
      expect(state.customWorkouts[0].id).toBe('2');
      expect(state.customWorkouts[1].id).toBe('1');
    });

    it('should updateCustomWorkoutInList', () => {
      const workout1 = createMockWorkout('1', { name: 'Original' });
      const workout2 = createMockWorkout('2');

      useStore.getState().setCustomWorkouts([workout1, workout2]);
      useStore.getState().updateCustomWorkoutInList({
        ...workout1,
        name: 'Updated',
      });

      const state = useStore.getState();
      expect(state.customWorkouts[0].name).toBe('Updated');
      expect(state.customWorkouts[1].name).toBe('Workout 2');
    });

    it('should removeCustomWorkout', () => {
      const workout1 = createMockWorkout('1');
      const workout2 = createMockWorkout('2');

      useStore.getState().setCustomWorkouts([workout1, workout2]);
      useStore.getState().removeCustomWorkout('1');

      const state = useStore.getState();
      expect(state.customWorkouts).toHaveLength(1);
      expect(state.customWorkouts[0].id).toBe('2');
    });

    it('should setCustomWorkoutsLoading', () => {
      useStore.getState().setCustomWorkoutsLoading(true);
      expect(useStore.getState().customWorkoutsLoading).toBe(true);

      useStore.getState().setCustomWorkoutsLoading(false);
      expect(useStore.getState().customWorkoutsLoading).toBe(false);
    });

    it('should setCustomWorkoutsError and clear loading', () => {
      useStore.getState().setCustomWorkoutsLoading(true);
      useStore.getState().setCustomWorkoutsError('Failed to load');

      const state = useStore.getState();
      expect(state.customWorkoutsError).toBe('Failed to load');
      expect(state.customWorkoutsLoading).toBe(false);
    });
  });

  describe('Draft Actions', () => {
    it('should setDraft', () => {
      const draft: CustomWorkoutDraft = {
        wodType: 'AMRAP',
        timeCap: 20,
        rounds: null,
        exercises: [],
        name: 'Test Draft',
        lastModified: new Date().toISOString(),
      };

      useStore.getState().setDraft(draft);

      const state = useStore.getState();
      expect(state.draft).toEqual(draft);
      expect(state.isDraftDirty).toBe(true);
    });

    it('should updateDraft partially', () => {
      useStore.getState().setDraft({
        wodType: 'AMRAP',
        timeCap: 15,
        rounds: null,
        exercises: [],
        name: 'Test',
        lastModified: new Date().toISOString(),
      });

      useStore.getState().updateDraft({ timeCap: 20 });

      const state = useStore.getState();
      expect(state.draft.timeCap).toBe(20);
      expect(state.draft.wodType).toBe('AMRAP');
      expect(state.isDraftDirty).toBe(true);
    });

    it('should setDraftWodType and reset related fields', () => {
      // Set AMRAP first
      useStore.getState().setDraftWodType('AMRAP');
      useStore.getState().setDraftTimeCap(15);

      // Switch to For Time - should reset timeCap handling
      useStore.getState().setDraftWodType('For Time');

      const state = useStore.getState();
      expect(state.draft.wodType).toBe('For Time');
      expect(state.isDraftDirty).toBe(true);
    });

    it('should setDraftTimeCap', () => {
      useStore.getState().setDraftTimeCap(20);

      const state = useStore.getState();
      expect(state.draft.timeCap).toBe(20);
      expect(state.isDraftDirty).toBe(true);
    });

    it('should setDraftRounds', () => {
      useStore.getState().setDraftRounds(5);

      const state = useStore.getState();
      expect(state.draft.rounds).toBe(5);
      expect(state.isDraftDirty).toBe(true);
    });

    it('should setDraftName', () => {
      useStore.getState().setDraftName('My Workout');

      const state = useStore.getState();
      expect(state.draft.name).toBe('My Workout');
      expect(state.isDraftDirty).toBe(true);
    });
  });

  describe('Draft Exercise Actions', () => {
    it('should addExerciseToDraft', () => {
      const exercise = createMockExercise('Deadlift');

      useStore.getState().addExerciseToDraft(exercise);

      const state = useStore.getState();
      expect(state.draft.exercises).toHaveLength(1);
      expect(state.draft.exercises[0].exerciseName).toBe('Deadlift');
      expect(state.draft.exercises[0].orderIndex).toBe(0);
      expect(state.isDraftDirty).toBe(true);
    });

    it('should add multiple exercises with correct orderIndex', () => {
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().addExerciseToDraft(createMockExercise('Squat'));
      useStore.getState().addExerciseToDraft(createMockExercise('Press'));

      const state = useStore.getState();
      expect(state.draft.exercises).toHaveLength(3);
      expect(state.draft.exercises[0].orderIndex).toBe(0);
      expect(state.draft.exercises[1].orderIndex).toBe(1);
      expect(state.draft.exercises[2].orderIndex).toBe(2);
    });

    it('should updateExerciseInDraft', () => {
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift', { reps: 10 }));

      useStore.getState().updateExerciseInDraft(0, createMockExercise('Deadlift', { reps: 15 }));

      const state = useStore.getState();
      expect(state.draft.exercises[0].reps).toBe(15);
      expect(state.isDraftDirty).toBe(true);
    });

    it('should not update exercise at invalid index', () => {
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

      useStore.getState().updateExerciseInDraft(5, createMockExercise('Squat'));

      const state = useStore.getState();
      expect(state.draft.exercises).toHaveLength(1);
      expect(state.draft.exercises[0].exerciseName).toBe('Deadlift');
    });

    it('should removeExerciseFromDraft', () => {
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().addExerciseToDraft(createMockExercise('Squat'));
      useStore.getState().addExerciseToDraft(createMockExercise('Press'));

      useStore.getState().removeExerciseFromDraft(1);

      const state = useStore.getState();
      expect(state.draft.exercises).toHaveLength(2);
      expect(state.draft.exercises[0].exerciseName).toBe('Deadlift');
      expect(state.draft.exercises[1].exerciseName).toBe('Press');
      // Order indices should be updated
      expect(state.draft.exercises[0].orderIndex).toBe(0);
      expect(state.draft.exercises[1].orderIndex).toBe(1);
    });

    it('should reorderExercisesInDraft', () => {
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().addExerciseToDraft(createMockExercise('Squat'));
      useStore.getState().addExerciseToDraft(createMockExercise('Press'));

      // Move Press (index 2) to position 0
      useStore.getState().reorderExercisesInDraft(2, 0);

      const state = useStore.getState();
      expect(state.draft.exercises[0].exerciseName).toBe('Press');
      expect(state.draft.exercises[1].exerciseName).toBe('Deadlift');
      expect(state.draft.exercises[2].exerciseName).toBe('Squat');
      // Order indices should be updated
      expect(state.draft.exercises[0].orderIndex).toBe(0);
      expect(state.draft.exercises[1].orderIndex).toBe(1);
      expect(state.draft.exercises[2].orderIndex).toBe(2);
    });
  });

  describe('Draft Management Actions', () => {
    it('should clearDraft', () => {
      useStore.getState().setDraftWodType('AMRAP');
      useStore.getState().setDraftTimeCap(20);
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().setEditingWorkoutId('workout-1');

      useStore.getState().clearDraft();

      const state = useStore.getState();
      expect(state.draft.wodType).toBeNull();
      expect(state.draft.timeCap).toBeNull();
      expect(state.draft.exercises).toHaveLength(0);
      expect(state.isDraftDirty).toBe(false);
      expect(state.editingWorkoutId).toBeNull();
    });

    it('should setEditingWorkoutId', () => {
      useStore.getState().setEditingWorkoutId('workout-123');

      expect(useStore.getState().editingWorkoutId).toBe('workout-123');
    });

    it('should loadWorkoutIntoDraft', () => {
      const workout = createMockWorkout('1', {
        name: 'My Workout',
        wodType: 'For Time',
        rounds: 5,
        exercises: [
          {
            id: 'ex-1',
            workoutId: '1',
            exerciseName: 'Deadlift',
            exerciseTag: 'weightlifting',
            orderIndex: 0,
            reps: 10,
            weight: 100,
            unit: 'kg',
            value: null,
            metric: null,
            demoUrl: 'https://example.com/demo',
          },
        ],
      });

      useStore.getState().loadWorkoutIntoDraft(workout);

      const state = useStore.getState();
      expect(state.draft.wodType).toBe('For Time');
      expect(state.draft.rounds).toBe(5);
      expect(state.draft.name).toBe('My Workout');
      expect(state.draft.exercises).toHaveLength(1);
      expect(state.draft.exercises[0].exerciseName).toBe('Deadlift');
      expect(state.editingWorkoutId).toBe('1');
      expect(state.isDraftDirty).toBe(false);
    });
  });

  describe('Utility Functions', () => {
    it('should getDraftExerciseCount', () => {
      expect(useStore.getState().getDraftExerciseCount()).toBe(0);

      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().addExerciseToDraft(createMockExercise('Squat'));

      expect(useStore.getState().getDraftExerciseCount()).toBe(2);
    });

    describe('isDraftValid', () => {
      it('should return false when no wodType', () => {
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return false when no exercises', () => {
        useStore.getState().setDraftWodType('AMRAP');
        useStore.getState().setDraftTimeCap(15);

        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return false for For Time without rounds', () => {
        useStore.getState().setDraftWodType('For Time');
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return true for valid For Time workout', () => {
        useStore.getState().setDraftWodType('For Time');
        useStore.getState().setDraftRounds(3);
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(true);
      });

      it('should return false for AMRAP without timeCap', () => {
        useStore.getState().setDraftWodType('AMRAP');
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return true for valid AMRAP workout', () => {
        useStore.getState().setDraftWodType('AMRAP');
        useStore.getState().setDraftTimeCap(15);
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(true);
      });

      it('should return false for EMOM without timeCap', () => {
        useStore.getState().setDraftWodType('EMOM');
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));

        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return false for EMOM when timeCap is not multiple of exercise count', () => {
        useStore.getState().setDraftWodType('EMOM');
        useStore.getState().setDraftTimeCap(10); // 10 minutes
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
        useStore.getState().addExerciseToDraft(createMockExercise('Squat'));
        useStore.getState().addExerciseToDraft(createMockExercise('Press')); // 3 exercises

        // 10 % 3 !== 0, so invalid
        expect(useStore.getState().isDraftValid()).toBe(false);
      });

      it('should return true for valid EMOM workout', () => {
        useStore.getState().setDraftWodType('EMOM');
        useStore.getState().setDraftTimeCap(12); // 12 minutes
        useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
        useStore.getState().addExerciseToDraft(createMockExercise('Squat'));
        useStore.getState().addExerciseToDraft(createMockExercise('Press')); // 3 exercises

        // 12 % 3 === 0, so valid
        expect(useStore.getState().isDraftValid()).toBe(true);
      });
    });
  });

  describe('Reset', () => {
    it('should resetCustomWorkouts', () => {
      useStore.getState().setCustomWorkouts([createMockWorkout('1')]);
      useStore.getState().setCustomWorkoutsError('Error');
      useStore.getState().setDraftWodType('AMRAP');
      useStore.getState().addExerciseToDraft(createMockExercise('Deadlift'));
      useStore.getState().setEditingWorkoutId('workout-1');

      useStore.getState().resetCustomWorkouts();

      const state = useStore.getState();
      expect(state.customWorkouts).toEqual([]);
      expect(state.customWorkoutsLoading).toBe(false);
      expect(state.customWorkoutsError).toBeNull();
      expect(state.draft.wodType).toBeNull();
      expect(state.draft.exercises).toHaveLength(0);
      expect(state.isDraftDirty).toBe(false);
      expect(state.editingWorkoutId).toBeNull();
    });
  });
});
