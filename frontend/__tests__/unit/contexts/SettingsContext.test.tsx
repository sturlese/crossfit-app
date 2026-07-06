import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { SettingsProvider, useSettings } from '../../../src/contexts/SettingsContext';

// Mock dependencies
const mockUser = { id: 'user-123', email: 'test@example.com' };
let mockIsAuthenticated = true;
let mockGetSettingsResult: any = null;
let mockSaveSettingsResult: any = null;
let mockRepositoryError: any = null;

jest.mock('../../../src/hooks/auth', () => ({
  useAuth: () => ({
    user: mockIsAuthenticated ? mockUser : null,
    isAuthenticated: mockIsAuthenticated,
  }),
}));

jest.mock('../../../src/hooks/repositories', () => ({
  useUserRepository: () => ({
    getSettings: jest.fn().mockImplementation(() => Promise.resolve(mockGetSettingsResult)),
    saveSettings: jest.fn().mockImplementation(() => Promise.resolve(mockSaveSettingsResult)),
    updateSettings: jest.fn().mockImplementation(() => Promise.resolve(null)),
    error: mockRepositoryError,
  }),
}));

jest.mock('../../../src/utils/deviceLanguageDetection', () => ({
  getDeviceLanguageWithMapping: jest.fn().mockReturnValue('en'),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SettingsProvider>{children}</SettingsProvider>
);

describe('SettingsContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsAuthenticated = true;
    mockGetSettingsResult = null;
    mockSaveSettingsResult = null;
    mockRepositoryError = null;
  });

  describe('useSettings hook', () => {
    it('should throw error when used outside provider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        renderHook(() => useSettings());
      }).toThrow('useSettings must be used within a SettingsProvider');

      consoleSpy.mockRestore();
    });

    it('should return default settings initially when not authenticated', async () => {
      mockIsAuthenticated = false;

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.settings).toEqual({
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        onboardingCompleted: undefined,
        excludedEquipment: [],
        sensitiveZones: [],
        experienceLevel: 'intermediate',
        fitnessGoal: 'maintenance',
      });
    });

    it('should return loading true initially', () => {
      const { result } = renderHook(() => useSettings(), { wrapper });

      expect(result.current.loading).toBe(true);
    });
  });

  describe('initializeSettings', () => {
    it('should load existing settings from repository', async () => {
      mockGetSettingsResult = {
        units_weight: 'lbs',
        units_distance: 'mi',
        sex: 'F',
        language: 'es',
        onboarding_completed: true,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.settings).toEqual({
        unitsWeight: 'lbs',
        unitsDistance: 'mi',
        sex: 'F',
        language: 'es',
        onboardingCompleted: true,
        excludedEquipment: [],
        sensitiveZones: [],
        experienceLevel: 'intermediate',
        fitnessGoal: 'maintenance',
      });
    });

    it('should create default settings when no existing settings', async () => {
      mockGetSettingsResult = null;
      mockSaveSettingsResult = {
        units_weight: 'kg',
        units_distance: 'km',
        sex: 'M',
        language: 'en',
        onboarding_completed: false,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.settings.onboardingCompleted).toBe(false);
    });

    it('should handle repository error gracefully', async () => {
      mockRepositoryError = { message: 'Database error' };
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should fall back to default settings
      expect(result.current.settings.unitsWeight).toBe('kg');
      consoleSpy.mockRestore();
    });

    it('should set default settings when user not authenticated', async () => {
      mockIsAuthenticated = false;

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.settings).toEqual({
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        onboardingCompleted: undefined,
        excludedEquipment: [],
        sensitiveZones: [],
        experienceLevel: 'intermediate',
        fitnessGoal: 'maintenance',
      });
    });

    it('should handle missing fields with defaults', async () => {
      mockGetSettingsResult = {
        units_weight: null,
        units_distance: null,
        sex: null,
        language: null,
        onboarding_completed: null,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should use defaults for null values
      expect(result.current.settings.unitsWeight).toBe('kg');
      expect(result.current.settings.unitsDistance).toBe('km');
      expect(result.current.settings.sex).toBe('M');
      expect(result.current.settings.language).toBe('en');
    });

    it('should treat existing users without onboarding_completed as completed', async () => {
      mockGetSettingsResult = {
        units_weight: 'kg',
        units_distance: 'km',
        sex: 'M',
        language: 'en',
        // onboarding_completed is undefined (existing user)
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Existing users without the field should be treated as completed
      expect(result.current.settings.onboardingCompleted).toBe(true);
    });
  });

  describe('context value', () => {
    it('should provide all required context methods', async () => {
      mockGetSettingsResult = {
        units_weight: 'kg',
        units_distance: 'km',
        sex: 'M',
        language: 'en',
        onboarding_completed: true,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Check all methods exist
      expect(typeof result.current.updateSettings).toBe('function');
      expect(typeof result.current.onSettingsChange).toBe('function');
      expect(typeof result.current.refreshExercises).toBe('function');
      expect(typeof result.current.applyDeviceLanguage).toBe('function');
      expect(typeof result.current.completeOnboarding).toBe('function');
    });

    it('should have settings object', async () => {
      mockGetSettingsResult = {
        units_weight: 'lbs',
        units_distance: 'mi',
        sex: 'F',
        language: 'es',
        onboarding_completed: true,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.settings).toBeDefined();
      expect(result.current.settings.unitsWeight).toBe('lbs');
      expect(result.current.settings.unitsDistance).toBe('mi');
      expect(result.current.settings.sex).toBe('F');
      expect(result.current.settings.language).toBe('es');
    });
  });

  describe('applyDeviceLanguage', () => {
    it('should not apply when user is null', async () => {
      mockIsAuthenticated = false;

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should not throw when user is null
      await expect(result.current.applyDeviceLanguage()).resolves.not.toThrow();
    });
  });

  describe('completeOnboarding', () => {
    it('should not complete when user is null', async () => {
      mockIsAuthenticated = false;

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should not throw when user is null
      await expect(result.current.completeOnboarding()).resolves.not.toThrow();
    });
  });

  describe('refreshExercises', () => {
    it('should be callable without error', async () => {
      mockGetSettingsResult = {
        units_weight: 'kg',
        units_distance: 'km',
        sex: 'M',
        language: 'en',
        onboarding_completed: true,
      };

      const { result } = renderHook(() => useSettings(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should not throw
      expect(() => {
        result.current.refreshExercises();
      }).not.toThrow();
    });
  });
});
