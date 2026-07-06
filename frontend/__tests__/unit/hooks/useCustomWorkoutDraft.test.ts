import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useCustomWorkoutDraft,
  getDraftAge,
  isDraftRecoverable,
} from '../../../src/hooks/useCustomWorkoutDraft';
import { useCustomWorkouts } from '../../../src/store/store';
import { CustomWorkoutDraft, EMPTY_DRAFT } from '../../../src/types/customWorkout';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock the store
jest.mock('../../../src/store/store', () => ({
  useCustomWorkouts: jest.fn(),
}));

describe('useCustomWorkoutDraft', () => {
  const mockUseCustomWorkouts = useCustomWorkouts as jest.Mock;
  const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

  const mockDraft: CustomWorkoutDraft = {
    wodType: 'AMRAP',
    timeCap: 15,
    rounds: null,
    exercises: [
      {
        exerciseName: 'Deadlift',
        exerciseTag: 'weightlifting',
        orderIndex: 0,
        reps: 10,
        weight: 50,
        unit: 'kg',
      },
    ],
    name: 'Test Workout',
    lastModified: new Date().toISOString(),
  };

  let mockSetDraft: jest.Mock;
  let mockClearDraft: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    mockSetDraft = jest.fn();
    mockClearDraft = jest.fn();

    mockUseCustomWorkouts.mockReturnValue({
      draft: { ...EMPTY_DRAFT },
      isDraftDirty: false,
      editingWorkoutId: null,
      setDraft: mockSetDraft,
      clearDraft: mockClearDraft,
    });

    mockAsyncStorage.setItem.mockResolvedValue(undefined);
    mockAsyncStorage.getItem.mockResolvedValue(null);
    mockAsyncStorage.removeItem.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Initial State', () => {
    it('should return draft state from store', () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: true,
        editingWorkoutId: 'workout-123',
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      const { result } = renderHook(() => useCustomWorkoutDraft());

      expect(result.current.draft).toEqual(mockDraft);
      expect(result.current.isDraftDirty).toBe(true);
      expect(result.current.editingWorkoutId).toBe('workout-123');
    });
  });

  describe('saveDraft', () => {
    it('should save draft to AsyncStorage', async () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: false,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      const { result } = renderHook(() => useCustomWorkoutDraft());

      await act(async () => {
        await result.current.saveDraft();
      });

      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        'chalk-custom-workout-draft',
        expect.stringContaining('"wodType":"AMRAP"')
      );
    });

    it('should update lastModified when saving', async () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: false,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      const { result } = renderHook(() => useCustomWorkoutDraft());

      await act(async () => {
        await result.current.saveDraft();
      });

      const savedData = JSON.parse(mockAsyncStorage.setItem.mock.calls[0][1]);
      expect(savedData.lastModified).toBeDefined();
    });

    it('should handle save errors gracefully', async () => {
      mockAsyncStorage.setItem.mockRejectedValueOnce(new Error('Storage error'));

      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: false,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      const { result } = renderHook(() => useCustomWorkoutDraft());

      // Should not throw
      await act(async () => {
        await result.current.saveDraft();
      });

      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('loadDraft', () => {
    it('should load draft from AsyncStorage', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockDraft));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let loadedDraft: CustomWorkoutDraft | null = null;
      await act(async () => {
        loadedDraft = await result.current.loadDraft();
      });

      expect(loadedDraft).toEqual(mockDraft);
      expect(mockAsyncStorage.getItem).toHaveBeenCalledWith('chalk-custom-workout-draft');
    });

    it('should return null when no saved draft', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(null);

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let loadedDraft: CustomWorkoutDraft | null | undefined;
      await act(async () => {
        loadedDraft = await result.current.loadDraft();
      });

      expect(loadedDraft).toBeNull();
    });

    it('should handle load errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValueOnce(new Error('Storage error'));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let loadedDraft: CustomWorkoutDraft | null | undefined;
      await act(async () => {
        loadedDraft = await result.current.loadDraft();
      });

      expect(loadedDraft).toBeNull();
    });
  });

  describe('clearSavedDraft', () => {
    it('should remove draft from AsyncStorage', async () => {
      const { result } = renderHook(() => useCustomWorkoutDraft());

      await act(async () => {
        await result.current.clearSavedDraft();
      });

      expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('chalk-custom-workout-draft');
    });

    it('should handle clear errors gracefully', async () => {
      mockAsyncStorage.removeItem.mockRejectedValueOnce(new Error('Storage error'));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      // Should not throw
      await act(async () => {
        await result.current.clearSavedDraft();
      });

      expect(mockAsyncStorage.removeItem).toHaveBeenCalled();
    });
  });

  describe('hasSavedDraft', () => {
    it('should return true when draft has wodType', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockDraft));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let hasDraft: boolean = false;
      await act(async () => {
        hasDraft = await result.current.hasSavedDraft();
      });

      expect(hasDraft).toBe(true);
    });

    it('should return true when draft has exercises', async () => {
      const draftWithExercises: CustomWorkoutDraft = {
        ...EMPTY_DRAFT,
        wodType: null,
        exercises: [
          {
            exerciseName: 'Deadlift',
            exerciseTag: 'weightlifting',
            orderIndex: 0,
            reps: 10,
          },
        ],
      };
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(draftWithExercises));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let hasDraft: boolean = false;
      await act(async () => {
        hasDraft = await result.current.hasSavedDraft();
      });

      expect(hasDraft).toBe(true);
    });

    it('should return false when draft is empty', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(EMPTY_DRAFT));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let hasDraft: boolean = true;
      await act(async () => {
        hasDraft = await result.current.hasSavedDraft();
      });

      expect(hasDraft).toBe(false);
    });

    it('should return false when no saved draft', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(null);

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let hasDraft: boolean = true;
      await act(async () => {
        hasDraft = await result.current.hasSavedDraft();
      });

      expect(hasDraft).toBe(false);
    });
  });

  describe('recoverDraft', () => {
    it('should load and set draft in store', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockDraft));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let recovered: boolean = false;
      await act(async () => {
        recovered = await result.current.recoverDraft();
      });

      expect(recovered).toBe(true);
      expect(mockSetDraft).toHaveBeenCalledWith(mockDraft);
    });

    it('should return false when no valid draft to recover', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(EMPTY_DRAFT));

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let recovered: boolean = true;
      await act(async () => {
        recovered = await result.current.recoverDraft();
      });

      expect(recovered).toBe(false);
      expect(mockSetDraft).not.toHaveBeenCalled();
    });

    it('should return false when no saved draft', async () => {
      mockAsyncStorage.getItem.mockResolvedValueOnce(null);

      const { result } = renderHook(() => useCustomWorkoutDraft());

      let recovered: boolean = true;
      await act(async () => {
        recovered = await result.current.recoverDraft();
      });

      expect(recovered).toBe(false);
      expect(mockSetDraft).not.toHaveBeenCalled();
    });
  });

  describe('discardRecovery', () => {
    it('should clear both store and storage', async () => {
      const { result } = renderHook(() => useCustomWorkoutDraft());

      await act(async () => {
        await result.current.discardRecovery();
      });

      expect(mockClearDraft).toHaveBeenCalled();
      expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('chalk-custom-workout-draft');
    });
  });

  describe('Auto-save', () => {
    it('should auto-save when draft is dirty', async () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: true,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      renderHook(() => useCustomWorkoutDraft());

      // Fast-forward past the debounce delay
      await act(async () => {
        jest.advanceTimersByTime(1100);
      });

      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should not auto-save when draft is not dirty', async () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: false,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      renderHook(() => useCustomWorkoutDraft());

      await act(async () => {
        jest.advanceTimersByTime(1100);
      });

      expect(mockAsyncStorage.setItem).not.toHaveBeenCalled();
    });

    it('should debounce auto-save', async () => {
      mockUseCustomWorkouts.mockReturnValue({
        draft: mockDraft,
        isDraftDirty: true,
        editingWorkoutId: null,
        setDraft: mockSetDraft,
        clearDraft: mockClearDraft,
      });

      renderHook(() => useCustomWorkoutDraft());

      // Wait less than debounce delay
      await act(async () => {
        jest.advanceTimersByTime(500);
      });

      // Should not have saved yet due to debounce
      expect(mockAsyncStorage.setItem).not.toHaveBeenCalled();

      // Wait for debounce to complete
      await act(async () => {
        jest.advanceTimersByTime(600);
      });

      // Should have saved exactly once after debounce completes
      expect(mockAsyncStorage.setItem).toHaveBeenCalledTimes(1);
    });
  });
});

describe('getDraftAge', () => {
  it('should return Infinity for draft without lastModified', () => {
    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      lastModified: undefined as any,
    };

    expect(getDraftAge(draft)).toBe(Infinity);
  });

  it('should return age in milliseconds', () => {
    const now = Date.now();
    const oneHourAgo = new Date(now - 60 * 60 * 1000).toISOString();

    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      lastModified: oneHourAgo,
    };

    const age = getDraftAge(draft);
    // Allow for small timing differences
    expect(age).toBeGreaterThanOrEqual(60 * 60 * 1000 - 1000);
    expect(age).toBeLessThanOrEqual(60 * 60 * 1000 + 1000);
  });
});

describe('isDraftRecoverable', () => {
  it('should return false for draft older than 24 hours', () => {
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      wodType: 'AMRAP',
      lastModified: twoDaysAgo,
    };

    expect(isDraftRecoverable(draft)).toBe(false);
  });

  it('should return false for empty draft', () => {
    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      lastModified: new Date().toISOString(),
    };

    expect(isDraftRecoverable(draft)).toBe(false);
  });

  it('should return true for recent draft with wodType', () => {
    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      wodType: 'AMRAP',
      lastModified: new Date().toISOString(),
    };

    expect(isDraftRecoverable(draft)).toBe(true);
  });

  it('should return true for recent draft with exercises', () => {
    const draft: CustomWorkoutDraft = {
      ...EMPTY_DRAFT,
      exercises: [
        {
          exerciseName: 'Deadlift',
          exerciseTag: 'weightlifting',
          orderIndex: 0,
          reps: 10,
        },
      ],
      lastModified: new Date().toISOString(),
    };

    expect(isDraftRecoverable(draft)).toBe(true);
  });
});
