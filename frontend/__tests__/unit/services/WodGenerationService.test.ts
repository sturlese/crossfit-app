import { WodGenerationService } from '../../../src/domain/services/WodGenerationService';
import { WorkoutPreferences, WorkoutGenerationParams } from '../../../src/domain/models/Workout';
import { createTestExerciseCatalog, createTestExerciseCatalogEntry, createTestUserSettings } from '../../utils/testDataFactories';

describe('WodGenerationService', () => {
  let service: WodGenerationService;
  let mockExerciseCatalog: any[];
  let mockUserSettings: any;

  beforeEach(() => {
    service = new WodGenerationService();
    mockExerciseCatalog = createTestExerciseCatalog(15);
    mockUserSettings = createTestUserSettings();
  });

  describe('validatePreferences', () => {
    it('should validate valid preferences', () => {
      const preferences: WorkoutPreferences = {
        wodType: 'AMRAP',
        excludedExercises: [1, 2],
        excludedMaterials: ['kettlebell'],
        softOn: ['knee'],
        sex: 'M',
      };

      const result = service.validatePreferences(preferences);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should invalidate workout with invalid type', () => {
      const preferences: WorkoutPreferences = {
        wodType: 'INVALID' as any,
      };

      const result = service.validatePreferences(preferences);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid workout type');
    });

    it('should warn about too many excluded exercises', () => {
      const preferences: WorkoutPreferences = {
        wodType: 'AMRAP',
        excludedExercises: Array.from({ length: 60 }, (_, i) => i),
      };

      const result = service.validatePreferences(preferences);

      expect(result.isValid).toBe(true);
      expect(result.warnings).toContain('Too many excluded exercises may limit workout variety');
    });

    it('should warn about multiple sensitive areas', () => {
      const preferences: WorkoutPreferences = {
        wodType: 'AMRAP',
        softOn: ['knee', 'shoulder', 'lumbar', 'wrist'],
      };

      const result = service.validatePreferences(preferences);

      expect(result.warnings).toContain('Multiple sensitive areas may significantly limit exercise selection');
    });
  });

  describe('generateWorkout', () => {
    it('should generate a valid AMRAP workout', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          sex: 'M',
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      expect(result.workout).toBeDefined();
      expect(result.workout.type).toBe('AMRAP');
      expect(result.workout.timeCap).toBeGreaterThanOrEqual(12);
      expect(result.workout.timeCap).toBeLessThanOrEqual(20);
      expect(result.workout.exercises.length).toBeGreaterThanOrEqual(3);
      expect(result.workout.exercises.length).toBeLessThanOrEqual(4);
      expect(result.metadata.generatedAt).toBeInstanceOf(Date);
      expect(result.metadata.optimized).toBe(false);
    });

    it('should not crash when the catalog contains entries with a default_metric', async () => {
      // Regression: catalogToTemplate was passed unbound to Array.map, so `this`
      // was undefined and `this.mapMetricType(...)` threw for any exercise with a
      // truthy default_metric — a shape real monostructural exercises (row/run) have.
      const catalog = [
        createTestExerciseCatalogEntry({
          exercise_id: 1, name: 'Row', tag: 'monostructural', equipment: 'rower',
          default_metric: 'cal', default_value: 20,
        }),
        createTestExerciseCatalogEntry({
          exercise_id: 2, name: 'Back Squat', tag: 'weightlifting', equipment: 'barbell',
        }),
        createTestExerciseCatalogEntry({
          exercise_id: 3, name: 'Pull-up', tag: 'gymnastics', equipment: 'bodyweight',
        }),
        createTestExerciseCatalogEntry({
          exercise_id: 4, name: 'Run', tag: 'monostructural', equipment: 'none',
          default_metric: 'meters', default_value: 400,
        }),
      ];

      const params: WorkoutGenerationParams = {
        preferences: { wodType: 'AMRAP', sex: 'M' },
        userSettings: mockUserSettings,
        exerciseCatalog: catalog,
      };

      const result = await service.generateWorkout(params);

      expect(result.workout).toBeDefined();
      expect(result.workout.exercises.length).toBeGreaterThanOrEqual(3);
    });

    it('should generate a valid EMOM workout', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'EMOM',
          sex: 'F',
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      expect(result.workout.type).toBe('EMOM');
      expect(result.workout.timeCap).toBeGreaterThanOrEqual(10);
      // EMOM timeCap can be slightly over 20 based on exercise count
      expect(result.workout.timeCap).toBeLessThanOrEqual(25);
      expect(result.workout.exercises.length).toBe(3);
    });

    it('should generate a valid For Time workout', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'For Time',
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      expect(result.workout.type).toBe('For Time');
      expect(result.workout.rounds).toBeGreaterThanOrEqual(3);
      expect(result.workout.rounds).toBeLessThanOrEqual(5);
      expect(result.workout.timeCap).toBeUndefined();
      expect(result.workout.exercises.length).toBe(4);
    });

    it('should respect excluded exercises', async () => {
      const excludedExerciseIds = [1, 2, 3];
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          excludedExercises: excludedExerciseIds,
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      result.workout.exercises.forEach(exercise => {
        expect(excludedExerciseIds).not.toContain(exercise.id);
      });
    });

    it('should respect excluded materials', async () => {
      const excludedMaterials = ['barbell'];
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          excludedMaterials,
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      // No exercises should use excluded equipment
      const exerciseEquipment = result.workout.exercises.map(ex => {
        const catalogEntry = mockExerciseCatalog.find(cat => cat.exercise_id === ex.id);
        return catalogEntry?.equipment;
      });

      excludedMaterials.forEach(material => {
        expect(exerciseEquipment).not.toContain(material);
      });
    });

    it('should throw error when not enough exercises available', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          excludedExercises: mockExerciseCatalog.map(ex => ex.exercise_id), // Exclude all
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      await expect(service.generateWorkout(params)).rejects.toThrow(
        'Not enough exercises available with current filters'
      );
    });

    it('should throw error when preferences are invalid', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'INVALID_TYPE' as any,
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      await expect(service.generateWorkout(params)).rejects.toThrow(
        'Invalid preferences'
      );
    });

    it('should filter exercises with softOn body zones', async () => {
      // Create a catalog where exercises have affected_zones
      const catalogWithZones = [
        { exercise_id: 1, name: 'Squat', tag: 'weightlifting', equipment: 'barbell', affected_zones: ['knee'] },
        { exercise_id: 2, name: 'Press', tag: 'weightlifting', equipment: 'barbell', affected_zones: ['shoulder'] },
        { exercise_id: 3, name: 'Deadlift', tag: 'weightlifting', equipment: 'barbell', affected_zones: ['lumbar'] },
        { exercise_id: 4, name: 'Pull-ups', tag: 'gymnastics', equipment: 'pullup bar', affected_zones: [] },
        { exercise_id: 5, name: 'Row', tag: 'monostructural', equipment: 'rower', affected_zones: [] },
        { exercise_id: 6, name: 'Bike', tag: 'monostructural', equipment: 'bike', affected_zones: [] },
      ];

      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          softOn: ['knee', 'shoulder'], // Exclude knee and shoulder exercises
        },
        userSettings: mockUserSettings,
        exerciseCatalog: catalogWithZones,
      };

      const result = await service.generateWorkout(params);

      // Should not include exercises affecting knee or shoulder
      result.workout.exercises.forEach(exercise => {
        expect([1, 2]).not.toContain(exercise.id); // Squat (knee) and Press (shoulder) should be excluded
      });
    });

    it('should exclude exercises by name', async () => {
      const params: WorkoutGenerationParams = {
        preferences: {
          wodType: 'AMRAP',
          excludedExercises: [mockExerciseCatalog[0].name], // Exclude by name
        },
        userSettings: mockUserSettings,
        exerciseCatalog: mockExerciseCatalog,
      };

      const result = await service.generateWorkout(params);

      result.workout.exercises.forEach(exercise => {
        expect(exercise.name).not.toBe(mockExerciseCatalog[0].name);
      });
    });
  });

  describe('estimateWorkoutDuration', () => {
    it('should estimate duration correctly for AMRAP', () => {
      const workout = {
        id: 'test',
        type: 'AMRAP' as const,
        exercises: createTestExerciseCatalog(3).map(ex => ({
          id: ex.exercise_id,
          name: ex.name,
          category: ex.tag as any,
          equipment: ex.equipment,
          movementPattern: 'press' as const,
          demoUrl: ex.demo_url,
          reps: 10,
        })),
        timeCap: 15,
        createdAt: new Date(),
      };

      const duration = service.estimateWorkoutDuration(workout);

      expect(duration).toBe(26); // 15 (timeCap) + 6 (setup: 3 exercises * 2) + 5 (cooldown)
    });

    it('should use default time cap when not provided', () => {
      const workout = {
        id: 'test',
        type: 'For Time' as const,
        exercises: createTestExerciseCatalog(4).map(ex => ({
          id: ex.exercise_id,
          name: ex.name,
          category: ex.tag as any,
          equipment: ex.equipment,
          movementPattern: 'press' as const,
          demoUrl: ex.demo_url,
          reps: 10,
        })),
        rounds: 5,
        createdAt: new Date(),
      };

      const duration = service.estimateWorkoutDuration(workout);

      expect(duration).toBe(28); // 15 (default) + 8 (setup: 4 exercises * 2) + 5 (cooldown)
    });
  });

  describe('adjustDifficulty', () => {
    it('should scale workout up for higher difficulty', () => {
      const originalWorkout = {
        id: 'test',
        type: 'AMRAP' as const,
        exercises: [{
          id: 1,
          name: 'Push-ups',
          category: 'gymnastics' as const,
          equipment: 'bodyweight',
          movementPattern: 'press' as const,
          demoUrl: 'test',
          reps: 10,
          weight: 50,
        }],
        timeCap: 15,
        createdAt: new Date(),
      };

      const adjustedWorkout = service.adjustDifficulty(originalWorkout, 1.0); // Max difficulty

      expect(adjustedWorkout.exercises[0].reps).toBeGreaterThan(originalWorkout.exercises[0].reps);
      expect(adjustedWorkout.exercises[0].weight).toBeGreaterThan(originalWorkout.exercises[0].weight!);
    });

    it('should scale workout down for lower difficulty', () => {
      const originalWorkout = {
        id: 'test',
        type: 'For Time' as const,
        exercises: [{
          id: 1,
          name: 'Squats',
          category: 'weightlifting' as const,
          equipment: 'barbell',
          movementPattern: 'squat' as const,
          demoUrl: 'test',
          reps: 15,
          weight: 100,
        }],
        rounds: 5,
        createdAt: new Date(),
      };

      const adjustedWorkout = service.adjustDifficulty(originalWorkout, 0.0); // Min difficulty

      expect(adjustedWorkout.exercises[0].reps).toBeLessThan(originalWorkout.exercises[0].reps);
      expect(adjustedWorkout.exercises[0].weight).toBeLessThan(originalWorkout.exercises[0].weight!);
      expect(adjustedWorkout.rounds).toBeLessThan(originalWorkout.rounds!);
    });

    it('should scale distance for monostructural exercises', () => {
      const originalWorkout = {
        id: 'test',
        type: 'AMRAP' as const,
        exercises: [{
          id: 1,
          name: 'Running',
          category: 'monostructural' as const,
          equipment: 'none',
          movementPattern: 'run' as const,
          demoUrl: 'test',
          distance: 400,
        }],
        timeCap: 15,
        createdAt: new Date(),
      };

      const adjustedWorkout = service.adjustDifficulty(originalWorkout, 1.0); // Max difficulty

      expect(adjustedWorkout.exercises[0].distance).toBeGreaterThan(originalWorkout.exercises[0].distance!);
    });

    it('should adjust timeCap for EMOM workouts', () => {
      const originalWorkout = {
        id: 'test',
        type: 'EMOM' as const,
        exercises: [{
          id: 1,
          name: 'Squat',
          category: 'weightlifting' as const,
          equipment: 'barbell',
          movementPattern: 'squat' as const,
          demoUrl: 'test',
          reps: 10,
        }],
        timeCap: 15,
        createdAt: new Date(),
      };

      const adjustedLow = service.adjustDifficulty(originalWorkout, 0.0);
      const adjustedHigh = service.adjustDifficulty(originalWorkout, 1.0);

      expect(adjustedLow.timeCap).toBeLessThan(adjustedHigh.timeCap!);
    });
  });
});