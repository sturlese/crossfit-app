import { WorkoutValidator } from '../../../../src/domain/validators/WorkoutValidator';
import { Workout, WorkoutPreferences } from '../../../../src/domain/models/Workout';
import { Exercise } from '../../../../src/domain/models/Exercise';

describe('WorkoutValidator', () => {
  let validator: WorkoutValidator;

  beforeEach(() => {
    validator = new WorkoutValidator();
  });

  describe('validateWorkout', () => {
    const createValidWorkout = (overrides: Partial<Workout> = {}): Workout => ({
      exercises: [
        { name: 'Push-ups', category: 'gymnastics', reps: 10 } as Exercise,
        { name: 'Squats', category: 'weightlifting', reps: 15 } as Exercise,
        { name: 'Running', category: 'cardio', distance: 400, distanceUnit: 'meters' } as unknown as Exercise,
      ],
      timeCap: 15,
      ...overrides,
    } as Workout);

    it('should validate a proper workout', () => {
      const result = validator.validateWorkout(createValidWorkout());
      expect(result.isValid).toBe(true);
    });

    it('should fail when workout has no exercises', () => {
      const result = validator.validateWorkout(createValidWorkout({ exercises: [] }));
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('at least one exercise');
    });

    it('should warn when time cap is too short', () => {
      const result = validator.validateWorkout(createValidWorkout({ timeCap: 3 }));
      expect(result.details.warnings.join(' ')).toContain('too short');
    });

    it('should warn when time cap is too long', () => {
      const result = validator.validateWorkout(createValidWorkout({ timeCap: 60 }));
      expect(result.details.warnings.join(' ')).toContain('too long');
    });

    it('should warn when rounds is too few', () => {
      const result = validator.validateWorkout(createValidWorkout({ timeCap: undefined, rounds: 1 }));
      expect(result.details.warnings.join(' ')).toContain('too few');
    });

    it('should warn when rounds is too many', () => {
      const result = validator.validateWorkout(createValidWorkout({ timeCap: undefined, rounds: 10 }));
      expect(result.details.warnings.join(' ')).toContain('too many');
    });

    it('should fail when neither time cap nor rounds is specified', () => {
      const result = validator.validateWorkout(createValidWorkout({ timeCap: undefined, rounds: undefined }));
      expect(result.isValid).toBe(false);
    });

    it('should warn when exercise variety is low', () => {
      const result = validator.validateWorkout(createValidWorkout({
        exercises: [
          { name: 'Push-ups', category: 'gymnastics' } as Exercise,
          { name: 'Pull-ups', category: 'gymnastics' } as Exercise,
        ],
      }));
      expect(result.details.warnings.join(' ')).toContain('multiple categories');
    });
  });

  describe('validateExercise', () => {
    it('should validate a proper exercise', () => {
      const exercise = { name: 'Push-ups', category: 'gymnastics', demoUrl: 'https://example.com/demo', reps: 10 } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.isValid).toBe(true);
    });

    it('should fail when exercise has no name', () => {
      const exercise = { name: '', category: 'gymnastics' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('must have a name');
    });

    it('should warn when demo URL is missing', () => {
      const exercise = { name: 'Push-ups', category: 'gymnastics' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('demonstration URL');
    });

    it('should warn when reps are unreasonable', () => {
      const exercise = { name: 'Push-ups', reps: 1 } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('reps');
    });

    it('should warn when weight is unreasonable', () => {
      const exercise = { name: 'Deadlift', weight: 300, weightUnit: 'kg' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('heavy');
    });

    it('should warn when distance is unreasonable (meters)', () => {
      const exercise = { name: 'Run', distance: 10000, distanceUnit: 'meters' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('long');
    });

    it('should warn when distance is unreasonable (km)', () => {
      const exercise = { name: 'Run', distance: 10, distanceUnit: 'km' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('long');
    });

    it('should warn when distance is unreasonable (miles)', () => {
      const exercise = { name: 'Run', distance: 5, distanceUnit: 'miles' } as Exercise;
      const result = validator.validateExercise(exercise);
      expect(result.details.warnings.join(' ')).toContain('long');
    });
  });

  describe('validatePreferences', () => {
    it('should validate correct preferences', () => {
      const prefs = { wodType: 'AMRAP', excludedExercises: [], excludedMaterials: [], softOn: [] } as WorkoutPreferences;
      const result = validator.validatePreferences(prefs);
      expect(result.isValid).toBe(true);
    });

    it('should fail with invalid workout type', () => {
      const prefs = { wodType: 'INVALID', excludedExercises: [], excludedMaterials: [], softOn: [] } as unknown as WorkoutPreferences;
      const result = validator.validatePreferences(prefs);
      expect(result.isValid).toBe(false);
    });

    it('should warn when too many exercises are excluded', () => {
      const prefs = { wodType: 'AMRAP', excludedExercises: Array(25).fill('ex'), excludedMaterials: [], softOn: [] } as WorkoutPreferences;
      const result = validator.validatePreferences(prefs);
      expect(result.details.warnings.join(' ')).toContain('excluded exercises');
    });

    it('should warn when too many materials are excluded', () => {
      const prefs = { wodType: 'AMRAP', excludedExercises: [], excludedMaterials: Array(6).fill('mat'), softOn: [] } as WorkoutPreferences;
      const result = validator.validatePreferences(prefs);
      expect(result.details.warnings.join(' ')).toContain('equipment');
    });
  });

  describe('custom rules', () => {
    it('should allow adding custom workout rules', () => {
      validator.addWorkoutRule({
        name: 'custom_rule',
        severity: 'error',
        validate: () => ({ isValid: false, message: 'Custom error' }),
      });
      const result = validator.validateWorkout({ exercises: [{ name: 'Test', category: 'a' } as unknown as Exercise], timeCap: 15 } as Workout);
      expect(result.message).toContain('Custom error');
    });

    it('should allow adding custom exercise rules', () => {
      validator.addExerciseRule({
        name: 'custom_rule',
        severity: 'error',
        validate: () => ({ isValid: false, message: 'Custom exercise error' }),
      });
      const result = validator.validateExercise({ name: 'Test' } as Exercise);
      expect(result.message).toContain('Custom exercise error');
    });

    it('should allow adding custom preferences rules', () => {
      validator.addPreferencesRule({
        name: 'custom_rule',
        severity: 'error',
        validate: () => ({ isValid: false, message: 'Custom prefs error' }),
      });
      const result = validator.validatePreferences({ wodType: 'AMRAP', excludedExercises: [], excludedMaterials: [], softOn: [] } as WorkoutPreferences);
      expect(result.message).toContain('Custom prefs error');
    });
  });
});
