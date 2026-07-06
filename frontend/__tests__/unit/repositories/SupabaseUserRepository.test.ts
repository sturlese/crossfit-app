import { SupabaseUserRepository } from '../../../src/repositories/implementations/SupabaseUserRepository';
import { supabase } from '../../../src/services/supabase';

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('SupabaseUserRepository', () => {
  let repository: SupabaseUserRepository;
  let mockFrom: jest.Mock;
  let mockSelect: jest.Mock;
  let mockEq: jest.Mock;
  let mockSingle: jest.Mock;
  let mockUpsert: jest.Mock;
  let mockUpdate: jest.Mock;
  let mockDelete: jest.Mock;

  const mockUserSettings = {
    id: 'settings-1',
    user_id: 'user-123',
    units_weight: 'kg',
    units_distance: 'km',
    sex: 'M',
    language: 'en',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new SupabaseUserRepository();

    // Setup chain mocks
    mockSingle = jest.fn();
    mockEq = jest.fn().mockReturnValue({ single: mockSingle });
    mockSelect = jest.fn().mockReturnValue({ eq: mockEq, single: mockSingle });
    mockUpsert = jest.fn().mockReturnValue({ select: jest.fn().mockReturnValue({ single: mockSingle }) });
    mockUpdate = jest.fn().mockReturnValue({ eq: jest.fn().mockReturnValue({ select: jest.fn().mockReturnValue({ single: mockSingle }) }) });
    mockDelete = jest.fn().mockReturnValue({ eq: jest.fn().mockResolvedValue({ error: null }) });

    mockFrom = jest.fn().mockReturnValue({
      select: mockSelect,
      upsert: mockUpsert,
      update: mockUpdate,
      delete: mockDelete,
    });

    (mockSupabase.from as jest.Mock) = mockFrom;
  });

  describe('getSettings', () => {
    it('should return user settings when found', async () => {
      mockSingle.mockResolvedValue({ data: mockUserSettings, error: null });

      const result = await repository.getSettings('user-123');

      expect(mockFrom).toHaveBeenCalledWith('user_settings');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('user_id', 'user-123');
      expect(result).toEqual(mockUserSettings);
    });

    it('should return null when no settings found (PGRST116)', async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'No rows found' }
      });

      const result = await repository.getSettings('user-123');

      expect(result).toBeNull();
    });

    it('should throw error for other database errors', async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: 'OTHER_ERROR', message: 'Database error' }
      });

      await expect(repository.getSettings('user-123'))
        .rejects.toThrow('Failed to get user settings: Database error');
    });

    it('should handle unexpected errors', async () => {
      mockSingle.mockRejectedValue(new Error('Network error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(repository.getSettings('user-123'))
        .rejects.toThrow('Network error');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('saveSettings', () => {
    it('should save user settings with default values', async () => {
      const selectMock = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: mockUserSettings, error: null })
      });
      mockUpsert.mockReturnValue({ select: selectMock });

      const result = await repository.saveSettings('user-123', {});

      expect(mockFrom).toHaveBeenCalledWith('user_settings');
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-123',
          units_weight: 'kg',
          units_distance: 'km',
          language: 'en',
        }),
        { onConflict: 'user_id' }
      );
      expect(result).toEqual(mockUserSettings);
    });

    it('should save user settings with provided values', async () => {
      const selectMock = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: mockUserSettings, error: null })
      });
      mockUpsert.mockReturnValue({ select: selectMock });

      await repository.saveSettings('user-123', {
        units_weight: 'lbs',
        units_distance: 'miles',
        sex: 'F',
        language: 'es',
      });

      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-123',
          units_weight: 'lbs',
          units_distance: 'miles',
          sex: 'F',
          language: 'es',
        }),
        { onConflict: 'user_id' }
      );
    });

    it('should include onboarding_completed when defined', async () => {
      const selectMock = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: mockUserSettings, error: null })
      });
      mockUpsert.mockReturnValue({ select: selectMock });

      await repository.saveSettings('user-123', { onboarding_completed: true });

      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          onboarding_completed: true,
        }),
        { onConflict: 'user_id' }
      );
    });

    it('should throw error on database failure', async () => {
      const selectMock = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: null, error: { message: 'Insert failed' } })
      });
      mockUpsert.mockReturnValue({ select: selectMock });

      await expect(repository.saveSettings('user-123', {}))
        .rejects.toThrow('Failed to save user settings: Insert failed');
    });
  });

  describe('updateSettings', () => {
    it('should update user settings', async () => {
      const singleMock = jest.fn().mockResolvedValue({ data: mockUserSettings, error: null });
      const selectMock = jest.fn().mockReturnValue({ single: singleMock });
      const eqMock = jest.fn().mockReturnValue({ select: selectMock });
      mockUpdate.mockReturnValue({ eq: eqMock });

      const result = await repository.updateSettings('user-123', { language: 'fr' });

      expect(mockFrom).toHaveBeenCalledWith('user_settings');
      expect(mockUpdate).toHaveBeenCalledWith({ language: 'fr' });
      expect(eqMock).toHaveBeenCalledWith('user_id', 'user-123');
      expect(result).toEqual(mockUserSettings);
    });

    it('should throw error on update failure', async () => {
      const singleMock = jest.fn().mockResolvedValue({ data: null, error: { message: 'Update failed' } });
      const selectMock = jest.fn().mockReturnValue({ single: singleMock });
      const eqMock = jest.fn().mockReturnValue({ select: selectMock });
      mockUpdate.mockReturnValue({ eq: eqMock });

      await expect(repository.updateSettings('user-123', {}))
        .rejects.toThrow('Failed to update user settings: Update failed');
    });
  });

  describe('deleteSettings', () => {
    it('should delete user settings', async () => {
      const eqMock = jest.fn().mockResolvedValue({ error: null });
      mockDelete.mockReturnValue({ eq: eqMock });

      await repository.deleteSettings('user-123');

      expect(mockFrom).toHaveBeenCalledWith('user_settings');
      expect(eqMock).toHaveBeenCalledWith('user_id', 'user-123');
    });

    it('should throw error on delete failure', async () => {
      const eqMock = jest.fn().mockResolvedValue({ error: { message: 'Delete failed' } });
      mockDelete.mockReturnValue({ eq: eqMock });

      await expect(repository.deleteSettings('user-123'))
        .rejects.toThrow('Failed to delete user settings: Delete failed');
    });
  });
});
