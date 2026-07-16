import { renderHook, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useExerciseCatalog } from '../../../src/hooks/useExerciseCatalog';
import { useAppStore } from '../../../src/store/store';
import { supabase } from '../../../src/services/supabase';
import { ExerciseCatalogEntry } from '../../../src/repositories/interfaces/IExerciseRepository';

// The sibling useExerciseCatalog suite mocks the whole store, which makes the
// loading flag inert. These tests drive the real store so the effect's
// re-entrancy is observable.
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

describe('useExerciseCatalog catalog loading', () => {
  const orderMock = jest.fn();

  const mockExercise: ExerciseCatalogEntry = {
    exercise_id: 1,
    name: 'Deadlift',
    demo_url: 'https://example.com/1',
    tag: 'weightlifting',
    equipment: 'barbell',
    affected_zones: ['legs'],
    active: true,
    sex: 'M',
    kg: 50,
    lbs: 110,
  };

  const rows = () => Promise.resolve({ data: [mockExercise], error: null });

  // A re-entrant effect only settles once the catalog is non-empty, so every
  // failure scenario yields rows after a few attempts. Without that escape
  // hatch the loop starves the event loop and the test times out instead of
  // reporting a readable call count.
  const yieldRowsAfter = (attempts: number, failure: () => Promise<unknown>) => {
    let calls = 0;
    orderMock.mockImplementation(() => {
      calls += 1;
      return calls > attempts ? rows() : failure();
    });
  };

  const settle = async () => {
    await act(async () => {
      await Promise.resolve();
    });
  };

  beforeEach(() => {
    // jest.config resets mocks between tests, which strips the implementations
    // jest.setup.js gives AsyncStorage; the persist middleware needs them back.
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);

    (supabase.from as jest.Mock).mockImplementation(() => ({
      select: () => ({
        or: () => ({ order: orderMock }),
      }),
    }));

    useAppStore.setState({
      exerciseCatalog: [],
      catalogLoading: false,
      catalogError: null,
    });
  });

  it('queries the catalog once when the response has rows', async () => {
    orderMock.mockImplementation(rows);

    renderHook(() => useExerciseCatalog());
    await settle();

    expect(orderMock).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().exerciseCatalog).toHaveLength(1);
  });

  it('does not re-query in a loop when the response has no rows', async () => {
    yieldRowsAfter(5, () => Promise.resolve({ data: [], error: null }));

    renderHook(() => useExerciseCatalog());
    await settle();

    expect(orderMock).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().exerciseCatalog).toHaveLength(0);
  });

  it('does not re-query in a loop when the query fails', async () => {
    yieldRowsAfter(5, () => Promise.resolve({ data: null, error: { message: 'boom' } }));

    renderHook(() => useExerciseCatalog());
    await settle();

    expect(orderMock).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().catalogError).toBe('boom');
  });

  it('does not re-query in a loop when the query throws', async () => {
    yieldRowsAfter(5, () => Promise.reject(new Error('offline')));

    renderHook(() => useExerciseCatalog());
    await settle();

    expect(orderMock).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().catalogError).toBe('Failed to load exercises');
  });

  it('does not query when the catalog is already populated', async () => {
    orderMock.mockImplementation(rows);
    useAppStore.setState({ exerciseCatalog: [mockExercise] });

    renderHook(() => useExerciseCatalog());
    await settle();

    expect(orderMock).not.toHaveBeenCalled();
  });
});
