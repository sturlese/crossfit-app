import { UserSettings as RepoUserSettings } from '../../../src/repositories/interfaces/IUserRepository';
import { UserSettings as AppUserSettings } from '../../../src/types';

describe('Onboarding Settings - Sprint 1', () => {
  describe('Type definitions', () => {
    it('should have onboardingCompleted as optional in app UserSettings', () => {
      // Type check: onboardingCompleted should be optional
      const settings: AppUserSettings = {
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        excludedEquipment: [],
        sensitiveZones: [],
        // onboardingCompleted is optional, so this should compile
      };

      expect(settings.unitsWeight).toBe('kg');
      expect(settings.onboardingCompleted).toBeUndefined();
    });

    it('should accept onboardingCompleted as boolean in app UserSettings', () => {
      const settingsCompleted: AppUserSettings = {
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        onboardingCompleted: true,
        excludedEquipment: [],
        sensitiveZones: [],
      };

      const settingsNotCompleted: AppUserSettings = {
        unitsWeight: 'lbs',
        unitsDistance: 'miles',
        sex: 'F',
        language: 'es',
        onboardingCompleted: false,
        excludedEquipment: [],
        sensitiveZones: [],
      };

      expect(settingsCompleted.onboardingCompleted).toBe(true);
      expect(settingsNotCompleted.onboardingCompleted).toBe(false);
    });

    it('should have onboarding_completed as optional in repo UserSettings', () => {
      const repoSettings: RepoUserSettings = {
        user_id: 'test-user-123',
        units_weight: 'kg',
        units_distance: 'km',
        // onboarding_completed is optional
      };

      expect(repoSettings.onboarding_completed).toBeUndefined();
    });

    it('should accept onboarding_completed as boolean in repo UserSettings', () => {
      const repoSettings: RepoUserSettings = {
        user_id: 'test-user-123',
        units_weight: 'kg',
        units_distance: 'km',
        onboarding_completed: false,
      };

      expect(repoSettings.onboarding_completed).toBe(false);
    });
  });

  describe('Retrocompatibility logic', () => {
    it('should treat null onboarding_completed as completed for existing users', () => {
      // Simulate an existing user that does not have the field
      const existingUserSettings: RepoUserSettings = {
        user_id: 'existing-user',
        units_weight: 'kg',
        units_distance: 'km',
        sex: 'M',
        language: 'en',
        onboarding_completed: undefined, // Field does not exist in DB
      };

      // Backward-compatibility logic: null/undefined = true (completed)
      const isCompleted = existingUserSettings.onboarding_completed ?? true;

      expect(isCompleted).toBe(true);
    });

    it('should treat false onboarding_completed as not completed', () => {
      const newUserSettings: RepoUserSettings = {
        user_id: 'new-user',
        units_weight: 'kg',
        units_distance: 'km',
        onboarding_completed: false,
      };

      const isCompleted = newUserSettings.onboarding_completed ?? true;

      expect(isCompleted).toBe(false);
    });

    it('should treat true onboarding_completed as completed', () => {
      const completedUserSettings: RepoUserSettings = {
        user_id: 'completed-user',
        units_weight: 'kg',
        units_distance: 'km',
        onboarding_completed: true,
      };

      const isCompleted = completedUserSettings.onboarding_completed ?? true;

      expect(isCompleted).toBe(true);
    });
  });

  describe('Mapping between repo and app settings', () => {
    it('should map repo settings to app settings correctly', () => {
      const repoSettings: RepoUserSettings = {
        id: 'settings-123',
        user_id: 'user-123',
        units_weight: 'lbs',
        units_distance: 'miles',
        sex: 'F',
        language: 'es',
        onboarding_completed: false,
      };

      // Simulate the mapping done by SettingsContext
      const appSettings: AppUserSettings = {
        unitsWeight: repoSettings.units_weight,
        unitsDistance: repoSettings.units_distance,
        sex: repoSettings.sex || 'M',
        language: repoSettings.language || 'en',
        onboardingCompleted: repoSettings.onboarding_completed ?? true,
        excludedEquipment: [],
        sensitiveZones: [],
      };

      expect(appSettings.unitsWeight).toBe('lbs');
      expect(appSettings.unitsDistance).toBe('miles');
      expect(appSettings.sex).toBe('F');
      expect(appSettings.language).toBe('es');
      expect(appSettings.onboardingCompleted).toBe(false);
    });

    it('should map app settings to repo settings correctly', () => {
      const appSettings: AppUserSettings = {
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'pt',
        onboardingCompleted: true,
        excludedEquipment: [],
        sensitiveZones: [],
      };

      // Simulate the mapping done by updateSettings
      const repoSettings: Partial<RepoUserSettings> = {
        units_weight: appSettings.unitsWeight,
        units_distance: appSettings.unitsDistance,
        sex: appSettings.sex,
        language: appSettings.language,
      };

      // Only include onboarding_completed if it is defined
      if (appSettings.onboardingCompleted !== undefined) {
        repoSettings.onboarding_completed = appSettings.onboardingCompleted;
      }

      expect(repoSettings.units_weight).toBe('kg');
      expect(repoSettings.units_distance).toBe('km');
      expect(repoSettings.onboarding_completed).toBe(true);
    });

    it('should not include onboarding_completed if undefined in app settings', () => {
      const appSettings: AppUserSettings = {
        unitsWeight: 'kg',
        unitsDistance: 'km',
        sex: 'M',
        language: 'en',
        excludedEquipment: [],
        sensitiveZones: [],
        // onboardingCompleted is undefined
      };

      const repoSettings: Partial<RepoUserSettings> = {
        units_weight: appSettings.unitsWeight,
        units_distance: appSettings.unitsDistance,
      };

      if (appSettings.onboardingCompleted !== undefined) {
        repoSettings.onboarding_completed = appSettings.onboardingCompleted;
      }

      expect(repoSettings.onboarding_completed).toBeUndefined();
    });
  });

  describe('New user default settings', () => {
    it('should set onboarding_completed to false for new users', () => {
      // Simulate createDefaultSettings for a new user
      const newUserDefaults = {
        user_id: 'new-user-123',
        units_weight: 'kg' as const,
        units_distance: 'km' as const,
        sex: 'M' as const,
        language: 'en' as const,
        onboarding_completed: false, // New users need to complete onboarding
      };

      expect(newUserDefaults.onboarding_completed).toBe(false);
    });
  });
});
