import { useCallback, useMemo } from 'react';
import { Wod } from '../types/wod';
import {
  getExerciseEditConfig,
  getValidEmomMinutes,
  validateEmomTimeCap,
  VALUE_CONSTRAINTS,
  ExerciseEditConfig,
  EmomValidation,
} from '../types/wodEditor';

export interface UseWodEditorProps {
  wod: Wod | null;
  onWodChange: (updatedWod: Wod) => void;
}

export interface UseWodEditorResult {
  /** Current WOD being edited */
  wod: Wod | null;

  /** Update a specific exercise field */
  updateExercise: (
    exerciseIndex: number,
    field: 'reps' | 'weight' | 'value',
    newValue: number
  ) => void;

  /** Update WOD time cap (AMRAP/EMOM) */
  updateTimeCap: (newTimeCap: number) => void;

  /** Update WOD rounds (For Time) */
  updateRounds: (newRounds: number) => void;

  /** Get edit configuration for a specific exercise */
  getEditConfigForExercise: (exerciseIndex: number) => ExerciseEditConfig | null;

  /** Get valid time options for EMOM */
  getValidEmomOptions: () => number[];

  /** Validate if current EMOM timeCap is valid */
  validateEmom: () => EmomValidation | null;

  /** Check if WOD is EMOM type */
  isEmom: boolean;

  /** Check if WOD is AMRAP type */
  isAmrap: boolean;

  /** Check if WOD is For Time type */
  isForTime: boolean;

  /** Number of exercises in the WOD */
  exerciseCount: number;

  /** Constraints for value inputs */
  constraints: typeof VALUE_CONSTRAINTS;
}

/**
 * Hook for managing WOD editing state and operations
 */
export const useWodEditor = ({
  wod,
  onWodChange,
}: UseWodEditorProps): UseWodEditorResult => {
  const isEmom = wod?.wodType === 'EMOM';
  const isAmrap = wod?.wodType === 'AMRAP';
  const isForTime = wod?.wodType === 'For Time';
  const exerciseCount = wod?.exercises?.length ?? 0;

  const updateExercise = useCallback(
    (exerciseIndex: number, field: 'reps' | 'weight' | 'value', newValue: number) => {
      if (!wod || exerciseIndex < 0 || exerciseIndex >= wod.exercises.length) {
        return;
      }

      const updatedExercises = [...wod.exercises];
      const exercise = { ...updatedExercises[exerciseIndex] };

      // Apply constraints
      const constraintKey =
        field === 'reps'
          ? 'reps'
          : field === 'weight'
          ? 'weight'
          : exercise.metric === 'cal'
          ? 'calories'
          : 'distance';

      const { min, max } = VALUE_CONSTRAINTS[constraintKey];
      const constrainedValue = Math.max(min, Math.min(max, newValue));

      exercise[field] = constrainedValue;
      updatedExercises[exerciseIndex] = exercise;

      onWodChange({
        ...wod,
        exercises: updatedExercises,
      });
    },
    [wod, onWodChange]
  );

  const updateTimeCap = useCallback(
    (newTimeCap: number) => {
      if (!wod || isForTime) {
        return;
      }

      const { min, max } = VALUE_CONSTRAINTS.timeCap;
      let constrainedValue = Math.max(min, Math.min(max, newTimeCap));

      // For EMOM, ensure timeCap is valid multiple of exercise count
      if (isEmom && exerciseCount > 0) {
        const validation = validateEmomTimeCap(constrainedValue, exerciseCount, min, max);
        if (!validation.isValid) {
          constrainedValue = validation.nearestValid;
        }
      }

      onWodChange({
        ...wod,
        timeCap: constrainedValue,
      });
    },
    [wod, onWodChange, isEmom, isForTime, exerciseCount]
  );

  const updateRounds = useCallback(
    (newRounds: number) => {
      if (!wod || !isForTime) {
        return;
      }

      const { min, max } = VALUE_CONSTRAINTS.rounds;
      const constrainedValue = Math.max(min, Math.min(max, newRounds));

      onWodChange({
        ...wod,
        rounds: constrainedValue,
      });
    },
    [wod, onWodChange, isForTime]
  );

  const getEditConfigForExercise = useCallback(
    (exerciseIndex: number): ExerciseEditConfig | null => {
      if (!wod || exerciseIndex < 0 || exerciseIndex >= wod.exercises.length) {
        return null;
      }

      return getExerciseEditConfig(wod.exercises[exerciseIndex]);
    },
    [wod]
  );

  const getValidEmomOptions = useCallback((): number[] => {
    if (!isEmom || exerciseCount <= 0) {
      return [];
    }

    return getValidEmomMinutes(
      exerciseCount,
      VALUE_CONSTRAINTS.timeCap.min,
      VALUE_CONSTRAINTS.timeCap.max
    );
  }, [isEmom, exerciseCount]);

  const validateEmom = useCallback((): EmomValidation | null => {
    if (!isEmom || !wod?.timeCap || exerciseCount <= 0) {
      return null;
    }

    return validateEmomTimeCap(
      wod.timeCap,
      exerciseCount,
      VALUE_CONSTRAINTS.timeCap.min,
      VALUE_CONSTRAINTS.timeCap.max
    );
  }, [isEmom, wod?.timeCap, exerciseCount]);

  return useMemo(
    () => ({
      wod,
      updateExercise,
      updateTimeCap,
      updateRounds,
      getEditConfigForExercise,
      getValidEmomOptions,
      validateEmom,
      isEmom,
      isAmrap,
      isForTime,
      exerciseCount,
      constraints: VALUE_CONSTRAINTS,
    }),
    [
      wod,
      updateExercise,
      updateTimeCap,
      updateRounds,
      getEditConfigForExercise,
      getValidEmomOptions,
      validateEmom,
      isEmom,
      isAmrap,
      isForTime,
      exerciseCount,
    ]
  );
};
