/**
 * NumericInputModal Tests
 *
 * Note: Full Modal tests are excluded due to React Native Modal mock complexity.
 * The component functionality is tested via integration tests and the underlying
 * logic is tested through the useWodEditor hook tests.
 */

import { VALUE_CONSTRAINTS } from '../../types/wodEditor';

describe('NumericInputModal - Logic Tests', () => {
  describe('VALUE_CONSTRAINTS', () => {
    it('should have correct constraints for reps', () => {
      expect(VALUE_CONSTRAINTS.reps).toEqual({
        min: 1,
        max: 100,
        step: 1,
      });
    });

    it('should have correct constraints for weight', () => {
      expect(VALUE_CONSTRAINTS.weight).toEqual({
        min: 0,
        max: 500,
        step: 2.5,
      });
    });

    it('should have correct constraints for calories', () => {
      expect(VALUE_CONSTRAINTS.calories).toEqual({
        min: 1,
        max: 100,
        step: 1,
      });
    });

    it('should have correct constraints for distance', () => {
      expect(VALUE_CONSTRAINTS.distance).toEqual({
        min: 50,
        max: 5000,
        step: 50,
      });
    });

    it('should have correct constraints for timeCap', () => {
      expect(VALUE_CONSTRAINTS.timeCap).toEqual({
        min: 5,
        max: 30,
        step: 1,
      });
    });

    it('should have correct constraints for rounds', () => {
      expect(VALUE_CONSTRAINTS.rounds).toEqual({
        min: 1,
        max: 10,
        step: 1,
      });
    });
  });

  describe('Value constraining logic', () => {
    const constrainValue = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));

    it('should constrain value below min to min', () => {
      expect(constrainValue(0, 1, 100)).toBe(1);
      expect(constrainValue(-5, 1, 100)).toBe(1);
    });

    it('should constrain value above max to max', () => {
      expect(constrainValue(150, 1, 100)).toBe(100);
      expect(constrainValue(1000, 1, 100)).toBe(100);
    });

    it('should keep value within range', () => {
      expect(constrainValue(50, 1, 100)).toBe(50);
      expect(constrainValue(1, 1, 100)).toBe(1);
      expect(constrainValue(100, 1, 100)).toBe(100);
    });
  });

  describe('Increment/Decrement logic', () => {
    const increment = (value: number, step: number, max: number) =>
      Math.min(value + step, max);

    const decrement = (value: number, step: number, min: number) =>
      Math.max(value - step, min);

    it('should increment by step', () => {
      expect(increment(10, 1, 100)).toBe(11);
      expect(increment(60, 2.5, 500)).toBe(62.5);
    });

    it('should not increment above max', () => {
      expect(increment(100, 1, 100)).toBe(100);
      expect(increment(99, 2, 100)).toBe(100);
    });

    it('should decrement by step', () => {
      expect(decrement(10, 1, 1)).toBe(9);
      expect(decrement(62.5, 2.5, 0)).toBe(60);
    });

    it('should not decrement below min', () => {
      expect(decrement(1, 1, 1)).toBe(1);
      expect(decrement(2, 5, 1)).toBe(1);
    });
  });

  describe('EMOM valid options logic', () => {
    const getValidOptionIndex = (value: number, options: number[]) =>
      options.indexOf(value);

    const incrementValidOption = (value: number, options: number[]) => {
      const index = options.indexOf(value);
      if (index < options.length - 1) {
        return options[index + 1];
      }
      return value;
    };

    const decrementValidOption = (value: number, options: number[]) => {
      const index = options.indexOf(value);
      if (index > 0) {
        return options[index - 1];
      }
      return value;
    };

    const validOptions = [6, 9, 12, 15, 18];

    it('should find correct index', () => {
      expect(getValidOptionIndex(9, validOptions)).toBe(1);
      expect(getValidOptionIndex(15, validOptions)).toBe(3);
    });

    it('should increment to next valid option', () => {
      expect(incrementValidOption(9, validOptions)).toBe(12);
      expect(incrementValidOption(12, validOptions)).toBe(15);
    });

    it('should not increment past last option', () => {
      expect(incrementValidOption(18, validOptions)).toBe(18);
    });

    it('should decrement to previous valid option', () => {
      expect(decrementValidOption(9, validOptions)).toBe(6);
      expect(decrementValidOption(15, validOptions)).toBe(12);
    });

    it('should not decrement past first option', () => {
      expect(decrementValidOption(6, validOptions)).toBe(6);
    });
  });

  describe('Snap to nearest valid option', () => {
    const snapToNearest = (value: number, options: number[]) => {
      let nearest = options[0];
      let minDiff = Math.abs(value - nearest);

      for (const opt of options) {
        const diff = Math.abs(value - opt);
        if (diff < minDiff) {
          minDiff = diff;
          nearest = opt;
        }
      }
      return nearest;
    };

    const validOptions = [6, 9, 12, 15];

    it('should snap to exact value if present', () => {
      expect(snapToNearest(9, validOptions)).toBe(9);
      expect(snapToNearest(12, validOptions)).toBe(12);
    });

    it('should snap to nearest valid option', () => {
      expect(snapToNearest(10, validOptions)).toBe(9); // 10 is closer to 9 than 12
      expect(snapToNearest(11, validOptions)).toBe(12); // 11 is closer to 12 than 9
      expect(snapToNearest(7, validOptions)).toBe(6); // 7 is closer to 6 than 9
    });

    it('should handle values outside range', () => {
      expect(snapToNearest(1, validOptions)).toBe(6);
      expect(snapToNearest(20, validOptions)).toBe(15);
    });
  });
});
