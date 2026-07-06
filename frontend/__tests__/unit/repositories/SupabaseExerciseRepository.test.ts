import { SupabaseExerciseRepository } from '../../../src/repositories/implementations/SupabaseExerciseRepository';
import { supabase } from '../../../src/services/supabase';

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('SupabaseExerciseRepository', () => {
  let repository: SupabaseExerciseRepository;
  let mockFrom: jest.Mock;

  const mockExercises = [
    { exercise_id: 1, name: 'Squat', tag: 'weightlifting', equipment: 'barbell', affected_zones: ['knee'] },
    { exercise_id: 2, name: 'Push-up', tag: 'gymnastics', equipment: 'bodyweight', affected_zones: [] },
    { exercise_id: 3, name: 'Running', tag: 'monostructural', equipment: 'none', affected_zones: ['knee'] },
    { exercise_id: 4, name: 'Pull-up', tag: 'gymnastics', equipment: 'pullup_bar', affected_zones: ['shoulder'] },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new SupabaseExerciseRepository();
    mockFrom = jest.fn();
    (mockSupabase.from as jest.Mock) = mockFrom;
  });

  describe('getExerciseCatalog', () => {
    it('should return all exercises without filters', async () => {
      const mockSelect = jest.fn().mockResolvedValue({ data: mockExercises, error: null });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseCatalog();

      expect(mockFrom).toHaveBeenCalledWith('exercise_catalog_view');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(result).toEqual(mockExercises);
    });

    it('should filter by tag', async () => {
      const mockEq = jest.fn().mockResolvedValue({ data: [mockExercises[0]], error: null });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseCatalog({ tag: 'weightlifting' });

      expect(mockEq).toHaveBeenCalledWith('tag', 'weightlifting');
      expect(result).toHaveLength(1);
    });

    it('should filter by sex', async () => {
      const mockOr = jest.fn().mockResolvedValue({ data: mockExercises, error: null });
      const mockSelect = jest.fn().mockReturnValue({ or: mockOr });
      mockFrom.mockReturnValue({ select: mockSelect });

      await repository.getExerciseCatalog({ sex: 'M' });

      expect(mockOr).toHaveBeenCalledWith('sex.is.null,sex.eq.M');
    });

    it('should filter by active status', async () => {
      const mockEq = jest.fn().mockResolvedValue({ data: mockExercises, error: null });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      await repository.getExerciseCatalog({ active: true });

      expect(mockEq).toHaveBeenCalledWith('active', true);
    });

    it('should apply client-side equipment filter', async () => {
      const mockSelect = jest.fn().mockResolvedValue({ data: mockExercises, error: null });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseCatalog({ equipment: ['barbell'] });

      // Should exclude exercises with barbell
      expect(result.find(ex => ex.equipment === 'barbell')).toBeUndefined();
    });

    it('should apply client-side zone exclusion filter', async () => {
      const mockSelect = jest.fn().mockResolvedValue({ data: mockExercises, error: null });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseCatalog({ excludeZones: ['knee'] });

      // Should exclude exercises affecting knee
      expect(result.every(ex => !ex.affected_zones?.includes('knee'))).toBe(true);
    });

    it('should return empty array on error', async () => {
      const mockSelect = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Database error' }
      });
      mockFrom.mockReturnValue({ select: mockSelect });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getExerciseCatalog()).rejects.toThrow('Failed to get exercise catalog');
      consoleSpy.mockRestore();
    });

    it('should handle null data gracefully', async () => {
      const mockSelect = jest.fn().mockResolvedValue({ data: null, error: null });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseCatalog();

      expect(result).toEqual([]);
    });

    it('should combine multiple filters', async () => {
      const mockEq = jest.fn().mockReturnValue({
        or: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ data: mockExercises, error: null }),
        }),
      });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      await repository.getExerciseCatalog({
        tag: 'weightlifting',
        sex: 'M',
        active: true
      });

      expect(mockEq).toHaveBeenCalled();
    });
  });

  describe('getExerciseById', () => {
    it('should return exercise by id', async () => {
      const mockSingle = jest.fn().mockResolvedValue({ data: mockExercises[0], error: null });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseById(1);

      expect(mockFrom).toHaveBeenCalledWith('exercise_catalog_view');
      expect(mockEq).toHaveBeenCalledWith('exercise_id', 1);
      expect(result).toEqual(mockExercises[0]);
    });

    it('should return null when not found (PGRST116)', async () => {
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' }
      });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExerciseById(999);

      expect(result).toBeNull();
    });

    it('should throw on other errors', async () => {
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'OTHER', message: 'Database error' }
      });
      const mockEq = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getExerciseById(1)).rejects.toThrow('Failed to get exercise');
      consoleSpy.mockRestore();
    });
  });

  describe('getExercisesByTag', () => {
    it('should return exercises by tag', async () => {
      const gymExercises = mockExercises.filter(ex => ex.tag === 'gymnastics');
      const mockEq = jest.fn().mockResolvedValue({ data: gymExercises, error: null });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExercisesByTag('gymnastics');

      expect(mockEq).toHaveBeenCalledWith('tag', 'gymnastics');
      expect(result).toEqual(gymExercises);
    });

    it('should return empty array when no exercises match', async () => {
      const mockEq = jest.fn().mockResolvedValue({ data: [], error: null });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExercisesByTag('unknown');

      expect(result).toEqual([]);
    });

    it('should throw on error', async () => {
      const mockEq = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Database error' }
      });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getExercisesByTag('gymnastics')).rejects.toThrow('Failed to get exercises by tag');
      consoleSpy.mockRestore();
    });

    it('should handle null data gracefully', async () => {
      const mockEq = jest.fn().mockResolvedValue({ data: null, error: null });
      const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getExercisesByTag('gymnastics');

      expect(result).toEqual([]);
    });
  });

  describe('getAvailableEquipment', () => {
    it('should return unique equipment list', async () => {
      const equipmentData = [
        { equipment: 'barbell' },
        { equipment: 'dumbbell' },
        { equipment: 'barbell' }, // duplicate
        { equipment: 'kettlebell' },
      ];
      const mockNot = jest.fn().mockResolvedValue({ data: equipmentData, error: null });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getAvailableEquipment();

      expect(result).toEqual(['barbell', 'dumbbell', 'kettlebell']); // sorted and unique
    });

    it('should return sorted list', async () => {
      const equipmentData = [
        { equipment: 'kettlebell' },
        { equipment: 'barbell' },
        { equipment: 'dumbbell' },
      ];
      const mockNot = jest.fn().mockResolvedValue({ data: equipmentData, error: null });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getAvailableEquipment();

      expect(result).toEqual(['barbell', 'dumbbell', 'kettlebell']);
    });

    it('should handle null equipment values', async () => {
      const equipmentData = [
        { equipment: 'barbell' },
        { equipment: null },
        { equipment: 'dumbbell' },
      ];
      const mockNot = jest.fn().mockResolvedValue({ data: equipmentData, error: null });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getAvailableEquipment();

      expect(result).not.toContain(null);
    });

    it('should throw on error', async () => {
      const mockNot = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Database error' }
      });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getAvailableEquipment()).rejects.toThrow('Failed to get available equipment');
      consoleSpy.mockRestore();
    });
  });

  describe('getAvailableTags', () => {
    it('should return unique tags list', async () => {
      const tagData = [
        { tag: 'weightlifting' },
        { tag: 'gymnastics' },
        { tag: 'weightlifting' }, // duplicate
        { tag: 'monostructural' },
      ];
      const mockNot = jest.fn().mockResolvedValue({ data: tagData, error: null });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getAvailableTags();

      expect(result).toEqual(['gymnastics', 'monostructural', 'weightlifting']); // sorted and unique
    });

    it('should handle null tag values', async () => {
      const tagData = [
        { tag: 'weightlifting' },
        { tag: null },
        { tag: 'gymnastics' },
      ];
      const mockNot = jest.fn().mockResolvedValue({ data: tagData, error: null });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });

      const result = await repository.getAvailableTags();

      expect(result).not.toContain(null);
    });

    it('should throw on error', async () => {
      const mockNot = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Database error' }
      });
      const mockSelect = jest.fn().mockReturnValue({ not: mockNot });
      mockFrom.mockReturnValue({ select: mockSelect });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getAvailableTags()).rejects.toThrow('Failed to get available tags');
      consoleSpy.mockRestore();
    });
  });
});
