import { renderHook, act } from '@testing-library/react-native';
import { useExerciseCatalog } from '../../../src/hooks/useExerciseCatalog';
import { useExercises } from '../../../src/store/store';
import { ExerciseCatalogEntry } from '../../../src/repositories/interfaces/IExerciseRepository';

// Mock the store
jest.mock('../../../src/store/store', () => ({
  useExercises: jest.fn(),
  useAppStore: jest.fn(() => ({ sex: 'male' })),
}));

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        or: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    })),
  },
}));

describe('useExerciseCatalog', () => {
  const mockUseExercises = useExercises as jest.Mock;

  const createMockExercise = (
    id: string,
    overrides?: Partial<ExerciseCatalogEntry>
  ): ExerciseCatalogEntry => ({
    exercise_id: Number(id),
    name: `Exercise ${id}`,
    demo_url: `https://example.com/${id}`,
    tag: 'weightlifting',
    equipment: 'barbell',
    affected_zones: ['legs'],
    active: true,
    sex: 'M',
    kg: 50,
    lbs: 110,
    ...overrides,
  });

  const mockExercises = [
    createMockExercise('1', { name: 'Deadlift', tag: 'weightlifting' }),
    createMockExercise('2', { name: 'Back Squat', tag: 'weightlifting' }),
    createMockExercise('3', { name: 'Pull Up', tag: 'gymnastics' }),
    createMockExercise('4', { name: 'Running', tag: 'monostructural' }),
    createMockExercise('5', { name: 'Burpee', tag: 'gymnastics', active: false }),
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseExercises.mockReturnValue({
      exerciseCatalog: mockExercises,
      catalogLoading: false,
      catalogError: null,
      setExerciseCatalog: jest.fn(),
      setCatalogLoading: jest.fn(),
      setCatalogError: jest.fn(),
    });
  });

  describe('Initial State', () => {
    it('should return filtered active exercises', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      // Should filter out inactive exercises
      expect(result.current.exercises).toHaveLength(4);
      expect(result.current.exercises.every((e) => e.active !== false)).toBe(true);
    });

    it('should have null selectedCategory initially', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.selectedCategory).toBeNull();
    });

    it('should have empty searchTerm initially', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.searchTerm).toBe('');
    });

    it('should return all active exercises in filteredExercises initially', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.filteredExercises).toHaveLength(4);
    });

    it('should provide categories', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.categories).toHaveLength(3);
      expect(result.current.categories.map((c) => c.tag)).toEqual([
        'weightlifting',
        'gymnastics',
        'monostructural',
      ]);
    });
  });

  describe('Loading and Error State', () => {
    it('should return loading state from store', () => {
      mockUseExercises.mockReturnValue({
        exerciseCatalog: [],
        catalogLoading: true,
        catalogError: null,
      });

      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.isLoading).toBe(true);
    });

    it('should return error state from store', () => {
      mockUseExercises.mockReturnValue({
        exerciseCatalog: [],
        catalogLoading: false,
        catalogError: 'Failed to load',
        setExerciseCatalog: jest.fn(),
        setCatalogLoading: jest.fn(),
        setCatalogError: jest.fn(),
      });

      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.error).toBe('Failed to load');
    });
  });

  describe('Category Filtering', () => {
    it('should filter by selected category', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('weightlifting');
      });

      expect(result.current.selectedCategory).toBe('weightlifting');
      expect(result.current.filteredExercises).toHaveLength(2);
      expect(result.current.filteredExercises.every((e) => e.tag === 'weightlifting')).toBe(true);
    });

    it('should filter by gymnastics category', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('gymnastics');
      });

      // Only 1 because the Burpee is inactive
      expect(result.current.filteredExercises).toHaveLength(1);
      expect(result.current.filteredExercises[0].name).toBe('Pull Up');
    });

    it('should return all exercises when category is null', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('weightlifting');
      });

      act(() => {
        result.current.setSelectedCategory(null);
      });

      expect(result.current.filteredExercises).toHaveLength(4);
    });
  });

  describe('Search Filtering', () => {
    it('should filter by search term', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSearchTerm('Squat');
      });

      expect(result.current.searchTerm).toBe('Squat');
      expect(result.current.filteredExercises).toHaveLength(1);
      expect(result.current.filteredExercises[0].name).toBe('Back Squat');
    });

    it('should be case-insensitive', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSearchTerm('DEADLIFT');
      });

      expect(result.current.filteredExercises).toHaveLength(1);
      expect(result.current.filteredExercises[0].name).toBe('Deadlift');
    });

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSearchTerm('xyz123');
      });

      expect(result.current.filteredExercises).toHaveLength(0);
    });
  });

  describe('Combined Filtering', () => {
    it('should filter by both category and search', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('weightlifting');
        result.current.setSearchTerm('Squat');
      });

      expect(result.current.filteredExercises).toHaveLength(1);
      expect(result.current.filteredExercises[0].name).toBe('Back Squat');
    });

    it('should return empty when category matches but search does not', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('gymnastics');
        result.current.setSearchTerm('Deadlift');
      });

      expect(result.current.filteredExercises).toHaveLength(0);
    });
  });

  describe('Clear Filters', () => {
    it('should clear all filters', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      act(() => {
        result.current.setSelectedCategory('weightlifting');
        result.current.setSearchTerm('Squat');
      });

      expect(result.current.filteredExercises).toHaveLength(1);

      act(() => {
        result.current.clearFilters();
      });

      expect(result.current.selectedCategory).toBeNull();
      expect(result.current.searchTerm).toBe('');
      expect(result.current.filteredExercises).toHaveLength(4);
    });
  });

  describe('Grouped Exercises', () => {
    it('should return exercises grouped by category', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.groupedExercises.weightlifting).toHaveLength(2);
      expect(result.current.groupedExercises.gymnastics).toHaveLength(1); // Burpee is inactive
      expect(result.current.groupedExercises.monostructural).toHaveLength(1);
    });
  });

  describe('Category Counts', () => {
    it('should return correct counts for each category', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      expect(result.current.categoryCounts.weightlifting).toBe(2);
      expect(result.current.categoryCounts.gymnastics).toBe(1); // Burpee is inactive
      expect(result.current.categoryCounts.monostructural).toBe(1);
    });
  });

  describe('Helper Functions', () => {
    it('should provide getCategoryInfo function', () => {
      const { result } = renderHook(() => useExerciseCatalog());

      const info = result.current.getCategoryInfo('weightlifting');
      expect(info.tag).toBe('weightlifting');
      expect(info.label).toBe('Weightlifting');
    });

    it('should provide getExerciseFieldConfig function', () => {
      const { result } = renderHook(() => useExerciseCatalog());
      const exercise = createMockExercise('test', { tag: 'weightlifting' });

      const config = result.current.getExerciseFieldConfig(exercise);
      expect(config.hasReps).toBe(true);
      expect(config.hasWeight).toBe(true);
    });

    it('should provide getExerciseDefaultValues function', () => {
      const { result } = renderHook(() => useExerciseCatalog());
      const exercise = createMockExercise('test', {
        tag: 'weightlifting',
        kg: 60,
        lbs: 132,
      });

      const defaults = result.current.getExerciseDefaultValues(exercise, 'kg');
      expect(defaults.reps).toBe(10);
      expect(defaults.weight).toBe(60);
      expect(defaults.unit).toBe('kg');
    });
  });
});
