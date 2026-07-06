import { create, StoreApi, UseBoundStore } from 'zustand';
import { createAuthSlice, AuthSlice } from '../../../src/store/slices/authSlice';
import { createSettingsSlice, SettingsSlice } from '../../../src/store/slices/settingsSlice';
import { createWorkoutSlice, WorkoutSlice } from '../../../src/store/slices/workoutSlice';
import { createExerciseSlice, ExerciseSlice } from '../../../src/store/slices/exerciseSlice';
import { AuthUser } from '../../../src/services/auth/interfaces/types';
import { ExerciseCatalogEntry } from '../../../src/repositories/interfaces/IExerciseRepository';

describe('Store Slices', () => {
  describe('AuthSlice', () => {
    let useStore: UseBoundStore<StoreApi<AuthSlice>>;

    beforeEach(() => {
      useStore = create<AuthSlice>(createAuthSlice);
    });

    it('should have correct initial state', () => {
      const state = useStore.getState();

      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should setUser and update isAuthenticated', () => {
      const user: AuthUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        provider: 'dev',
      };

      useStore.getState().setUser(user);

      const state = useStore.getState();
      expect(state.user).toEqual(user);
      expect(state.isAuthenticated).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should clear user and isAuthenticated when setUser(null)', () => {
      const user: AuthUser = {
        id: 'user-123',
        email: 'test@example.com',
        provider: 'dev',
      };

      useStore.getState().setUser(user);
      useStore.getState().setUser(null);

      const state = useStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should setLoading', () => {
      useStore.getState().setLoading(true);
      expect(useStore.getState().isLoading).toBe(true);

      useStore.getState().setLoading(false);
      expect(useStore.getState().isLoading).toBe(false);
    });

    it('should setError and clear isLoading', () => {
      useStore.getState().setLoading(true);
      useStore.getState().setError('Test error');

      const state = useStore.getState();
      expect(state.error).toBe('Test error');
      expect(state.isLoading).toBe(false);
    });

    it('should setAuthenticated', () => {
      useStore.getState().setAuthenticated(true);
      expect(useStore.getState().isAuthenticated).toBe(true);

      useStore.getState().setAuthenticated(false);
      expect(useStore.getState().isAuthenticated).toBe(false);
    });

    it('should have canAccess property defined', () => {
      // canAccess is a getter that reads from state
      // Initial state: not authenticated, not loading -> false
      const state = useStore.getState();
      expect(typeof state.canAccess).toBe('boolean');
    });

    it('should resetAuth', () => {
      useStore.getState().setUser({
        id: 'user-123',
        email: 'test@example.com',
        provider: 'dev',
      });
      useStore.getState().setLoading(true);
      useStore.getState().setError('Test error');

      useStore.getState().resetAuth();

      const state = useStore.getState();
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('SettingsSlice', () => {
    let useStore: UseBoundStore<StoreApi<SettingsSlice>>;

    beforeEach(() => {
      useStore = create<SettingsSlice>(createSettingsSlice);
    });

    it('should have correct initial state', () => {
      const state = useStore.getState();

      expect(state.settings).toEqual({
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        excludedEquipment: [],
        sensitiveZones: [],
      });
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.isDirty).toBe(false);
    });

    it('should setSettings', () => {
      const newSettings = {
        unitsWeight: 'lbs' as const,
        unitsDistance: 'miles' as const,
        sex: 'F' as const,
        language: 'es' as const,
        excludedEquipment: [],
        sensitiveZones: [],
      };

      useStore.getState().setSettings(newSettings);

      const state = useStore.getState();
      expect(state.settings).toEqual(newSettings);
      expect(state.isDirty).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should updateSettings partially and set isDirty', () => {
      useStore.getState().updateSettings({ language: 'pt' });

      const state = useStore.getState();
      expect(state.settings.language).toBe('pt');
      expect(state.settings.unitsWeight).toBe('kg'); // unchanged
      expect(state.isDirty).toBe(true);
    });

    it('should setLoading', () => {
      useStore.getState().setLoading(true);
      expect(useStore.getState().isLoading).toBe(true);
    });

    it('should setError and clear isLoading', () => {
      useStore.getState().setLoading(true);
      useStore.getState().setError('Settings error');

      const state = useStore.getState();
      expect(state.error).toBe('Settings error');
      expect(state.isLoading).toBe(false);
    });

    it('should setDirty', () => {
      useStore.getState().setDirty(true);
      expect(useStore.getState().isDirty).toBe(true);

      useStore.getState().setDirty(false);
      expect(useStore.getState().isDirty).toBe(false);
    });

    it('should resetSettings', () => {
      useStore.getState().updateSettings({ language: 'pt', sex: 'F' });
      useStore.getState().setError('Error');
      useStore.getState().setLoading(true);

      useStore.getState().resetSettings();

      const state = useStore.getState();
      expect(state.settings).toEqual({
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        excludedEquipment: [],
        sensitiveZones: [],
      });
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.isDirty).toBe(false);
    });
  });

  describe('WorkoutSlice', () => {
    let useStore: UseBoundStore<StoreApi<WorkoutSlice>>;

    beforeEach(() => {
      useStore = create<WorkoutSlice>(createWorkoutSlice);
    });

    it('should have correct initial state', () => {
      const state = useStore.getState();

      expect(state.currentWod).toBeNull();
      expect(state.isGenerating).toBe(false);
      expect(state.isOptimizing).toBe(false);
      expect(state.generationError).toBeNull();
      expect(state.isWorkoutActive).toBe(false);
      expect(state.workoutStartTime).toBeNull();
      expect(state.workoutElapsedTime).toBe(0);
      expect(state.isWorkoutPaused).toBe(false);
      expect(state.workoutHistory).toEqual([]);
      expect(state.historyLoading).toBe(false);
      expect(state.historyError).toBeNull();
    });

    describe('Generation actions', () => {
      it('should setCurrentWod', () => {
        const wod = {
          id: 'wod-123',
          wodType: 'AMRAP' as const,
          exercises: [],
          timeCap: 15,
        };

        useStore.getState().setCurrentWod(wod);

        expect(useStore.getState().currentWod).toEqual(wod);
        expect(useStore.getState().generationError).toBeNull();
      });

      it('should updateCurrentWod with partial updates', () => {
        const wod = {
          wodType: 'AMRAP' as const,
          exercises: [{ name: 'Test', demoUrl: '', reps: 10, scales: [] }],
          timeCap: 15,
        };

        useStore.getState().setCurrentWod(wod);
        useStore.getState().updateCurrentWod({ timeCap: 20 });

        const state = useStore.getState();
        expect(state.currentWod?.timeCap).toBe(20);
        expect(state.currentWod?.wodType).toBe('AMRAP');
        expect(state.currentWod?.exercises).toHaveLength(1);
      });

      it('should updateCurrentWod exercises', () => {
        const wod = {
          wodType: 'AMRAP' as const,
          exercises: [
            { name: 'Exercise 1', demoUrl: '', reps: 10, scales: [] },
            { name: 'Exercise 2', demoUrl: '', reps: 5, scales: [] },
          ],
          timeCap: 15,
        };

        const updatedExercises = [
          { name: 'Exercise 1', demoUrl: '', reps: 15, scales: [] },
          { name: 'Exercise 2', demoUrl: '', reps: 8, scales: [] },
        ];

        useStore.getState().setCurrentWod(wod);
        useStore.getState().updateCurrentWod({ exercises: updatedExercises });

        const state = useStore.getState();
        expect(state.currentWod?.exercises[0].reps).toBe(15);
        expect(state.currentWod?.exercises[1].reps).toBe(8);
      });

      it('should not updateCurrentWod when currentWod is null', () => {
        useStore.getState().updateCurrentWod({ timeCap: 20 });

        expect(useStore.getState().currentWod).toBeNull();
      });

      it('should updateCurrentWod rounds for For Time', () => {
        const wod = {
          wodType: 'For Time' as const,
          exercises: [{ name: 'Test', demoUrl: '', reps: 10, scales: [] }],
          rounds: 5,
        };

        useStore.getState().setCurrentWod(wod);
        useStore.getState().updateCurrentWod({ rounds: 3 });

        expect(useStore.getState().currentWod?.rounds).toBe(3);
      });

      it('should setGenerating', () => {
        useStore.getState().setGenerating(true);
        expect(useStore.getState().isGenerating).toBe(true);
      });

      it('should setOptimizing', () => {
        useStore.getState().setOptimizing(true);
        expect(useStore.getState().isOptimizing).toBe(true);
      });

      it('should setGenerationError and clear generating flags', () => {
        useStore.getState().setGenerating(true);
        useStore.getState().setOptimizing(true);
        useStore.getState().setGenerationError('Generation failed');

        const state = useStore.getState();
        expect(state.generationError).toBe('Generation failed');
        expect(state.isGenerating).toBe(false);
        expect(state.isOptimizing).toBe(false);
      });
    });

    describe('Execution actions', () => {
      it('should startWorkout', () => {
        useStore.getState().startWorkout();

        const state = useStore.getState();
        expect(state.isWorkoutActive).toBe(true);
        expect(state.workoutStartTime).toBeInstanceOf(Date);
        expect(state.workoutElapsedTime).toBe(0);
        expect(state.isWorkoutPaused).toBe(false);
      });

      it('should pauseWorkout', () => {
        useStore.getState().startWorkout();
        useStore.getState().pauseWorkout();

        expect(useStore.getState().isWorkoutPaused).toBe(true);
      });

      it('should resumeWorkout', () => {
        useStore.getState().startWorkout();
        useStore.getState().pauseWorkout();
        useStore.getState().resumeWorkout();

        expect(useStore.getState().isWorkoutPaused).toBe(false);
      });

      it('should finishWorkout', () => {
        useStore.getState().startWorkout();
        useStore.getState().updateElapsedTime(300);
        useStore.getState().finishWorkout();

        const state = useStore.getState();
        expect(state.isWorkoutActive).toBe(false);
        expect(state.workoutStartTime).toBeNull();
        expect(state.isWorkoutPaused).toBe(false);
        // Elapsed time is not reset
        expect(state.workoutElapsedTime).toBe(300);
      });

      it('should updateElapsedTime', () => {
        useStore.getState().updateElapsedTime(120);
        expect(useStore.getState().workoutElapsedTime).toBe(120);
      });
    });

    describe('History actions', () => {
      const mockWorkout = {
        id: 'workout-123',
        user_id: 'user-123',
        wod_id: 'wod-123',
        wod_type: 'AMRAP' as const,
        exercises: [],
        time_cap: 15,
        created_at: new Date().toISOString(),
      };

      it('should setWorkoutHistory', () => {
        useStore.getState().setWorkoutHistory([mockWorkout]);

        const state = useStore.getState();
        expect(state.workoutHistory).toEqual([mockWorkout]);
        expect(state.historyError).toBeNull();
      });

      it('should addToHistory at the beginning', () => {
        const firstWorkout = { ...mockWorkout, id: 'workout-1' };
        const secondWorkout = { ...mockWorkout, id: 'workout-2' };

        useStore.getState().addToHistory(firstWorkout);
        useStore.getState().addToHistory(secondWorkout);

        const state = useStore.getState();
        expect(state.workoutHistory).toHaveLength(2);
        expect(state.workoutHistory[0].id).toBe('workout-2');
        expect(state.workoutHistory[1].id).toBe('workout-1');
      });

      it('should setHistoryLoading', () => {
        useStore.getState().setHistoryLoading(true);
        expect(useStore.getState().historyLoading).toBe(true);
      });

      it('should setHistoryError and clear historyLoading', () => {
        useStore.getState().setHistoryLoading(true);
        useStore.getState().setHistoryError('History error');

        const state = useStore.getState();
        expect(state.historyError).toBe('History error');
        expect(state.historyLoading).toBe(false);
      });
    });

    describe('Reset actions', () => {
      it('should resetWorkout', () => {
        useStore.getState().setCurrentWod({ id: 'wod-123', wodType: 'AMRAP', exercises: [], timeCap: 15 });
        useStore.getState().setGenerating(true);
        useStore.getState().startWorkout();
        useStore.getState().updateElapsedTime(100);

        useStore.getState().resetWorkout();

        const state = useStore.getState();
        expect(state.currentWod).toBeNull();
        expect(state.isGenerating).toBe(false);
        expect(state.isOptimizing).toBe(false);
        expect(state.generationError).toBeNull();
        expect(state.isWorkoutActive).toBe(false);
        expect(state.workoutStartTime).toBeNull();
        expect(state.workoutElapsedTime).toBe(0);
        expect(state.isWorkoutPaused).toBe(false);
      });

      it('should resetHistory', () => {
        useStore.getState().addToHistory({
          id: 'workout-123',
          user_id: 'user-123',
          wod_id: 'wod-123',
          wod_type: 'AMRAP',
          exercises: [],
          time_cap: 15,
          created_at: new Date().toISOString(),
        });
        useStore.getState().setHistoryError('Error');

        useStore.getState().resetHistory();

        const state = useStore.getState();
        expect(state.workoutHistory).toEqual([]);
        expect(state.historyLoading).toBe(false);
        expect(state.historyError).toBeNull();
      });
    });
  });

  describe('ExerciseSlice', () => {
    let useStore: UseBoundStore<StoreApi<ExerciseSlice>>;

    beforeEach(() => {
      useStore = create<ExerciseSlice>(createExerciseSlice);
    });

    const createMockExercise = (id: string, overrides?: Partial<ExerciseCatalogEntry>): ExerciseCatalogEntry => ({
      exercise_id: Number(id),
      name: `Exercise ${id}`,
      demo_url: 'https://youtube.com/watch?v=test',
      tag: 'gymnastics',
      equipment: 'bodyweight',
      affected_zones: ['upper_body'],
      active: true,
      sex: 'M',
      ...overrides,
    });

    it('should have correct initial state', () => {
      const state = useStore.getState();

      expect(state.exerciseCatalog).toEqual([]);
      expect(state.catalogLoading).toBe(false);
      expect(state.catalogError).toBeNull();
      expect(state.lastFetchTime).toBeNull();
      expect(state.activeFilters).toEqual({});
      expect(state.availableEquipment).toEqual([]);
      expect(state.availableTags).toEqual([]);
    });

    describe('Catalog actions', () => {
      it('should setExerciseCatalog', () => {
        const exercises = [createMockExercise('1'), createMockExercise('2')];

        useStore.getState().setExerciseCatalog(exercises);

        const state = useStore.getState();
        expect(state.exerciseCatalog).toEqual(exercises);
        expect(state.catalogError).toBeNull();
        expect(state.lastFetchTime).toBeInstanceOf(Date);
      });

      it('should setCatalogLoading', () => {
        useStore.getState().setCatalogLoading(true);
        expect(useStore.getState().catalogLoading).toBe(true);
      });

      it('should setCatalogError and clear loading', () => {
        useStore.getState().setCatalogLoading(true);
        useStore.getState().setCatalogError('Failed to load');

        const state = useStore.getState();
        expect(state.catalogError).toBe('Failed to load');
        expect(state.catalogLoading).toBe(false);
      });

      it('should setLastFetchTime', () => {
        const time = new Date();
        useStore.getState().setLastFetchTime(time);
        expect(useStore.getState().lastFetchTime).toEqual(time);
      });
    });

    describe('Filter actions', () => {
      it('should setActiveFilters', () => {
        const filters = { tag: 'weightlifting' as const, sex: 'F' as const };

        useStore.getState().setActiveFilters(filters);

        expect(useStore.getState().activeFilters).toEqual(filters);
      });

      it('should updateFilters partially', () => {
        useStore.getState().setActiveFilters({ tag: 'gymnastics' });
        useStore.getState().updateFilters({ sex: 'M' as const });

        const state = useStore.getState();
        expect(state.activeFilters.tag).toBe('gymnastics');
        expect(state.activeFilters.sex).toBe('M');
      });

      it('should clearFilters', () => {
        useStore.getState().setActiveFilters({ tag: 'gymnastics', sex: 'M' as const });
        useStore.getState().clearFilters();

        expect(useStore.getState().activeFilters).toEqual({});
      });

      it('should setAvailableEquipment', () => {
        const equipment = ['barbell', 'dumbbell', 'kettlebell'];

        useStore.getState().setAvailableEquipment(equipment);

        expect(useStore.getState().availableEquipment).toEqual(equipment);
      });

      it('should setAvailableTags', () => {
        const tags = ['gymnastics', 'weightlifting', 'cardio'];

        useStore.getState().setAvailableTags(tags);

        expect(useStore.getState().availableTags).toEqual(tags);
      });
    });

    describe('Filtering utilities', () => {
      beforeEach(() => {
        const exercises = [
          createMockExercise('1', { tag: 'gymnastics', equipment: 'bodyweight', sex: 'M' }),
          createMockExercise('2', { tag: 'weightlifting', equipment: 'barbell', sex: 'F' }),
          createMockExercise('3', { tag: 'gymnastics', equipment: 'rings', sex: 'M', affected_zones: ['shoulder'] }),
          createMockExercise('4', { tag: 'monostructural', equipment: 'bodyweight', active: false }),
        ];
        useStore.getState().setExerciseCatalog(exercises);
      });

      it('should return all exercises when no filters', () => {
        const filtered = useStore.getState().getFilteredExercises();
        expect(filtered).toHaveLength(4);
      });

      it('should filter by tag', () => {
        useStore.getState().setActiveFilters({ tag: 'gymnastics' });
        const filtered = useStore.getState().getFilteredExercises();

        expect(filtered).toHaveLength(2);
        expect(filtered.every(e => e.tag === 'gymnastics')).toBe(true);
      });

      it('should exclude by equipment', () => {
        useStore.getState().setActiveFilters({ equipment: ['barbell'] });
        const filtered = useStore.getState().getFilteredExercises();

        expect(filtered).toHaveLength(3);
        expect(filtered.some(e => e.equipment === 'barbell')).toBe(false);
      });

      it('should filter by sex', () => {
        useStore.getState().setActiveFilters({ sex: 'M' });
        const filtered = useStore.getState().getFilteredExercises();

        expect(filtered.every(e => e.sex === 'M' || !e.sex)).toBe(true);
      });

      it('should filter by active status', () => {
        useStore.getState().setActiveFilters({ active: true });
        const filtered = useStore.getState().getFilteredExercises();

        expect(filtered.every(e => e.active === true)).toBe(true);
      });

      it('should exclude by affected zones', () => {
        useStore.getState().setActiveFilters({ excludeZones: ['shoulder'] });
        const filtered = useStore.getState().getFilteredExercises();

        expect(filtered.some(e => e.affected_zones?.includes('shoulder'))).toBe(false);
      });
    });

    describe('isStale utility', () => {
      it('should return true when lastFetchTime is null', () => {
        expect(useStore.getState().isStale()).toBe(true);
      });

      it('should return false when recently fetched', () => {
        useStore.getState().setExerciseCatalog([createMockExercise('1')]);
        expect(useStore.getState().isStale()).toBe(false);
      });

      it('should return true when cache is expired', () => {
        const oldTime = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes ago
        useStore.getState().setLastFetchTime(oldTime);
        expect(useStore.getState().isStale()).toBe(true);
      });
    });

    describe('Reset', () => {
      it('should resetExercises', () => {
        useStore.getState().setExerciseCatalog([createMockExercise('1')]);
        useStore.getState().setActiveFilters({ tag: 'gymnastics' });
        useStore.getState().setAvailableEquipment(['barbell']);
        useStore.getState().setCatalogError('Error');

        useStore.getState().resetExercises();

        const state = useStore.getState();
        expect(state.exerciseCatalog).toEqual([]);
        expect(state.catalogLoading).toBe(false);
        expect(state.catalogError).toBeNull();
        expect(state.lastFetchTime).toBeNull();
        expect(state.activeFilters).toEqual({});
        expect(state.availableEquipment).toEqual([]);
        expect(state.availableTags).toEqual([]);
      });
    });
  });
});
