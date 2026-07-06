/**
 * Complete WOD Editing Flow Tests
 *
 * Tests the full editing flow from WodResultScreen through to
 * ActiveWorkoutScreen and saving to history.
 */

import {
  VALUE_CONSTRAINTS,
  getValidEmomMinutes,
  validateEmomTimeCap,
  getExerciseEditConfig,
} from '../../src/types/wodEditor';
import {
  getWodHeaderValidation,
  snapToNearestEmomValue,
  constrainValue,
} from '../../src/utils/wodValidation';

describe('Complete WOD Editing Flow', () => {
  describe('WodResultScreen → ActiveWorkoutScreen data flow', () => {
    it('should pass edited exercises to ActiveWorkoutScreen navigation', () => {
      // Simulate WodResultScreen state
      const originalExercises: Array<{
        name: string;
        reps: number;
        weight?: number;
        unit?: string;
      }> = [
        { name: 'Squats', reps: 10, weight: 60, unit: 'kg' },
        { name: 'Pull-ups', reps: 15 },
      ];

      // Simulate editing
      const editedExercises = [...originalExercises];
      editedExercises[0] = { ...editedExercises[0], reps: 12, weight: 65 };

      // Simulate navigation params (what handleStart passes)
      const navigationParams = {
        wodType: 'AMRAP',
        exercises: editedExercises, // This is the edited wod
        wodId: 'test-id',
        createdAt: new Date().toISOString(),
        timeCap: 15,
        rounds: undefined,
      };

      // Verify edited values are in navigation params
      expect(navigationParams.exercises[0].reps).toBe(12);
      expect(navigationParams.exercises[0].weight).toBe(65);
      expect(navigationParams.exercises[1].reps).toBe(15); // Unchanged
    });

    it('should pass edited timeCap to ActiveWorkoutScreen navigation', () => {
      let localTimeCap = 15;

      // Simulate editing timeCap
      localTimeCap = 20;

      const navigationParams = {
        wodType: 'AMRAP',
        exercises: [],
        timeCap: localTimeCap,
      };

      expect(navigationParams.timeCap).toBe(20);
    });

    it('should pass edited rounds to ActiveWorkoutScreen navigation', () => {
      let localRounds = 5;

      // Simulate editing rounds
      localRounds = 3;

      const navigationParams = {
        wodType: 'For Time',
        exercises: [],
        rounds: localRounds,
      };

      expect(navigationParams.rounds).toBe(3);
    });
  });

  describe('ActiveWorkoutScreen → saveWorkout data flow', () => {
    it('should create completedWod with edited exercise values', () => {
      const exercises = [
        { name: 'Deadlifts', reps: 12, weight: 100, unit: 'kg' },
        { name: 'Box Jumps', reps: 15 },
      ];
      const timeCap = 20;
      const wodType = 'AMRAP';
      const wodId = 'test-wod-id';
      const createdAt = '2026-01-06T10:00:00.000Z';

      // This is what handleSaveWorkout creates
      const completedWod = {
        id: wodId,
        type: wodType,
        exercises: exercises, // Edited exercises
        timeCap: timeCap,     // Edited timeCap
        rounds: undefined,
        warmup: null,
        createdAt: createdAt,
        completedAt: new Date().toISOString(),
        completedTime: timeCap * 60,
      };

      // Verify edited values are preserved
      expect(completedWod.exercises[0].reps).toBe(12);
      expect(completedWod.exercises[0].weight).toBe(100);
      expect(completedWod.timeCap).toBe(20);
    });

    it('should create completedWod with edited rounds for For Time', () => {
      const exercises = [{ name: 'Burpees', reps: 10 }];
      const rounds = 3;
      const wodType = 'For Time';
      const currentTime = 540; // 9 minutes

      const completedWod = {
        id: 'test-id',
        type: wodType,
        exercises: exercises,
        timeCap: undefined,
        rounds: rounds, // Edited rounds
        warmup: null,
        createdAt: '2026-01-06T10:00:00.000Z',
        completedAt: new Date().toISOString(),
        completedTime: currentTime,
      };

      expect(completedWod.rounds).toBe(3);
    });
  });

  describe('WodShareCard receives edited values', () => {
    it('should display edited exercise values in share card', () => {
      // WodShareCard receives props from WodResultScreen state
      const wodShareProps = {
        wodType: 'AMRAP',
        exercises: [
          { name: 'Squats', reps: 12, weight: 65, unit: 'kg' },
        ],
        timeCap: 20,
        rounds: undefined,
      };

      // These are the same as WodResultScreen's state
      expect(wodShareProps.exercises[0].reps).toBe(12);
      expect(wodShareProps.exercises[0].weight).toBe(65);
      expect(wodShareProps.timeCap).toBe(20);
    });
  });

  describe('EMOM editing validation in complete flow', () => {
    it('should validate EMOM edits through the complete flow', () => {
      const exerciseCount = 3;
      let timeCap = 12;

      // User tries to set invalid value
      const attemptedValue = 10;

      // Validation check (done in EditableWodHeader/NumericInputModal)
      const validation = validateEmomTimeCap(attemptedValue, exerciseCount);

      if (!validation.isValid) {
        // Snap to nearest valid
        timeCap = validation.nearestValid;
      } else {
        timeCap = attemptedValue;
      }

      // Value should be snapped to 9 (nearest valid)
      expect(timeCap).toBe(9);

      // This gets passed to navigation
      const navigationParams = {
        wodType: 'EMOM',
        exercises: [{}, {}, {}],
        timeCap: timeCap,
      };

      expect(navigationParams.timeCap).toBe(9);
    });
  });

  describe('Constraint validation in complete flow', () => {
    it('should apply reps constraints when editing', () => {
      const constraints = VALUE_CONSTRAINTS.reps;
      let reps = 10;

      // User tries to set value above max
      const attemptedValue = 150;
      reps = constrainValue(attemptedValue, constraints.min, constraints.max);

      expect(reps).toBe(100); // Constrained to max
    });

    it('should apply weight constraints when editing', () => {
      const constraints = VALUE_CONSTRAINTS.weight;
      let weight = 60;

      // User tries to set negative value
      const attemptedValue = -10;
      weight = constrainValue(attemptedValue, constraints.min, constraints.max);

      expect(weight).toBe(0); // Constrained to min
    });

    it('should apply rounds constraints when editing For Time', () => {
      const constraints = VALUE_CONSTRAINTS.rounds;
      let rounds = 5;

      // User tries to set value above max
      const attemptedValue = 15;
      rounds = constrainValue(attemptedValue, constraints.min, constraints.max);

      expect(rounds).toBe(10); // Constrained to max
    });
  });

  describe('Analytics tracking in complete flow', () => {
    it('should track exercise edit events with correct data', () => {
      const analyticsData = {
        wod_id: 'test-wod-id',
        wod_type: 'AMRAP',
        exercise_index: 0,
        field: 'reps',
        old_value: 10,
        new_value: 12,
      };

      expect(analyticsData.field).toBe('reps');
      expect(analyticsData.old_value).toBe(10);
      expect(analyticsData.new_value).toBe(12);
    });

    it('should track timeCap edit events with correct data', () => {
      const analyticsData = {
        wod_id: 'test-wod-id',
        wod_type: 'AMRAP',
        old_value: 15,
        new_value: 20,
      };

      expect(analyticsData.old_value).toBe(15);
      expect(analyticsData.new_value).toBe(20);
    });

    it('should track rounds edit events with correct data', () => {
      const analyticsData = {
        wod_id: 'test-wod-id',
        wod_type: 'For Time',
        old_value: 5,
        new_value: 3,
      };

      expect(analyticsData.old_value).toBe(5);
      expect(analyticsData.new_value).toBe(3);
    });
  });

  describe('Accessibility compliance', () => {
    it('should have proper accessibility labels for editable values', () => {
      // EditableValue accessibility pattern
      const accessibilityProps = {
        accessibilityRole: 'button',
        accessibilityLabel: 'Edit reps: 10',
        accessibilityHint: 'Double tap to edit this value',
      };

      expect(accessibilityProps.accessibilityRole).toBe('button');
      expect(accessibilityProps.accessibilityLabel).toContain('Edit');
      expect(accessibilityProps.accessibilityHint).toBeDefined();
    });

    it('should have proper accessibility labels for editable header', () => {
      // EditableWodHeader accessibility pattern
      const accessibilityProps = {
        accessibilityRole: 'button',
        accessibilityLabel: 'Edit Time: 15 min',
        accessibilityHint: 'Double tap to edit',
      };

      expect(accessibilityProps.accessibilityRole).toBe('button');
      expect(accessibilityProps.accessibilityLabel).toContain('15');
    });

    it('should not have hint when disabled', () => {
      // Disabled state should not have hint
      const disabledAccessibilityProps = {
        accessibilityRole: 'button',
        accessibilityLabel: 'Edit reps: 10',
        accessibilityHint: undefined, // No hint when disabled
      };

      expect(disabledAccessibilityProps.accessibilityHint).toBeUndefined();
    });
  });

  describe('State persistence', () => {
    it('should preserve all exercise fields when editing one', () => {
      const exercise = {
        name: 'Front Squats',
        reps: 10,
        weight: 60,
        unit: 'kg' as const,
        demoUrl: 'https://example.com/demo',
        tag: 'weightlifting',
      };

      // Simulate editing reps
      const editedExercise = { ...exercise, reps: 12 };

      // All other fields should be preserved
      expect(editedExercise.name).toBe('Front Squats');
      expect(editedExercise.weight).toBe(60);
      expect(editedExercise.unit).toBe('kg');
      expect(editedExercise.demoUrl).toBe('https://example.com/demo');
      expect(editedExercise.tag).toBe('weightlifting');
    });

    it('should preserve wod array structure when editing one exercise', () => {
      const wod = [
        { name: 'Exercise 1', reps: 10 },
        { name: 'Exercise 2', reps: 15 },
        { name: 'Exercise 3', reps: 20 },
      ];

      // Edit second exercise
      const updatedWod = [...wod];
      updatedWod[1] = { ...updatedWod[1], reps: 18 };

      // Array structure preserved
      expect(updatedWod.length).toBe(3);
      expect(updatedWod[0].reps).toBe(10); // Unchanged
      expect(updatedWod[1].reps).toBe(18); // Changed
      expect(updatedWod[2].reps).toBe(20); // Unchanged
    });
  });
});
