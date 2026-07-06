import { renderHook, act } from '@testing-library/react-native';
import { useWodEditor } from '../useWodEditor';
import { Wod } from '../../types/wod';
import {
  createEditableWod,
  createEditableAMRAP,
  createEditableEMOM,
  createEditableForTime,
  createWeightliftingExercise,
  createGymnasticsExercise,
  createCardioExerciseCalories,
  createCardioExerciseDistance,
} from '../../../__tests__/utils/testDataFactories';

describe('useWodEditor', () => {
  let mockOnWodChange: jest.Mock;

  beforeEach(() => {
    mockOnWodChange = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with null wod', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      expect(result.current.wod).toBeNull();
      expect(result.current.exerciseCount).toBe(0);
      expect(result.current.isEmom).toBe(false);
      expect(result.current.isAmrap).toBe(false);
      expect(result.current.isForTime).toBe(false);
    });

    it('should initialize with AMRAP wod', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.wod).toBe(wod);
      expect(result.current.isAmrap).toBe(true);
      expect(result.current.isEmom).toBe(false);
      expect(result.current.isForTime).toBe(false);
      expect(result.current.exerciseCount).toBe(3);
    });

    it('should initialize with EMOM wod', () => {
      const wod = createEditableEMOM(3) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.isEmom).toBe(true);
      expect(result.current.isAmrap).toBe(false);
      expect(result.current.isForTime).toBe(false);
    });

    it('should initialize with For Time wod', () => {
      const wod = createEditableForTime() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.isForTime).toBe(true);
      expect(result.current.isAmrap).toBe(false);
      expect(result.current.isEmom).toBe(false);
    });

    it('should provide constraints', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      expect(result.current.constraints).toBeDefined();
      expect(result.current.constraints.reps).toEqual({ min: 1, max: 100, step: 1 });
      expect(result.current.constraints.weight).toEqual({ min: 0, max: 500, step: 2.5 });
      expect(result.current.constraints.timeCap).toEqual({ min: 5, max: 30, step: 1 });
      expect(result.current.constraints.rounds).toEqual({ min: 1, max: 10, step: 1 });
    });
  });

  describe('updateExercise', () => {
    it('should update reps for an exercise', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateExercise(0, 'reps', 20);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[0].reps).toBe(20);
    });

    it('should update weight for an exercise', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateExercise(0, 'weight', 30);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[0].weight).toBe(30);
    });

    it('should update value (calories/distance) for an exercise', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // Exercise at index 2 is the Ski Erg with calories
      act(() => {
        result.current.updateExercise(2, 'value', 25);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[2].value).toBe(25);
    });

    it('should not update if wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateExercise(0, 'reps', 20);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should not update for invalid exercise index', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateExercise(-1, 'reps', 20);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();

      act(() => {
        result.current.updateExercise(100, 'reps', 20);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should constrain reps to min/max values', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // Test max constraint
      act(() => {
        result.current.updateExercise(0, 'reps', 200);
      });

      let updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[0].reps).toBe(100); // max is 100

      // Test min constraint
      act(() => {
        result.current.updateExercise(0, 'reps', 0);
      });

      updatedWod = mockOnWodChange.mock.calls[1][0];
      expect(updatedWod.exercises[0].reps).toBe(1); // min is 1
    });

    it('should constrain weight to min/max values', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // Test max constraint
      act(() => {
        result.current.updateExercise(0, 'weight', 600);
      });

      let updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[0].weight).toBe(500); // max is 500

      // Test min constraint (0 is allowed for weight)
      act(() => {
        result.current.updateExercise(0, 'weight', -10);
      });

      updatedWod = mockOnWodChange.mock.calls[1][0];
      expect(updatedWod.exercises[0].weight).toBe(0); // min is 0
    });

    it('should preserve other exercises when updating one', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateExercise(0, 'reps', 20);
      });

      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.exercises[1]).toEqual(wod.exercises[1]);
      expect(updatedWod.exercises[2]).toEqual(wod.exercises[2]);
    });
  });

  describe('updateTimeCap', () => {
    it('should update timeCap for AMRAP', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateTimeCap(20);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.timeCap).toBe(20);
    });

    it('should update timeCap for EMOM with valid multiple', () => {
      const wod = createEditableEMOM(3) as Wod; // 3 exercises
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // 15 is valid (multiple of 3)
      act(() => {
        result.current.updateTimeCap(15);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.timeCap).toBe(15);
    });

    it('should snap to nearest valid multiple for EMOM', () => {
      const wod = createEditableEMOM(3) as Wod; // 3 exercises
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // 14 is not valid, should snap to 15 (nearest multiple of 3)
      act(() => {
        result.current.updateTimeCap(14);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.timeCap).toBe(15);
    });

    it('should not update timeCap for For Time', () => {
      const wod = createEditableForTime() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateTimeCap(20);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should not update if wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateTimeCap(20);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should constrain timeCap to min/max values', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // Test max constraint
      act(() => {
        result.current.updateTimeCap(50);
      });

      let updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.timeCap).toBe(30); // max is 30

      // Test min constraint
      act(() => {
        result.current.updateTimeCap(2);
      });

      updatedWod = mockOnWodChange.mock.calls[1][0];
      expect(updatedWod.timeCap).toBe(5); // min is 5
    });
  });

  describe('updateRounds', () => {
    it('should update rounds for For Time', () => {
      const wod = createEditableForTime() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateRounds(3);
      });

      expect(mockOnWodChange).toHaveBeenCalledTimes(1);
      const updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.rounds).toBe(3);
    });

    it('should not update rounds for AMRAP', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateRounds(3);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should not update rounds for EMOM', () => {
      const wod = createEditableEMOM(3) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateRounds(3);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should not update if wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      act(() => {
        result.current.updateRounds(3);
      });

      expect(mockOnWodChange).not.toHaveBeenCalled();
    });

    it('should constrain rounds to min/max values', () => {
      const wod = createEditableForTime() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      // Test max constraint
      act(() => {
        result.current.updateRounds(15);
      });

      let updatedWod = mockOnWodChange.mock.calls[0][0];
      expect(updatedWod.rounds).toBe(10); // max is 10

      // Test min constraint
      act(() => {
        result.current.updateRounds(0);
      });

      updatedWod = mockOnWodChange.mock.calls[1][0];
      expect(updatedWod.rounds).toBe(1); // min is 1
    });
  });

  describe('getEditConfigForExercise', () => {
    it('should return config for weightlifting exercise', () => {
      const wod = createEditableWod({
        exercises: [createWeightliftingExercise()],
      }) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const config = result.current.getEditConfigForExercise(0);

      expect(config).toEqual({
        hasReps: true,
        hasWeight: true,
        hasCalories: false,
        hasDistance: false,
      });
    });

    it('should return config for gymnastics exercise', () => {
      const wod = createEditableWod({
        exercises: [createGymnasticsExercise()],
      }) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const config = result.current.getEditConfigForExercise(0);

      expect(config).toEqual({
        hasReps: true,
        hasWeight: false,
        hasCalories: false,
        hasDistance: false,
      });
    });

    it('should return config for cardio exercise with calories', () => {
      const wod = createEditableWod({
        exercises: [createCardioExerciseCalories()],
      }) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const config = result.current.getEditConfigForExercise(0);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: true,
        hasDistance: false,
      });
    });

    it('should return config for cardio exercise with distance', () => {
      const wod = createEditableWod({
        exercises: [createCardioExerciseDistance()],
      }) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const config = result.current.getEditConfigForExercise(0);

      expect(config).toEqual({
        hasReps: false,
        hasWeight: false,
        hasCalories: false,
        hasDistance: true,
      });
    });

    it('should return null for invalid index', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.getEditConfigForExercise(-1)).toBeNull();
      expect(result.current.getEditConfigForExercise(100)).toBeNull();
    });

    it('should return null when wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      expect(result.current.getEditConfigForExercise(0)).toBeNull();
    });
  });

  describe('getValidEmomOptions', () => {
    it('should return valid options for EMOM with 3 exercises', () => {
      const wod = createEditableEMOM(3) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const options = result.current.getValidEmomOptions();

      // Valid options: 6, 9, 12, 15, 18, 21, 24, 27, 30
      expect(options).toEqual([6, 9, 12, 15, 18, 21, 24, 27, 30]);
    });

    it('should return valid options for EMOM with 4 exercises', () => {
      const wod = createEditableEMOM(4) as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const options = result.current.getValidEmomOptions();

      // Valid options: 8, 12, 16, 20, 24, 28
      expect(options).toEqual([8, 12, 16, 20, 24, 28]);
    });

    it('should return empty array for non-EMOM', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.getValidEmomOptions()).toEqual([]);
    });

    it('should return empty array when wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      expect(result.current.getValidEmomOptions()).toEqual([]);
    });
  });

  describe('validateEmom', () => {
    it('should return valid for correct EMOM timeCap', () => {
      const wod = createEditableEMOM(3) as Wod;
      wod.timeCap = 12; // Valid multiple of 3
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const validation = result.current.validateEmom();

      expect(validation).not.toBeNull();
      expect(validation!.isValid).toBe(true);
    });

    it('should return invalid with nearest option for incorrect EMOM timeCap', () => {
      const wod = createEditableEMOM(3) as Wod;
      wod.timeCap = 14; // Not a multiple of 3
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const validation = result.current.validateEmom();

      expect(validation).not.toBeNull();
      expect(validation!.isValid).toBe(false);
      expect(validation!.nearestValid).toBe(15); // 15 is closer than 12
    });

    it('should return null for non-EMOM', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.validateEmom()).toBeNull();
    });

    it('should return null when wod is null', () => {
      const { result } = renderHook(() =>
        useWodEditor({ wod: null, onWodChange: mockOnWodChange })
      );

      expect(result.current.validateEmom()).toBeNull();
    });

    it('should return null when timeCap is undefined', () => {
      const wod = createEditableEMOM(3) as Wod;
      wod.timeCap = undefined;
      const { result } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      expect(result.current.validateEmom()).toBeNull();
    });
  });

  describe('function stability', () => {
    it('should return stable function references across rerenders', () => {
      const wod = createEditableAMRAP() as Wod;
      const { result, rerender } = renderHook(() =>
        useWodEditor({ wod, onWodChange: mockOnWodChange })
      );

      const initialUpdateExercise = result.current.updateExercise;
      const initialUpdateTimeCap = result.current.updateTimeCap;
      const initialUpdateRounds = result.current.updateRounds;

      rerender(undefined);

      expect(result.current.updateExercise).toBe(initialUpdateExercise);
      expect(result.current.updateTimeCap).toBe(initialUpdateTimeCap);
      expect(result.current.updateRounds).toBe(initialUpdateRounds);
    });
  });
});
