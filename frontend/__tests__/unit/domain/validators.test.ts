import { UserPreferencesValidator } from '../../../src/domain/validators/UserPreferencesValidator';
import { WorkoutValidator } from '../../../src/domain/validators/WorkoutValidator';
import { UserPreferences } from '../../../src/domain/models/User';
import { Workout, WorkoutPreferences } from '../../../src/domain/models/Workout';
import { Exercise } from '../../../src/domain/models/Exercise';

describe('UserPreferencesValidator', () => {
  let validator: UserPreferencesValidator;

  beforeEach(() => {
    validator = new UserPreferencesValidator();
  });

  const createValidPreferences = (): UserPreferences => ({
    units: { weight: 'kg', distance: 'km' },
    profile: {
      sex: 'M',
      experienceLevel: 'intermediate',
      goals: ['strength', 'endurance'],
    },
    restrictions: {
      excludedExercises: [],
      excludedEquipment: [],
      sensitiveZones: [],
    },
    notifications: {
      workoutReminders: true,
      achievements: true,
      weeklyProgress: true,
    },
  });

  describe('validatePreferences', () => {
    it('should return valid for correct preferences', () => {
      const preferences = createValidPreferences();
      const result = validator.validatePreferences(preferences);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return error for invalid weight unit', () => {
      const preferences = createValidPreferences();
      preferences.units.weight = 'pounds' as any;

      const result = validator.validatePreferences(preferences);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid weight unit. Must be "kg" or "lbs"');
    });

    it('should return error for invalid distance unit', () => {
      const preferences = createValidPreferences();
      preferences.units.distance = 'meters' as any;

      const result = validator.validatePreferences(preferences);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid distance unit. Must be "km" or "miles"');
    });

    it('should return error for invalid sex', () => {
      const preferences = createValidPreferences();
      preferences.profile.sex = 'X' as any;

      const result = validator.validatePreferences(preferences);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid sex value. Must be "M" or "F"');
    });

    it('should return error for invalid experience level', () => {
      const preferences = createValidPreferences();
      preferences.profile.experienceLevel = 'expert' as any;

      const result = validator.validatePreferences(preferences);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid experience level. Must be "beginner", "intermediate", or "advanced"');
    });

    it('should suggest setting experience level when not set', () => {
      const preferences = createValidPreferences();
      preferences.profile.experienceLevel = undefined;

      const result = validator.validatePreferences(preferences);

      expect(result.suggestions).toContain('Setting an experience level will help personalize your workouts');
    });

    it('should warn when no goals specified', () => {
      const preferences = createValidPreferences();
      preferences.profile.goals = [];

      const result = validator.validatePreferences(preferences);

      expect(result.warnings).toContain('No fitness goals specified');
    });

    it('should warn when too many goals', () => {
      const preferences = createValidPreferences();
      preferences.profile.goals = ['goal1', 'goal2', 'goal3', 'goal4', 'goal5', 'goal6'];

      const result = validator.validatePreferences(preferences);

      expect(result.warnings).toContain('Too many goals may dilute focus. Consider prioritizing 2-3 main goals');
    });

    it('should suggest periodization for conflicting goals', () => {
      const preferences = createValidPreferences();
      preferences.profile.goals = ['build strength', 'improve cardio endurance'];

      const result = validator.validatePreferences(preferences);

      expect(result.suggestions).toContain('Balancing strength and endurance goals. Consider periodization in your training');
    });

    it('should warn about high number of excluded exercises', () => {
      const preferences = createValidPreferences();
      preferences.restrictions.excludedExercises = Array(20).fill('exercise');

      const result = validator.validatePreferences(preferences);

      expect(result.warnings.some(w => w.includes('excluded exercises'))).toBe(true);
    });

    it('should warn about excluding bodyweight exercises', () => {
      const preferences = createValidPreferences();
      preferences.restrictions.excludedEquipment = ['bodyweight'];

      const result = validator.validatePreferences(preferences);

      expect(result.warnings).toContain('Excluding bodyweight exercises will eliminate many gymnastics movements');
    });

    it('should suggest consulting healthcare for multiple sensitive zones', () => {
      const preferences = createValidPreferences();
      preferences.restrictions.sensitiveZones = ['back', 'knee', 'shoulder', 'hip'];

      const result = validator.validatePreferences(preferences);

      expect(result.suggestions).toContain('Consider consulting with a healthcare provider about your restrictions');
    });

    it('should provide injury-specific suggestions', () => {
      const preferences = createValidPreferences();
      preferences.restrictions.injuries = ['lower back pain'];

      const result = validator.validatePreferences(preferences);

      expect(result.suggestions.some(s => s.includes('back injuries'))).toBe(true);
    });

    it('should warn when workout reminders are disabled', () => {
      const preferences = createValidPreferences();
      preferences.notifications.workoutReminders = false;

      const result = validator.validatePreferences(preferences);

      expect(result.warnings).toContain('Workout reminders are disabled. This may affect consistency');
    });
  });

  describe('validateRestrictionUpdate', () => {
    it('should suggest improvement when reducing restrictions', () => {
      const currentRestrictions = {
        excludedExercises: ['exercise1', 'exercise2'],
        excludedEquipment: [],
        sensitiveZones: [],
      };
      const newRestrictions = {
        excludedExercises: ['exercise1'],
      };

      const result = validator.validateRestrictionUpdate(currentRestrictions, newRestrictions);

      expect(result.suggestions).toContain('Great! Reducing restrictions will increase workout variety');
    });
  });

  describe('getRecommendations', () => {
    it('should provide beginner recommendations', () => {
      const preferences = createValidPreferences();
      preferences.profile.experienceLevel = 'beginner';

      const recommendations = validator.getRecommendations(preferences);

      expect(recommendations.some(r => r.includes('bodyweight'))).toBe(true);
      expect(recommendations.some(r => r.includes('form'))).toBe(true);
    });

    it('should provide advanced recommendations', () => {
      const preferences = createValidPreferences();
      preferences.profile.experienceLevel = 'advanced';

      const recommendations = validator.getRecommendations(preferences);

      expect(recommendations.some(r => r.includes('complex movements'))).toBe(true);
    });

    it('should provide weight loss recommendations', () => {
      const preferences = createValidPreferences();
      preferences.profile.goals = ['weight loss'];

      const recommendations = validator.getRecommendations(preferences);

      expect(recommendations.some(r => r.includes('AMRAP'))).toBe(true);
    });
  });
});

describe('WorkoutValidator', () => {
  let validator: WorkoutValidator;

  beforeEach(() => {
    validator = new WorkoutValidator();
  });

  const createValidWorkout = (): Workout => ({
    id: 'workout-1',
    type: 'AMRAP',
    exercises: [
      { id: 'ex1', name: 'Push-ups', category: 'gymnastics', reps: 10 },
      { id: 'ex2', name: 'Squats', category: 'weightlifting', reps: 15 },
      { id: 'ex3', name: 'Burpees', category: 'cardio', reps: 8 },
    ] as unknown as Exercise[],
    timeCap: 15,
    createdAt: new Date(),
  });

  const createValidExercise = (): Exercise => ({
    id: 'ex-1',
    name: 'Push-ups',
    category: 'gymnastics',
    demoUrl: 'https://example.com/pushups',
    reps: 10,
  } as unknown as Exercise);

  const createValidPreferences = (): WorkoutPreferences => ({
    wodType: 'AMRAP',
    excludedExercises: [],
    excludedMaterials: [],
    softOn: [],
  });

  describe('validateWorkout', () => {
    it('should return valid for correct workout', () => {
      const workout = createValidWorkout();
      const result = validator.validateWorkout(workout);

      expect(result.isValid).toBe(true);
    });

    it('should return error for workout without exercises', () => {
      const workout = createValidWorkout();
      workout.exercises = [];

      const result = validator.validateWorkout(workout);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('at least one exercise');
    });

    it('should warn for too many exercises', () => {
      const workout = createValidWorkout();
      workout.exercises = Array(8).fill({
        id: 'ex',
        name: 'Exercise',
        category: 'gymnastics',
      });

      const result = validator.validateWorkout(workout);

      expect(result.details?.warnings.some((w: string) => w.includes('exercises'))).toBe(true);
    });

    it('should return error for workout without time structure', () => {
      const workout = createValidWorkout();
      workout.timeCap = undefined;
      workout.rounds = undefined;

      const result = validator.validateWorkout(workout);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('time cap or rounds');
    });

    it('should warn for unreasonable time cap', () => {
      const workout = createValidWorkout();
      workout.timeCap = 60;

      const result = validator.validateWorkout(workout);

      expect(result.details?.warnings.some((w: string) => w.includes('too long'))).toBe(true);
    });

    it('should warn for lack of exercise variety', () => {
      const workout = createValidWorkout();
      workout.exercises = [
        { id: 'ex1', name: 'Push-ups', category: 'gymnastics', reps: 10 },
        { id: 'ex2', name: 'Pull-ups', category: 'gymnastics', reps: 10 },
      ] as unknown as Exercise[];

      const result = validator.validateWorkout(workout);

      expect(result.details?.warnings.some((w: string) => w.includes('variety'))).toBe(true);
    });
  });

  describe('validateExercise', () => {
    it('should return valid for correct exercise', () => {
      const exercise = createValidExercise();
      const result = validator.validateExercise(exercise);

      expect(result.isValid).toBe(true);
    });

    it('should return error for exercise without name', () => {
      const exercise = createValidExercise();
      exercise.name = '';

      const result = validator.validateExercise(exercise);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('name');
    });

    it('should warn for exercise without demo URL', () => {
      const exercise = createValidExercise();
      exercise.demoUrl = undefined;

      const result = validator.validateExercise(exercise);

      expect(result.details?.warnings.some((w: string) => w.includes('demonstration'))).toBe(true);
    });

    it('should warn for unreasonable reps', () => {
      const exercise = createValidExercise();
      exercise.reps = 100;

      const result = validator.validateExercise(exercise);

      expect(result.details?.warnings.some((w: string) => w.includes('too many'))).toBe(true);
    });

    it('should warn for unreasonable weight', () => {
      const exercise = createValidExercise();
      exercise.weight = 300;
      exercise.weightUnit = 'kg';

      const result = validator.validateExercise(exercise);

      expect(result.details?.warnings.some((w: string) => w.includes('too heavy'))).toBe(true);
    });
  });

  describe('validatePreferences', () => {
    it('should return valid for correct preferences', () => {
      const prefs = createValidPreferences();
      const result = validator.validatePreferences(prefs);

      expect(result.isValid).toBe(true);
    });

    it('should return error for invalid workout type', () => {
      const prefs = createValidPreferences();
      prefs.wodType = 'InvalidType' as any;

      const result = validator.validatePreferences(prefs);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('workout type');
    });

    it('should warn for too many excluded exercises', () => {
      const prefs = createValidPreferences();
      prefs.excludedExercises = Array(25).fill('exercise');

      const result = validator.validatePreferences(prefs);

      expect(result.details?.warnings.some((w: string) => w.includes('excluded exercises'))).toBe(true);
    });
  });

  describe('addRule methods', () => {
    it('should allow adding custom workout rules', () => {
      validator.addWorkoutRule({
        name: 'custom_rule',
        severity: 'error',
        validate: (workout) => ({
          isValid: workout.id !== 'invalid',
          message: 'Custom validation failed',
        }),
      });

      const invalidWorkout = createValidWorkout();
      invalidWorkout.id = 'invalid';

      const result = validator.validateWorkout(invalidWorkout);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Custom validation failed');
    });

    it('should allow adding custom exercise rules', () => {
      validator.addExerciseRule({
        name: 'custom_rule',
        severity: 'warning',
        validate: () => ({
          isValid: false,
          message: 'Custom exercise warning',
        }),
      });

      const exercise = createValidExercise();
      const result = validator.validateExercise(exercise);

      expect(result.details?.warnings).toContain('Custom exercise warning');
    });
  });
});
