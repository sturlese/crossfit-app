import { ExerciseSelectionService } from '../../../src/domain/services/ExerciseSelectionService';
import { ExerciseTemplate, ExerciseCategory } from '../../../src/domain/models/Exercise';
import { WorkoutPreferences } from '../../../src/domain/models/Workout';

describe('ExerciseSelectionService', () => {
  let service: ExerciseSelectionService;

  const createMockExercise = (overrides: Partial<ExerciseTemplate> = {}): ExerciseTemplate => ({
    id: Math.floor(Math.random() * 1000),
    name: 'Test Exercise',
    category: 'weightlifting',
    equipment: 'barbell',
    movementPattern: 'squat',
    demoUrl: 'https://example.com/demo',
    ...overrides,
  });

  const mockExercises: ExerciseTemplate[] = [
    createMockExercise({ id: 1, name: 'Back Squat', category: 'weightlifting', equipment: 'barbell', movementPattern: 'squat' }),
    createMockExercise({ id: 2, name: 'Push Press', category: 'weightlifting', equipment: 'barbell', movementPattern: 'press' }),
    createMockExercise({ id: 3, name: 'Deadlift', category: 'weightlifting', equipment: 'barbell', movementPattern: 'hinge' }),
    createMockExercise({ id: 4, name: 'Pull-ups', category: 'gymnastics', equipment: 'pullup bar', movementPattern: 'pull' }),
    createMockExercise({ id: 5, name: 'Toes-to-bar', category: 'gymnastics', equipment: 'pullup bar', movementPattern: 'pull' }),
    createMockExercise({ id: 6, name: 'Running', category: 'monostructural', equipment: 'none', movementPattern: 'run' }),
    createMockExercise({ id: 7, name: 'Rowing', category: 'monostructural', equipment: 'rower', movementPattern: 'row' }),
    createMockExercise({ id: 8, name: 'Dumbbell Snatch', category: 'weightlifting', equipment: 'dumbbell', movementPattern: 'hinge' }),
  ];

  const defaultPreferences: WorkoutPreferences = {
    wodType: 'AMRAP',
  };

  beforeEach(() => {
    service = new ExerciseSelectionService();
    // Mock Math.random for deterministic tests
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('selectExercises', () => {
    it('should select the requested number of exercises', () => {
      const result = service.selectExercises(mockExercises, defaultPreferences, 3);
      expect(result).toHaveLength(3);
    });

    it('should return ExerciseSelection objects with template and prescription', () => {
      const result = service.selectExercises(mockExercises, defaultPreferences, 1);

      expect(result[0]).toHaveProperty('template');
      expect(result[0]).toHaveProperty('prescription');
      expect(result[0]).toHaveProperty('scaling');
      expect(result[0].template).toHaveProperty('id');
      expect(result[0].template).toHaveProperty('name');
    });

    it('should not select more exercises than available', () => {
      const limitedExercises = mockExercises.slice(0, 2);
      const result = service.selectExercises(limitedExercises, defaultPreferences, 5);
      expect(result.length).toBeLessThanOrEqual(2);
    });

    it('should respect category constraints', () => {
      const result = service.selectExercises(mockExercises, defaultPreferences, 6);

      const categoryCount = result.reduce((acc, sel) => {
        acc[sel.template.category] = (acc[sel.template.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Check that no category exceeds 60% of total (based on constraints)
      const maxPerCategory = Math.ceil(6 * 0.6);
      Object.values(categoryCount).forEach(count => {
        expect(count).toBeLessThanOrEqual(maxPerCategory);
      });
    });

    it('should respect equipment constraints', () => {
      const result = service.selectExercises(mockExercises, defaultPreferences, 5);

      const equipmentCount = result.reduce((acc, sel) => {
        acc[sel.template.equipment] = (acc[sel.template.equipment] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // No single equipment should dominate
      const maxSameEquipment = Math.max(1, Math.floor(5 / 2));
      Object.values(equipmentCount).forEach(count => {
        expect(count).toBeLessThanOrEqual(maxSameEquipment + 1); // +1 for edge cases
      });
    });

    it('should include scaling information', () => {
      const result = service.selectExercises(mockExercises, defaultPreferences, 1);

      expect(result[0].scaling).toEqual({
        level: 1,
        description: 'RX',
      });
    });
  });

  describe('ensureVariety', () => {
    it('should return exercises with variety across categories', () => {
      const result = service.ensureVariety(mockExercises);

      // Should have exercises from multiple categories
      const categories = new Set(result.map(ex => ex.category));
      expect(categories.size).toBeGreaterThan(1);
    });

    it('should include at least one exercise from each available category', () => {
      const result = service.ensureVariety(mockExercises);

      // Get unique categories from original
      const originalCategories = new Set(mockExercises.map(ex => ex.category));

      // Get categories in result
      const resultCategories = new Set(result.map(ex => ex.category));

      // All original categories should be represented
      originalCategories.forEach(cat => {
        expect(resultCategories.has(cat)).toBe(true);
      });
    });

    it('should handle empty array', () => {
      const result = service.ensureVariety([]);
      expect(result).toEqual([]);
    });

    it('should handle single category exercises', () => {
      const singleCategoryExercises = mockExercises.filter(ex => ex.category === 'weightlifting');
      const result = service.ensureVariety(singleCategoryExercises);
      expect(result.length).toBe(singleCategoryExercises.length);
    });
  });

  describe('calculateSelectionScore', () => {
    it('should return a score between 0 and 1', () => {
      const exercise = createMockExercise();
      const score = service.calculateSelectionScore(exercise, defaultPreferences);

      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(1);
    });

    it('should boost weightlifting for AMRAP workouts', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const weightlifting = createMockExercise({ category: 'weightlifting' });
      const gymnastics = createMockExercise({ category: 'gymnastics' });

      const preferences: WorkoutPreferences = { wodType: 'AMRAP' };

      const weightliftingScore = service.calculateSelectionScore(weightlifting, preferences);
      const gymnasticsScore = service.calculateSelectionScore(gymnastics, preferences);

      expect(weightliftingScore).toBeGreaterThan(gymnasticsScore);
    });

    it('should boost weightlifting for EMOM workouts', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const weightlifting = createMockExercise({ category: 'weightlifting' });
      const gymnastics = createMockExercise({ category: 'gymnastics' });

      const preferences: WorkoutPreferences = { wodType: 'EMOM' };

      const weightliftingScore = service.calculateSelectionScore(weightlifting, preferences);
      const gymnasticsScore = service.calculateSelectionScore(gymnastics, preferences);

      expect(weightliftingScore).toBeGreaterThan(gymnasticsScore);
    });

    it('should boost gymnastics for For Time workouts', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const weightlifting = createMockExercise({ category: 'weightlifting' });
      const gymnastics = createMockExercise({ category: 'gymnastics' });

      const preferences: WorkoutPreferences = { wodType: 'For Time' };

      const gymnasticsScore = service.calculateSelectionScore(gymnastics, preferences);
      const weightliftingScore = service.calculateSelectionScore(weightlifting, preferences);

      expect(gymnasticsScore).toBeGreaterThan(weightliftingScore);
    });

    it('should penalize exercises affecting sensitive zones', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const exerciseWithZone = createMockExercise({
        affectedZones: ['shoulder', 'knee']
      });
      const exerciseWithoutZone = createMockExercise({
        affectedZones: []
      });

      const preferences: WorkoutPreferences = {
        wodType: 'AMRAP',
        softOn: ['shoulder']
      };

      const scoreWithZone = service.calculateSelectionScore(exerciseWithZone, preferences);
      const scoreWithoutZone = service.calculateSelectionScore(exerciseWithoutZone, preferences);

      expect(scoreWithZone).toBeLessThan(scoreWithoutZone);
    });

    it('should add variety bonus for uncommon equipment', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const commonEquipment = createMockExercise({ equipment: 'barbell' });
      const uncommonEquipment = createMockExercise({ equipment: 'kettlebell' });

      const commonScore = service.calculateSelectionScore(commonEquipment, defaultPreferences);
      const uncommonScore = service.calculateSelectionScore(uncommonEquipment, defaultPreferences);

      expect(uncommonScore).toBeGreaterThan(commonScore);
    });
  });

  describe('applyConstraints', () => {
    it('should return filtered exercises', () => {
      const result = service.applyConstraints(mockExercises, {});
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle required categories that exist', () => {
      const constraints = {
        requiredCategories: ['weightlifting' as ExerciseCategory],
      };

      const result = service.applyConstraints(mockExercises, constraints);

      // Should still have exercises
      expect(result.length).toBeGreaterThan(0);
    });

    it('should warn when required categories cannot be satisfied', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Only gymnastics exercises
      const gymnasticsOnly = mockExercises.filter(ex => ex.category === 'gymnastics');
      const constraints = {
        requiredCategories: ['weightlifting' as ExerciseCategory],
      };

      service.applyConstraints(gymnasticsOnly, constraints);

      expect(consoleSpy).toHaveBeenCalledWith('[ExerciseSelection]', 'Cannot satisfy required categories constraint');
      consoleSpy.mockRestore();
    });

    it('should return all exercises when no constraints applied', () => {
      const result = service.applyConstraints(mockExercises, {});
      expect(result).toHaveLength(mockExercises.length);
    });
  });
});
