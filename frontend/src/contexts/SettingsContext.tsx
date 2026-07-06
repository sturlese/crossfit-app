import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { UserSettings } from '../types';
import { useAuth } from '../hooks/auth';
import { useUserRepository } from '../hooks/repositories';
import { getDeviceLanguageWithMapping } from '../utils/deviceLanguageDetection';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createLogger } from '../services/logging';

const log = createLogger('Settings');

const DEFAULT_SETTINGS: UserSettings = {
  unitsWeight: 'kg',
  unitsDistance: 'km',
  sex: 'M',
  language: 'en',
  onboardingCompleted: undefined,
  excludedEquipment: [],
  sensitiveZones: [],
  experienceLevel: 'intermediate',
  fitnessGoal: 'maintenance',
};

interface SettingsContextType {
  settings: UserSettings;
  loading: boolean;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  onSettingsChange: (callback: (settings: UserSettings) => void) => void;
  refreshExercises: () => void;
  applyDeviceLanguage: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [changeListeners, setChangeListeners] = useState<((settings: UserSettings) => void)[]>([]);
  const [refreshListeners, setRefreshListeners] = useState<(() => void)[]>([]);

  const { user, isAuthenticated } = useAuth();
  const userRepository = useUserRepository();

  const notifySettingsChange = useCallback((newSettings: UserSettings) => {
    changeListeners.forEach(listener => listener(newSettings));
  }, [changeListeners]);

  const notifyRefreshExercises = useCallback(() => {
    refreshListeners.forEach(listener => listener());
  }, [refreshListeners]);

  const createDefaultSettings = useCallback(async (userId: string): Promise<UserSettings> => {
    const deviceLanguage = getDeviceLanguageWithMapping();

    const defaultSettings = {
      user_id: userId,
      units_weight: DEFAULT_SETTINGS.unitsWeight,
      units_distance: DEFAULT_SETTINGS.unitsDistance,
      sex: DEFAULT_SETTINGS.sex,
      language: deviceLanguage as 'en' | 'es' | 'pt' | 'it' | 'fr',
      onboarding_completed: false,
      excluded_equipment: DEFAULT_SETTINGS.excludedEquipment,
      sensitive_zones: DEFAULT_SETTINGS.sensitiveZones,
      experience_level: DEFAULT_SETTINGS.experienceLevel,
      fitness_goal: DEFAULT_SETTINGS.fitnessGoal,
    };

    const savedSettings = await userRepository.saveSettings(userId, defaultSettings);

    if (savedSettings) {
      return {
        unitsWeight: savedSettings.units_weight,
        unitsDistance: savedSettings.units_distance,
        sex: savedSettings.sex,
        language: (savedSettings.language || deviceLanguage) as 'en' | 'es' | 'pt' | 'it' | 'fr',
        onboardingCompleted: savedSettings.onboarding_completed ?? false,
        excludedEquipment: savedSettings.excluded_equipment || [],
        sensitiveZones: savedSettings.sensitive_zones || [],
        experienceLevel: savedSettings.experience_level || 'intermediate',
        fitnessGoal: savedSettings.fitness_goal || 'maintenance',
      };
    }

    return {
      ...DEFAULT_SETTINGS,
      language: deviceLanguage as 'en' | 'es' | 'pt' | 'it' | 'fr',
      onboardingCompleted: false,
      experienceLevel: 'intermediate',
      fitnessGoal: 'maintenance',
    };
  }, [userRepository]);

  useEffect(() => {
    const initializeSettings = async () => {
      try {
        if (!user || !isAuthenticated) {
          setSettings(DEFAULT_SETTINGS);
          setLoading(false);
          return;
        }

        setLoading(true);

        const existingSettings = await userRepository.getSettings(user.id);

        if (userRepository.error) {
          log.error('Error loading settings:', userRepository.error);
          setSettings(DEFAULT_SETTINGS);
          setLoading(false);
          return;
        }

        if (existingSettings) {
          const userSettings: UserSettings = {
            unitsWeight: existingSettings.units_weight || DEFAULT_SETTINGS.unitsWeight,
            unitsDistance: existingSettings.units_distance || DEFAULT_SETTINGS.unitsDistance,
            sex: existingSettings.sex || DEFAULT_SETTINGS.sex,
            language: existingSettings.language || DEFAULT_SETTINGS.language,
            // Backward compatibility: existing users without the field are considered completed
            onboardingCompleted: existingSettings.onboarding_completed ?? true,
            excludedEquipment: existingSettings.excluded_equipment || [],
            sensitiveZones: existingSettings.sensitive_zones || [],
            experienceLevel: existingSettings.experience_level || 'intermediate',
            fitnessGoal: existingSettings.fitness_goal || 'maintenance',
          };
          setSettings(userSettings);
          // Persist language to AsyncStorage for i18n initialization
          await AsyncStorage.setItem('userSettings', JSON.stringify(userSettings));
          notifySettingsChange(userSettings);
        } else {
          const defaultSettings = await createDefaultSettings(user.id);
          setSettings(defaultSettings);
          // Persist language to AsyncStorage for i18n initialization
          await AsyncStorage.setItem('userSettings', JSON.stringify(defaultSettings));
          notifySettingsChange(defaultSettings);
        }
      } catch (error) {
        log.error('Error initializing settings:', error);
        setSettings(DEFAULT_SETTINGS);
      } finally {
        setLoading(false);
      }
    };

    initializeSettings();
  }, [user, isAuthenticated]);

  const updateSettings = useCallback(async (newSettings: Partial<UserSettings>) => {
    try {
      if (!user) return;

      // Get current settings and compute updated settings
      const updatedSettings = { ...settings, ...newSettings };

      // Update local state immediately for responsive UI
      setSettings(updatedSettings);

      // Persist language to AsyncStorage for i18n initialization
      AsyncStorage.setItem('userSettings', JSON.stringify(updatedSettings)).catch(error => {
        log.warn('Failed to persist settings to AsyncStorage:', error);
      });

      notifySettingsChange(updatedSettings);

      const settingsData: Record<string, unknown> = {
        units_weight: updatedSettings.unitsWeight,
        units_distance: updatedSettings.unitsDistance,
        sex: updatedSettings.sex,
        language: updatedSettings.language,
        excluded_equipment: updatedSettings.excludedEquipment,
        sensitive_zones: updatedSettings.sensitiveZones,
        experience_level: updatedSettings.experienceLevel,
        fitness_goal: updatedSettings.fitnessGoal,
      };

      // Only include onboarding_completed if it is defined
      if (updatedSettings.onboardingCompleted !== undefined) {
        settingsData.onboarding_completed = updatedSettings.onboardingCompleted;
      }

      const savedSettings = await userRepository.updateSettings(user.id, settingsData);

      if (userRepository.error) {
        log.error('Error updating settings:', userRepository.error);
        return;
      }

      if (savedSettings) {
        notifyRefreshExercises();
      }
    } catch (e) {
      log.error('Error in updateSettings:', e);
    }
  }, [user, settings, userRepository, notifySettingsChange, notifyRefreshExercises]);

  const onSettingsChange = useCallback((callback: (settings: UserSettings) => void) => {
    setChangeListeners(prev => [...prev, callback]);
    return () => {
      setChangeListeners(prev => prev.filter(listener => listener !== callback));
    };
  }, []);

  const refreshExercises = useCallback(() => {
    notifyRefreshExercises();
  }, [notifyRefreshExercises]);

  const applyDeviceLanguage = useCallback(async () => {
    try {
      if (!user) return;

      const deviceLanguage = getDeviceLanguageWithMapping();
      await updateSettings({
        language: deviceLanguage as 'en' | 'es' | 'pt' | 'it' | 'fr'
      });
    } catch (error) {
      log.error('Error applying device language:', error);
    }
  }, [user, updateSettings]);

  const completeOnboarding = useCallback(async () => {
    try {
      if (!user) return;
      await updateSettings({ onboardingCompleted: true });
    } catch (error) {
      log.error('Error completing onboarding:', error);
      throw error;
    }
  }, [user, updateSettings]);

  const contextValue = useMemo(() => ({
    settings,
    loading,
    updateSettings,
    onSettingsChange,
    refreshExercises,
    applyDeviceLanguage,
    completeOnboarding,
  }), [settings, loading, updateSettings, onSettingsChange, refreshExercises, applyDeviceLanguage, completeOnboarding]);

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};