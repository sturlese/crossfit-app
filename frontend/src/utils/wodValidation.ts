/**
 * WOD Validation Utilities
 *
 * Provides validation and helpers for editing WOD parameters
 * (timeCap for AMRAP/EMOM, rounds for For Time)
 */

import { WodType, getValidEmomMinutes, VALUE_CONSTRAINTS } from '../types/wodEditor';

export interface WodHeaderConfig {
  wodType: WodType;
  currentValue: number;
  exerciseCount: number;
}

export interface WodHeaderValidation {
  /** Whether the current value is valid */
  isValid: boolean;
  /** Valid options for selection (for pickers) */
  validOptions: number[];
  /** Minimum value allowed */
  min: number;
  /** Maximum value allowed */
  max: number;
  /** Step increment for non-EMOM types */
  step: number;
  /** The field being edited */
  field: 'timeCap' | 'rounds';
  /** Unit label for display */
  unitLabel: 'min' | 'rounds';
}

/**
 * Gets the validation configuration for a WOD header based on WOD type
 */
export const getWodHeaderValidation = (config: WodHeaderConfig): WodHeaderValidation => {
  const { wodType, currentValue, exerciseCount } = config;

  switch (wodType) {
    case 'AMRAP': {
      const constraints = VALUE_CONSTRAINTS.timeCap;
      return {
        isValid: currentValue >= constraints.min && currentValue <= constraints.max,
        validOptions: [], // AMRAP allows any minute within range
        min: constraints.min,
        max: constraints.max,
        step: constraints.step,
        field: 'timeCap',
        unitLabel: 'min',
      };
    }

    case 'EMOM': {
      const validOptions = getValidEmomMinutes(exerciseCount);
      const isValid = validOptions.includes(currentValue);
      return {
        isValid,
        validOptions,
        min: validOptions[0] || exerciseCount,
        max: validOptions[validOptions.length - 1] || 30,
        step: exerciseCount, // EMOM steps by exercise count
        field: 'timeCap',
        unitLabel: 'min',
      };
    }

    case 'For Time': {
      const constraints = VALUE_CONSTRAINTS.rounds;
      return {
        isValid: currentValue >= constraints.min && currentValue <= constraints.max,
        validOptions: [], // For Time allows any round within range
        min: constraints.min,
        max: constraints.max,
        step: constraints.step,
        field: 'rounds',
        unitLabel: 'rounds',
      };
    }

    default:
      // Fallback for unknown types
      return {
        isValid: false,
        validOptions: [],
        min: 1,
        max: 30,
        step: 1,
        field: 'timeCap',
        unitLabel: 'min',
      };
  }
};

/**
 * Gets a display string for the WOD header value
 */
export const formatWodHeaderValue = (
  wodType: WodType,
  value: number | undefined
): string => {
  if (value === undefined) return '';

  switch (wodType) {
    case 'AMRAP':
    case 'EMOM':
      return `${value} min`;
    case 'For Time':
      return `${value} rounds`;
    default:
      return `${value}`;
  }
};

/**
 * Determines if a WOD type has an editable header value
 */
export const hasEditableHeader = (wodType: WodType): boolean => {
  return ['AMRAP', 'EMOM', 'For Time'].includes(wodType);
};

/**
 * Gets the icon name for a WOD type
 */
export const getWodTypeIcon = (wodType: WodType): string => {
  switch (wodType) {
    case 'AMRAP':
      return 'repeat-variant';
    case 'EMOM':
      return 'timer-outline';
    case 'For Time':
      return 'fire';
    default:
      return 'dumbbell';
  }
};

/**
 * Snaps a value to the nearest valid EMOM option
 */
export const snapToNearestEmomValue = (
  value: number,
  exerciseCount: number
): number => {
  const validOptions = getValidEmomMinutes(exerciseCount);

  if (validOptions.length === 0) {
    return exerciseCount; // Minimum valid is exercise count itself
  }

  let nearest = validOptions[0];
  let minDiff = Math.abs(value - nearest);

  for (const option of validOptions) {
    const diff = Math.abs(value - option);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = option;
    }
  }

  return nearest;
};

/**
 * Constrains a value within min/max bounds
 */
export const constrainValue = (
  value: number,
  min: number,
  max: number
): number => {
  return Math.max(min, Math.min(max, value));
};
