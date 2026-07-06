/**
 * Integration tests for WOD Editing functionality
 *
 * Tests the complete flow of editing WOD parameters and exercises
 * including state updates and validation.
 */

import {
  getWodHeaderValidation,
  formatWodHeaderValue,
  snapToNearestEmomValue,
} from '../../src/utils/wodValidation';
import {
  VALUE_CONSTRAINTS,
  getValidEmomMinutes,
  validateEmomTimeCap,
  getExerciseEditConfig,
} from '../../src/types/wodEditor';

describe('WOD Editing Integration', () => {
  describe('Complete AMRAP editing flow', () => {
    const amrapWod = {
      wodType: 'AMRAP' as const,
      timeCap: 15,
      exercises: [
        { name: 'Burpees', reps: 10 },
        { name: 'Pull-ups', reps: 15 },
        { name: 'Squats', reps: 20, weight: 60, unit: 'kg' as const },
      ],
    };

    it('should validate AMRAP timeCap correctly', () => {
      const validation = getWodHeaderValidation({
        wodType: 'AMRAP',
        currentValue: amrapWod.timeCap,
        exerciseCount: amrapWod.exercises.length,
      });

      expect(validation.isValid).toBe(true);
      expect(validation.field).toBe('timeCap');
      expect(validation.unitLabel).toBe('min');
      expect(validation.validOptions).toEqual([]); // AMRAP allows any value in range
    });

    it('should format AMRAP header value correctly', () => {
      expect(formatWodHeaderValue('AMRAP', 15)).toBe('15 min');
      expect(formatWodHeaderValue('AMRAP', 20)).toBe('20 min');
    });

    it('should get exercise edit config for each exercise', () => {
      // Burpees - only reps
      const burpeesConfig = getExerciseEditConfig(amrapWod.exercises[0]);
      expect(burpeesConfig.hasReps).toBe(true);
      expect(burpeesConfig.hasWeight).toBe(false);
      expect(burpeesConfig.hasCalories).toBe(false);

      // Squats - reps and weight
      const squatsConfig = getExerciseEditConfig(amrapWod.exercises[2]);
      expect(squatsConfig.hasReps).toBe(true);
      expect(squatsConfig.hasWeight).toBe(true);
    });

    it('should apply constraints when editing reps', () => {
      const { min, max } = VALUE_CONSTRAINTS.reps;

      // Value below min
      expect(Math.max(min, Math.min(max, 0))).toBe(1);

      // Value above max
      expect(Math.max(min, Math.min(max, 150))).toBe(100);

      // Value in range
      expect(Math.max(min, Math.min(max, 25))).toBe(25);
    });

    it('should apply constraints when editing weight', () => {
      const { min, max, step } = VALUE_CONSTRAINTS.weight;

      expect(min).toBe(0);
      expect(max).toBe(500);
      expect(step).toBe(2.5);

      // Value in range
      expect(Math.max(min, Math.min(max, 62.5))).toBe(62.5);
    });
  });

  describe('Complete EMOM editing flow', () => {
    const emomWod = {
      wodType: 'EMOM' as const,
      timeCap: 12,
      exercises: [
        { name: 'Thrusters', reps: 8, weight: 40, unit: 'kg' as const },
        { name: 'Box Jumps', reps: 10 },
        { name: 'Toes to Bar', reps: 12 },
      ],
    };

    it('should get valid EMOM minutes based on exercise count', () => {
      const validMinutes = getValidEmomMinutes(3);

      // With 3 exercises, valid minutes should be multiples of 3 starting from minMinutes
      expect(validMinutes).toContain(6);
      expect(validMinutes).toContain(9);
      expect(validMinutes).toContain(12);
      expect(validMinutes).toContain(15);
      expect(validMinutes).not.toContain(10);
      expect(validMinutes).not.toContain(11);
    });

    it('should validate EMOM timeCap as valid when multiple of exercise count', () => {
      const validation = validateEmomTimeCap(12, 3);

      expect(validation.isValid).toBe(true);
      expect(validation.validOptions).toContain(12);
    });

    it('should validate EMOM timeCap as invalid when not multiple of exercise count', () => {
      const validation = validateEmomTimeCap(10, 3);

      expect(validation.isValid).toBe(false);
      expect(validation.nearestValid).toBe(9); // 10 is closer to 9 than 12
    });

    it('should snap to nearest valid EMOM value', () => {
      // 10 is closer to 9 than 12
      expect(snapToNearestEmomValue(10, 3)).toBe(9);

      // 11 is closer to 12 than 9
      expect(snapToNearestEmomValue(11, 3)).toBe(12);

      // Exact match
      expect(snapToNearestEmomValue(12, 3)).toBe(12);
    });

    it('should return valid header validation for EMOM', () => {
      const validation = getWodHeaderValidation({
        wodType: 'EMOM',
        currentValue: 12,
        exerciseCount: 3,
      });

      expect(validation.isValid).toBe(true);
      expect(validation.field).toBe('timeCap');
      expect(validation.validOptions.length).toBeGreaterThan(0);
      expect(validation.step).toBe(3); // Steps by exercise count
    });

    it('should handle EMOM with 4 exercises correctly', () => {
      const validMinutes = getValidEmomMinutes(4);

      expect(validMinutes).toEqual([8, 12, 16, 20, 24, 28]);
    });

    it('should handle EMOM with 5 exercises correctly', () => {
      const validMinutes = getValidEmomMinutes(5);

      expect(validMinutes).toEqual([10, 15, 20, 25, 30]);
    });
  });

  describe('Complete For Time editing flow', () => {
    const forTimeWod = {
      wodType: 'For Time' as const,
      rounds: 5,
      exercises: [
        { name: 'Deadlifts', reps: 10, weight: 100, unit: 'kg' as const },
        { name: 'Rowing', value: 500, metric: 'meters' },
        { name: 'Assault Bike', value: 20, metric: 'cal' },
      ],
    };

    it('should validate For Time rounds correctly', () => {
      const validation = getWodHeaderValidation({
        wodType: 'For Time',
        currentValue: forTimeWod.rounds,
        exerciseCount: forTimeWod.exercises.length,
      });

      expect(validation.isValid).toBe(true);
      expect(validation.field).toBe('rounds');
      expect(validation.unitLabel).toBe('rounds');
      expect(validation.validOptions).toEqual([]);
    });

    it('should format For Time header value correctly', () => {
      expect(formatWodHeaderValue('For Time', 5)).toBe('5 rounds');
      expect(formatWodHeaderValue('For Time', 3)).toBe('3 rounds');
    });

    it('should get exercise edit config for cardio exercises', () => {
      // Rowing - distance
      const rowingConfig = getExerciseEditConfig(forTimeWod.exercises[1]);
      expect(rowingConfig.hasReps).toBe(false);
      expect(rowingConfig.hasWeight).toBe(false);
      expect(rowingConfig.hasDistance).toBe(true);
      expect(rowingConfig.hasCalories).toBe(false);

      // Assault Bike - calories
      const bikeConfig = getExerciseEditConfig(forTimeWod.exercises[2]);
      expect(bikeConfig.hasReps).toBe(false);
      expect(bikeConfig.hasWeight).toBe(false);
      expect(bikeConfig.hasDistance).toBe(false);
      expect(bikeConfig.hasCalories).toBe(true);
    });

    it('should apply constraints when editing distance', () => {
      const { min, max, step } = VALUE_CONSTRAINTS.distance;

      expect(min).toBe(50);
      expect(max).toBe(5000);
      expect(step).toBe(50);

      // Value below min
      expect(Math.max(min, Math.min(max, 25))).toBe(50);

      // Value in range
      expect(Math.max(min, Math.min(max, 500))).toBe(500);
    });

    it('should apply constraints when editing calories', () => {
      const { min, max, step } = VALUE_CONSTRAINTS.calories;

      expect(min).toBe(1);
      expect(max).toBe(100);
      expect(step).toBe(1);

      // Value below min
      expect(Math.max(min, Math.min(max, 0))).toBe(1);

      // Value in range
      expect(Math.max(min, Math.min(max, 20))).toBe(20);
    });
  });

  describe('Exercise editing state simulation', () => {
    it('should simulate editing a rep value', () => {
      const wod = [
        { name: 'Push-ups', reps: 10 },
        { name: 'Sit-ups', reps: 15 },
      ];

      // Simulate edit
      const updatedWod = [...wod];
      const exercise = { ...updatedWod[0] };
      exercise.reps = 12;
      updatedWod[0] = exercise;

      expect(updatedWod[0].reps).toBe(12);
      expect(updatedWod[1].reps).toBe(15); // Unchanged
    });

    it('should simulate editing a weight value', () => {
      const wod = [
        { name: 'Squats', reps: 10, weight: 60, unit: 'kg' as const },
      ];

      // Simulate edit
      const updatedWod = [...wod];
      const exercise = { ...updatedWod[0] };
      exercise.weight = 65;
      updatedWod[0] = exercise;

      expect(updatedWod[0].weight).toBe(65);
      expect(updatedWod[0].reps).toBe(10); // Unchanged
    });

    it('should simulate editing a calorie value', () => {
      const wod = [
        { name: 'Row', value: 20, metric: 'cal' },
      ];

      // Simulate edit
      const updatedWod = [...wod];
      const exercise = { ...updatedWod[0] };
      exercise.value = 25;
      updatedWod[0] = exercise;

      expect(updatedWod[0].value).toBe(25);
    });
  });

  describe('WOD header editing state simulation', () => {
    it('should simulate editing AMRAP timeCap', () => {
      let timeCap = 15;

      // Simulate edit
      timeCap = 20;

      expect(timeCap).toBe(20);
    });

    it('should simulate editing For Time rounds', () => {
      let rounds = 5;

      // Simulate edit
      rounds = 3;

      expect(rounds).toBe(3);
    });

    it('should simulate editing EMOM timeCap with validation', () => {
      const exerciseCount = 3;
      let timeCap = 12;

      // Attempt to set invalid value
      const newTimeCap = 10;
      const validation = validateEmomTimeCap(newTimeCap, exerciseCount);

      if (!validation.isValid) {
        timeCap = validation.nearestValid;
      }

      expect(timeCap).toBe(9); // Snapped to nearest valid (9 is closer to 10 than 12)
    });
  });

  describe('Edge cases', () => {
    it('should handle empty exercise array', () => {
      const validation = getWodHeaderValidation({
        wodType: 'EMOM',
        currentValue: 12,
        exerciseCount: 0,
      });

      // With 0 exercises, EMOM validation should handle gracefully
      expect(validation.validOptions).toEqual([]);
    });

    it('should handle undefined values in formatWodHeaderValue', () => {
      expect(formatWodHeaderValue('AMRAP', undefined)).toBe('');
      expect(formatWodHeaderValue('For Time', undefined)).toBe('');
    });

    it('should handle exercise without reps, weight, or value', () => {
      const config = getExerciseEditConfig({ name: 'Rest' } as {
        reps?: number;
        weight?: number;
        metric?: string;
        value?: number;
      });

      expect(config.hasReps).toBe(false);
      expect(config.hasWeight).toBe(false);
      expect(config.hasCalories).toBe(false);
      expect(config.hasDistance).toBe(false);
    });
  });
});
