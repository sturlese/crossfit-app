import { StateCreator } from 'zustand';
import { UserSettings } from '../../types';

export interface SettingsSlice {
  // State
  settings: UserSettings;
  isLoading: boolean;
  error: string | null;
  isDirty: boolean;
  
  // Actions
  setSettings: (settings: UserSettings) => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setDirty: (dirty: boolean) => void;
  
  // Reset
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  unitsWeight: 'kg',
  unitsDistance: 'km',
  sex: 'M',
  language: 'en',
  excludedEquipment: [],
  sensitiveZones: [],
};

export const createSettingsSlice: StateCreator<SettingsSlice> = (set, get) => ({
  // Initial state
  settings: DEFAULT_SETTINGS,
  isLoading: false,
  error: null,
  isDirty: false,
  
  // Actions
  setSettings: (settings) => set((state) => ({
    ...state,
    settings,
    isDirty: false,
    error: null,
  })),
  
  updateSettings: (updates) => set((state) => ({
    ...state,
    settings: { ...state.settings, ...updates },
    isDirty: true,
  })),
  
  setLoading: (isLoading) => set((state) => ({
    ...state,
    isLoading,
  })),
  
  setError: (error) => set((state) => ({
    ...state,
    error,
    isLoading: false,
  })),
  
  setDirty: (isDirty) => set((state) => ({
    ...state,
    isDirty,
  })),
  
  // Reset
  resetSettings: () => set({
    settings: DEFAULT_SETTINGS,
    isLoading: false,
    error: null,
    isDirty: false,
  }),
});