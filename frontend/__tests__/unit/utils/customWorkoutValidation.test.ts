import {
  validateCustomWorkout,
  validateEmomWorkout,
  validateExercise,
  generateDefaultWorkoutName,
  hasMinimumData,
  getEmomRounds,
  isValidEmomTime,
  suggestEmomTimes,
} from '../../../src/utils/customWorkoutValidation';
import { CreateCustomWorkoutExerciseInput } from '../../../src/types/customWorkout';

describe('customWorkoutValidation', () => {
  const validWeightliftingExercise: CreateCustomWorkoutExerciseInput = {
    exerciseName: 'Back Squat',
    exerciseTag: 'weightlifting',
    orderIndex: 0,
    reps: 10,
    weight: 60,
    unit: 'kg',
  };

  const validGymnasticsExercise: CreateCustomWorkoutExerciseInput = {
    exerciseName: 'Pull-ups',
    exerciseTag: 'gymnastics',
    orderIndex: 1,
    reps: 15,
  };

  const validCardioExercise: CreateCustomWorkoutExerciseInput = {
    exerciseName: 'Rowing',
    exerciseTag: 'monostructural',
    orderIndex: 2,
    value: 20,
    metric: 'cal',
  };

  describe('validateCustomWorkout', () => {
    it('should return valid for a correct AMRAP workout', () => {
      const result = validateCustomWorkout('AMRAP', 12, 1, [
        validWeightliftingExercise,
        validGymnasticsExercise,
      ]);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return valid for a correct For Time workout', () => {
      const result = validateCustomWorkout('For Time', 15, 3, [
        validWeightliftingExercise,
      ]);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return valid for a correct EMOM workout', () => {
      const result = validateCustomWorkout('EMOM', 12, 1, [
        validWeightliftingExercise,
        validGymnasticsExercise,
        validCardioExercise,
      ]);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return error when no exercises', () => {
      const result = validateCustomWorkout('AMRAP', 12, 1, []);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'EXERCISES_REQUIRED')).toBe(true);
    });

    it('should return error when time cap is 0', () => {
      const result = validateCustomWorkout('AMRAP', 0, 1, [validWeightliftingExercise]);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'INVALID_TIME_CAP')).toBe(true);
    });

    it('should return error when rounds is 0 for ForTime', () => {
      const result = validateCustomWorkout('For Time', 15, 0, [validWeightliftingExercise]);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'INVALID_ROUNDS')).toBe(true);
    });

    it('should return error for invalid EMOM time', () => {
      const result = validateCustomWorkout('EMOM', 10, 1, [
        validWeightliftingExercise,
        validGymnasticsExercise,
        validCardioExercise,
      ]);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'EMOM_TIME_NOT_DIVISIBLE')).toBe(true);
    });
  });

  describe('validateEmomWorkout', () => {
    it('should return no errors for valid EMOM', () => {
      const result = validateEmomWorkout(12, [
        validWeightliftingExercise,
        validGymnasticsExercise,
        validCardioExercise,
      ]);
      expect(result).toHaveLength(0);
    });

    it('should return error when time is not divisible by exercise count', () => {
      const result = validateEmomWorkout(10, [
        validWeightliftingExercise,
        validGymnasticsExercise,
        validCardioExercise,
      ]);
      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('EMOM_TIME_NOT_DIVISIBLE');
    });

    it('should return no errors for empty exercises', () => {
      const result = validateEmomWorkout(12, []);
      expect(result).toHaveLength(0);
    });
  });

  describe('validateExercise', () => {
    it('should return no errors for valid weightlifting exercise', () => {
      const result = validateExercise(validWeightliftingExercise, 0);
      expect(result).toHaveLength(0);
    });

    it('should return no errors for valid gymnastics exercise', () => {
      const result = validateExercise(validGymnasticsExercise, 0);
      expect(result).toHaveLength(0);
    });

    it('should return no errors for valid cardio exercise', () => {
      const result = validateExercise(validCardioExercise, 0);
      expect(result).toHaveLength(0);
    });

    it('should return error for empty exercise name', () => {
      const exercise = { ...validWeightliftingExercise, exerciseName: '' };
      const result = validateExercise(exercise, 0);
      expect(result.some((e) => e.code === 'EXERCISE_NAME_REQUIRED')).toBe(true);
    });

    it('should return error for missing reps in weightlifting', () => {
      const exercise = { ...validWeightliftingExercise, reps: 0 };
      const result = validateExercise(exercise, 0);
      expect(result.some((e) => e.code === 'INVALID_REPS')).toBe(true);
    });

    it('should return error for missing value in cardio', () => {
      const exercise = { ...validCardioExercise, value: 0 };
      const result = validateExercise(exercise, 0);
      expect(result.some((e) => e.code === 'INVALID_VALUE')).toBe(true);
    });

    it('should return error for missing metric in cardio', () => {
      const exercise = { ...validCardioExercise, metric: undefined };
      const result = validateExercise(exercise, 0);
      expect(result.some((e) => e.code === 'METRIC_REQUIRED')).toBe(true);
    });

    it('should return error for negative weight', () => {
      const exercise = { ...validWeightliftingExercise, weight: -10 };
      const result = validateExercise(exercise, 0);
      expect(result.some((e) => e.code === 'INVALID_WEIGHT')).toBe(true);
    });
  });

  describe('generateDefaultWorkoutName', () => {
    it('should generate AMRAP name correctly', () => {
      const name = generateDefaultWorkoutName('AMRAP', 12, 1, [
        validWeightliftingExercise,
        validGymnasticsExercise,
      ]);
      expect(name).toContain('AMRAP');
      expect(name).toContain('12min');
      expect(name).toContain('Back Squat');
    });

    it('should generate EMOM name correctly', () => {
      const name = generateDefaultWorkoutName('EMOM', 15, 1, [validWeightliftingExercise]);
      expect(name).toContain('EMOM');
      expect(name).toContain('15min');
    });

    it('should generate For Time name correctly', () => {
      const name = generateDefaultWorkoutName('For Time', 20, 5, [
        validWeightliftingExercise,
      ]);
      expect(name).toContain('FOR TIME');
      expect(name).toContain('5R');
    });

    it('should add suffix when more than 3 exercises', () => {
      const exercises = [
        validWeightliftingExercise,
        validGymnasticsExercise,
        validCardioExercise,
        { ...validWeightliftingExercise, exerciseName: 'Deadlift', orderIndex: 3 },
      ];
      const name = generateDefaultWorkoutName('AMRAP', 12, 1, exercises);
      expect(name).toContain('+1');
    });
  });

  describe('hasMinimumData', () => {
    it('should return true when has exercises and time cap', () => {
      expect(hasMinimumData([validWeightliftingExercise], 12)).toBe(true);
    });

    it('should return false when no exercises', () => {
      expect(hasMinimumData([], 12)).toBe(false);
    });

    it('should return false when time cap is 0', () => {
      expect(hasMinimumData([validWeightliftingExercise], 0)).toBe(false);
    });
  });

  describe('getEmomRounds', () => {
    it('should calculate EMOM rounds correctly', () => {
      expect(getEmomRounds(12, 3)).toBe(4);
      expect(getEmomRounds(15, 5)).toBe(3);
      expect(getEmomRounds(20, 4)).toBe(5);
    });

    it('should return 0 when no exercises', () => {
      expect(getEmomRounds(12, 0)).toBe(0);
    });
  });

  describe('isValidEmomTime', () => {
    it('should return true for valid EMOM times', () => {
      expect(isValidEmomTime(12, 3)).toBe(true);
      expect(isValidEmomTime(12, 4)).toBe(true);
      expect(isValidEmomTime(12, 6)).toBe(true);
    });

    it('should return false for invalid EMOM times', () => {
      expect(isValidEmomTime(10, 3)).toBe(false);
      expect(isValidEmomTime(11, 4)).toBe(false);
    });

    it('should return false when no exercises', () => {
      expect(isValidEmomTime(12, 0)).toBe(false);
    });
  });

  describe('suggestEmomTimes', () => {
    it('should suggest valid times for exercise count', () => {
      const suggestions = suggestEmomTimes(3, 20);
      expect(suggestions).toEqual([3, 6, 9, 12, 15, 18]);
    });

    it('should return empty array for 0 exercises', () => {
      expect(suggestEmomTimes(0)).toEqual([]);
    });

    it('should respect max minutes', () => {
      const suggestions = suggestEmomTimes(5, 15);
      expect(suggestions).toEqual([5, 10, 15]);
    });
  });
});
