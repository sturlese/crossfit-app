/**
 * Tests for wodValidation.ts utility functions
 */

import {
  getWodHeaderValidation,
  formatWodHeaderValue,
  hasEditableHeader,
  getWodTypeIcon,
  snapToNearestEmomValue,
  constrainValue,
  WodHeaderConfig,
} from '../../../src/utils/wodValidation';
import { VALUE_CONSTRAINTS } from '../../../src/types/wodEditor';

describe('wodValidation', () => {
  describe('getWodHeaderValidation', () => {
    describe('AMRAP', () => {
      it('should return valid timeCap constraints for AMRAP', () => {
        const config: WodHeaderConfig = {
          wodType: 'AMRAP',
          currentValue: 15,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);

        expect(result.field).toBe('timeCap');
        expect(result.unitLabel).toBe('min');
        expect(result.min).toBe(VALUE_CONSTRAINTS.timeCap.min);
        expect(result.max).toBe(VALUE_CONSTRAINTS.timeCap.max);
        expect(result.step).toBe(VALUE_CONSTRAINTS.timeCap.step);
        expect(result.validOptions).toEqual([]);
        expect(result.isValid).toBe(true);
      });

      it('should mark AMRAP as invalid when below min', () => {
        const config: WodHeaderConfig = {
          wodType: 'AMRAP',
          currentValue: 3,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(false);
      });

      it('should mark AMRAP as invalid when above max', () => {
        const config: WodHeaderConfig = {
          wodType: 'AMRAP',
          currentValue: 45,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(false);
      });

      it('should mark AMRAP as valid at min boundary', () => {
        const config: WodHeaderConfig = {
          wodType: 'AMRAP',
          currentValue: VALUE_CONSTRAINTS.timeCap.min,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(true);
      });

      it('should mark AMRAP as valid at max boundary', () => {
        const config: WodHeaderConfig = {
          wodType: 'AMRAP',
          currentValue: VALUE_CONSTRAINTS.timeCap.max,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(true);
      });
    });

    describe('EMOM', () => {
      it('should return valid options for EMOM based on exercise count', () => {
        const config: WodHeaderConfig = {
          wodType: 'EMOM',
          currentValue: 12,
          exerciseCount: 3,
        };

        const result = getWodHeaderValidation(config);

        expect(result.field).toBe('timeCap');
        expect(result.unitLabel).toBe('min');
        expect(result.validOptions).toContain(6);
        expect(result.validOptions).toContain(9);
        expect(result.validOptions).toContain(12);
        expect(result.validOptions).toContain(15);
        expect(result.step).toBe(3); // Steps by exercise count
        expect(result.isValid).toBe(true);
      });

      it('should mark EMOM as invalid when not a multiple of exercise count', () => {
        const config: WodHeaderConfig = {
          wodType: 'EMOM',
          currentValue: 10,
          exerciseCount: 3,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(false);
      });

      it('should handle EMOM with 4 exercises', () => {
        const config: WodHeaderConfig = {
          wodType: 'EMOM',
          currentValue: 16,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);

        expect(result.validOptions).toEqual([8, 12, 16, 20, 24, 28]);
        expect(result.min).toBe(8);
        expect(result.max).toBe(28);
        expect(result.step).toBe(4);
        expect(result.isValid).toBe(true);
      });

      it('should handle EMOM with 5 exercises', () => {
        const config: WodHeaderConfig = {
          wodType: 'EMOM',
          currentValue: 15,
          exerciseCount: 5,
        };

        const result = getWodHeaderValidation(config);

        expect(result.validOptions).toEqual([10, 15, 20, 25, 30]);
        expect(result.isValid).toBe(true);
      });

      it('should handle EMOM with 2 exercises (edge case)', () => {
        const config: WodHeaderConfig = {
          wodType: 'EMOM',
          currentValue: 10,
          exerciseCount: 2,
        };

        const result = getWodHeaderValidation(config);

        expect(result.validOptions).toContain(6);
        expect(result.validOptions).toContain(8);
        expect(result.validOptions).toContain(10);
        expect(result.isValid).toBe(true);
      });
    });

    describe('For Time', () => {
      it('should return valid rounds constraints for For Time', () => {
        const config: WodHeaderConfig = {
          wodType: 'For Time',
          currentValue: 5,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);

        expect(result.field).toBe('rounds');
        expect(result.unitLabel).toBe('rounds');
        expect(result.min).toBe(VALUE_CONSTRAINTS.rounds.min);
        expect(result.max).toBe(VALUE_CONSTRAINTS.rounds.max);
        expect(result.step).toBe(VALUE_CONSTRAINTS.rounds.step);
        expect(result.validOptions).toEqual([]);
        expect(result.isValid).toBe(true);
      });

      it('should mark For Time as invalid when below min', () => {
        const config: WodHeaderConfig = {
          wodType: 'For Time',
          currentValue: 0,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(false);
      });

      it('should mark For Time as invalid when above max', () => {
        const config: WodHeaderConfig = {
          wodType: 'For Time',
          currentValue: 15,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);
        expect(result.isValid).toBe(false);
      });

      it('should mark For Time as valid at boundaries', () => {
        expect(
          getWodHeaderValidation({
            wodType: 'For Time',
            currentValue: 1,
            exerciseCount: 4,
          }).isValid
        ).toBe(true);

        expect(
          getWodHeaderValidation({
            wodType: 'For Time',
            currentValue: 10,
            exerciseCount: 4,
          }).isValid
        ).toBe(true);
      });
    });

    describe('unknown WOD type fallback', () => {
      it('should return fallback validation for unknown WOD type', () => {
        const config: WodHeaderConfig = {
          wodType: 'Unknown' as any,
          currentValue: 10,
          exerciseCount: 4,
        };

        const result = getWodHeaderValidation(config);

        expect(result.isValid).toBe(false);
        expect(result.validOptions).toEqual([]);
        expect(result.min).toBe(1);
        expect(result.max).toBe(30);
      });
    });
  });

  describe('formatWodHeaderValue', () => {
    it('should format AMRAP value with min suffix', () => {
      expect(formatWodHeaderValue('AMRAP', 15)).toBe('15 min');
    });

    it('should format EMOM value with min suffix', () => {
      expect(formatWodHeaderValue('EMOM', 12)).toBe('12 min');
    });

    it('should format For Time value with rounds suffix', () => {
      expect(formatWodHeaderValue('For Time', 5)).toBe('5 rounds');
    });

    it('should return empty string for undefined value', () => {
      expect(formatWodHeaderValue('AMRAP', undefined)).toBe('');
      expect(formatWodHeaderValue('EMOM', undefined)).toBe('');
      expect(formatWodHeaderValue('For Time', undefined)).toBe('');
    });

    it('should handle unknown WOD type', () => {
      expect(formatWodHeaderValue('Unknown' as any, 10)).toBe('10');
    });
  });

  describe('hasEditableHeader', () => {
    it('should return true for AMRAP', () => {
      expect(hasEditableHeader('AMRAP')).toBe(true);
    });

    it('should return true for EMOM', () => {
      expect(hasEditableHeader('EMOM')).toBe(true);
    });

    it('should return true for For Time', () => {
      expect(hasEditableHeader('For Time')).toBe(true);
    });

    it('should return false for unknown types', () => {
      expect(hasEditableHeader('Unknown' as any)).toBe(false);
    });
  });

  describe('getWodTypeIcon', () => {
    it('should return correct icon for AMRAP', () => {
      expect(getWodTypeIcon('AMRAP')).toBe('repeat-variant');
    });

    it('should return correct icon for EMOM', () => {
      expect(getWodTypeIcon('EMOM')).toBe('timer-outline');
    });

    it('should return correct icon for For Time', () => {
      expect(getWodTypeIcon('For Time')).toBe('fire');
    });

    it('should return fallback icon for unknown type', () => {
      expect(getWodTypeIcon('Unknown' as any)).toBe('dumbbell');
    });
  });

  describe('snapToNearestEmomValue', () => {
    it('should snap to exact value if valid', () => {
      expect(snapToNearestEmomValue(12, 3)).toBe(12);
      expect(snapToNearestEmomValue(15, 3)).toBe(15);
    });

    it('should snap to nearest valid value when between options', () => {
      // With 3 exercises, valid options are 6, 9, 12, 15...
      expect(snapToNearestEmomValue(10, 3)).toBe(9); // 10 closer to 9 than 12
      expect(snapToNearestEmomValue(11, 3)).toBe(12); // 11 closer to 12 than 9
      expect(snapToNearestEmomValue(7, 3)).toBe(6); // 7 closer to 6 than 9
      expect(snapToNearestEmomValue(8, 3)).toBe(9); // 8 closer to 9 than 6
    });

    it('should snap to first valid option for values below range', () => {
      expect(snapToNearestEmomValue(3, 3)).toBe(6);
      expect(snapToNearestEmomValue(1, 4)).toBe(8);
    });

    it('should snap to last valid option for values above range', () => {
      expect(snapToNearestEmomValue(35, 3)).toBe(30);
      expect(snapToNearestEmomValue(50, 4)).toBe(28);
    });

    it('should handle edge case with 0 exercise count', () => {
      // When no valid options, return exercise count itself
      expect(snapToNearestEmomValue(10, 0)).toBe(0);
    });
  });

  describe('constrainValue', () => {
    it('should return value within range unchanged', () => {
      expect(constrainValue(50, 1, 100)).toBe(50);
      expect(constrainValue(1, 1, 100)).toBe(1);
      expect(constrainValue(100, 1, 100)).toBe(100);
    });

    it('should constrain value below min to min', () => {
      expect(constrainValue(0, 1, 100)).toBe(1);
      expect(constrainValue(-10, 1, 100)).toBe(1);
      expect(constrainValue(4, 5, 30)).toBe(5);
    });

    it('should constrain value above max to max', () => {
      expect(constrainValue(150, 1, 100)).toBe(100);
      expect(constrainValue(1000, 1, 100)).toBe(100);
      expect(constrainValue(35, 5, 30)).toBe(30);
    });

    it('should handle equal min and max', () => {
      expect(constrainValue(5, 10, 10)).toBe(10);
      expect(constrainValue(15, 10, 10)).toBe(10);
      expect(constrainValue(10, 10, 10)).toBe(10);
    });

    it('should handle decimal values', () => {
      expect(constrainValue(2.5, 0, 5)).toBe(2.5);
      expect(constrainValue(-0.5, 0, 5)).toBe(0);
      expect(constrainValue(5.5, 0, 5)).toBe(5);
    });
  });
});
