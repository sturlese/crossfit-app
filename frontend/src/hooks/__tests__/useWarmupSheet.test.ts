import { renderHook, act } from '@testing-library/react-native';
import { useWarmupSheet } from '../useWarmupSheet';
import { WarmupStep } from '../../types/wod';

describe('useWarmupSheet', () => {
  const mockWarmup: WarmupStep[] = [
    {
      name: 'Jumping Jacks',
      duration: '60 seconds',
      type: 'general',
      description: 'Cardio exercise'
    },
    {
      name: 'Push-ups',
      reps: '10 reps',
      type: 'specific',
      description: 'Upper body exercise'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    expect(result.current.isOpen).toBe(false);
    expect(result.current.totalDuration).toBe('10 min');
    expect(result.current.sheetRef.current).toBeNull();
  });

  it('provides all required functions', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    expect(typeof result.current.openSheet).toBe('function');
    expect(typeof result.current.closeSheet).toBe('function');
    expect(typeof result.current.handleSheetChanges).toBe('function');
  });

  it('openSheet logs error when ref is null', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    act(() => {
      result.current.openSheet();
    });

    // Should log error when ref is null
    expect(console.error).toHaveBeenCalledWith('[WarmupSheet]', 'Sheet ref is null');
    // State should remain false since ref was null
    expect(result.current.isOpen).toBe(false);
  });

  it('closeSheet handles null ref gracefully', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    // Should not throw when ref is null
    act(() => {
      result.current.closeSheet();
    });

    expect(result.current.isOpen).toBe(false);
  });

  it('handleSheetChanges updates isOpen state correctly', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    // Open state (index >= 0)
    act(() => {
      result.current.handleSheetChanges(0);
    });
    expect(result.current.isOpen).toBe(true);

    // Still open at index 1
    act(() => {
      result.current.handleSheetChanges(1);
    });
    expect(result.current.isOpen).toBe(true);

    // Close state (index = -1)
    act(() => {
      result.current.handleSheetChanges(-1);
    });
    expect(result.current.isOpen).toBe(false);
  });

  it('returns fixed totalDuration of 10 min', () => {
    const { result } = renderHook(() => useWarmupSheet(mockWarmup));

    expect(result.current.totalDuration).toBe('10 min');
  });

  it('returns stable reference for functions across rerenders', () => {
    const { result, rerender } = renderHook(() => useWarmupSheet(mockWarmup));

    const initialOpenSheet = result.current.openSheet;
    const initialCloseSheet = result.current.closeSheet;
    const initialHandleSheetChanges = result.current.handleSheetChanges;

    rerender(undefined);

    expect(result.current.openSheet).toBe(initialOpenSheet);
    expect(result.current.closeSheet).toBe(initialCloseSheet);
    expect(result.current.handleSheetChanges).toBe(initialHandleSheetChanges);
  });

  it('works with empty warmup array', () => {
    const { result } = renderHook(() => useWarmupSheet([]));

    expect(result.current.isOpen).toBe(false);
    expect(result.current.totalDuration).toBe('10 min');
    expect(typeof result.current.openSheet).toBe('function');
    expect(typeof result.current.closeSheet).toBe('function');
  });
});
