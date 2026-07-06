import {
  getExerciseEditConfig,
  getValidEmomMinutes,
  validateEmomTimeCap,
  VALUE_CONSTRAINTS,
} from '../../../src/types/wodEditor';

describe('wodEditor types and utilities', () => {
  describe('getExerciseEditConfig', () => {
    it('should return correct config for weightlifting exercise', () => {
      const exercise = {
        reps: 10,
        weight: 60,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: true,
        hasWeight: true,
        hasCalories: false,
        hasDistance: false,
      });
    });

    it('should return correct config for gymnastics exercise', () => {
      const exercise = {
        reps: 8,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: true,
        hasWeight: false,
        hasCalories: false,
        hasDistance: false,
      });
    });

    it('should return correct config for cardio exercise with calories', () => {
      const exercise = {
        metric: 'cal',
        value: 20,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: true,
        hasDistance: false,
      });
    });

    it('should return correct config for cardio exercise with meters', () => {
      const exercise = {
        metric: 'meters',
        value: 400,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: false,
        hasDistance: true,
      });
    });

    it('should return correct config for cardio exercise with km metric', () => {
      const exercise = {
        metric: 'km',
        value: 5,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: false,
        hasDistance: true,
      });
    });

    it('should handle exercise with all properties', () => {
      const exercise = {
        reps: 10,
        weight: 60,
        metric: 'cal',
        value: 20,
      };

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: true,
        hasWeight: true,
        hasCalories: true,
        hasDistance: false,
      });
    });

    it('should handle empty exercise', () => {
      const exercise = {};

      const config = getExerciseEditConfig(exercise);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: false,
        hasDistance: false,
      });
    });

    it('should not detect calories if metric is set but value is undefined', () => {
      const exercise = {
        metric: 'cal',
      };

      const config = getExerciseEditConfig(exercise);

      expect(config.hasCalories).toBe(false);
    });

    it('should not detect distance if metric is set but value is undefined', () => {
      const exercise = {
        metric: 'meters',
      };

      const config = getExerciseEditConfig(exercise);

      expect(config.hasDistance).toBe(false);
    });
  });

  describe('getValidEmomMinutes', () => {
    it('should return valid multiples for 3 exercises', () => {
      const result = getValidEmomMinutes(3);

      // Default min is 6, max is 30
      expect(result).toEqual([6, 9, 12, 15, 18, 21, 24, 27, 30]);
    });

    it('should return valid multiples for 4 exercises', () => {
      const result = getValidEmomMinutes(4);

      expect(result).toEqual([8, 12, 16, 20, 24, 28]);
    });

    it('should return valid multiples for 5 exercises', () => {
      const result = getValidEmomMinutes(5);

      expect(result).toEqual([10, 15, 20, 25, 30]);
    });

    it('should respect custom min and max', () => {
      const result = getValidEmomMinutes(3, 9, 18);

      expect(result).toEqual([9, 12, 15, 18]);
    });

    it('should return empty array for 0 exercises', () => {
      const result = getValidEmomMinutes(0);

      expect(result).toEqual([]);
    });

    it('should return empty array for negative exercises', () => {
      const result = getValidEmomMinutes(-1);

      expect(result).toEqual([]);
    });

    it('should handle case where first multiple is above min', () => {
      const result = getValidEmomMinutes(7, 6, 30);

      // 7, 14, 21, 28 are valid
      expect(result).toEqual([7, 14, 21, 28]);
    });

    it('should return empty array if no valid multiples in range', () => {
      const result = getValidEmomMinutes(10, 6, 9);

      // 10 is the first multiple, but min is 6 and max is 9
      expect(result).toEqual([]);
    });
  });

  describe('validateEmomTimeCap', () => {
    it('should return valid for correct multiple', () => {
      const result = validateEmomTimeCap(12, 3);

      expect(result.isValid).toBe(true);
      expect(result.nearestValid).toBe(12);
      expect(result.validOptions).toContain(12);
    });

    it('should return invalid for incorrect multiple with nearest option', () => {
      const result = validateEmomTimeCap(14, 3);

      expect(result.isValid).toBe(false);
      expect(result.nearestValid).toBe(15); // 15 is closer than 12
    });

    it('should find nearest valid when between two options', () => {
      const result = validateEmomTimeCap(10, 3);

      expect(result.isValid).toBe(false);
      expect(result.nearestValid).toBe(9); // 9 is closer than 12
    });

    it('should handle timeCap below minimum', () => {
      const result = validateEmomTimeCap(4, 3, 6, 30);

      expect(result.isValid).toBe(false);
      expect(result.nearestValid).toBe(6); // First valid option
    });

    it('should handle timeCap above maximum', () => {
      const result = validateEmomTimeCap(35, 3, 6, 30);

      expect(result.isValid).toBe(false);
      expect(result.nearestValid).toBe(30); // Last valid option
    });

    it('should return valid options in result', () => {
      const result = validateEmomTimeCap(12, 4, 6, 30);

      expect(result.validOptions).toEqual([8, 12, 16, 20, 24, 28]);
    });

    it('should handle edge case with exact boundary', () => {
      const result = validateEmomTimeCap(30, 3);

      expect(result.isValid).toBe(true);
      expect(result.nearestValid).toBe(30);
    });

    it('should handle single exercise (every minute valid)', () => {
      const result = validateEmomTimeCap(7, 1, 5, 10);

      expect(result.isValid).toBe(true);
      expect(result.validOptions).toEqual([5, 6, 7, 8, 9, 10]);
    });
  });

  describe('VALUE_CONSTRAINTS', () => {
    it('should have correct reps constraints', () => {
      expect(VALUE_CONSTRAINTS.reps).toEqual({
        min: 1,
        max: 100,
        step: 1,
      });
    });

    it('should have correct weight constraints', () => {
      expect(VALUE_CONSTRAINTS.weight).toEqual({
        min: 0,
        max: 500,
        step: 2.5,
      });
    });

    it('should have correct calories constraints', () => {
      expect(VALUE_CONSTRAINTS.calories).toEqual({
        min: 1,
        max: 100,
        step: 1,
      });
    });

    it('should have correct distance constraints', () => {
      expect(VALUE_CONSTRAINTS.distance).toEqual({
        min: 50,
        max: 5000,
        step: 50,
      });
    });

    it('should have correct timeCap constraints', () => {
      expect(VALUE_CONSTRAINTS.timeCap).toEqual({
        min: 5,
        max: 30,
        step: 1,
      });
    });

    it('should have correct rounds constraints', () => {
      expect(VALUE_CONSTRAINTS.rounds).toEqual({
        min: 1,
        max: 10,
        step: 1,
      });
    });

    it('should have all expected constraint types', () => {
      const expectedTypes = ['reps', 'weight', 'calories', 'distance', 'timeCap', 'rounds'];

      expectedTypes.forEach((type) => {
        expect(VALUE_CONSTRAINTS[type as keyof typeof VALUE_CONSTRAINTS]).toBeDefined();
      });
    });
  });
});
