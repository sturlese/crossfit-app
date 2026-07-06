import { StateCreator } from 'zustand';
import { ExerciseCatalogEntry, ExerciseFilters } from '../../repositories/interfaces/IExerciseRepository';

export interface ExerciseSlice {
  // Catalog state
  exerciseCatalog: ExerciseCatalogEntry[];
  catalogLoading: boolean;
  catalogError: string | null;
  lastFetchTime: Date | null;
  
  // Filter state
  activeFilters: ExerciseFilters;
  availableEquipment: string[];
  availableTags: string[];
  
  // Actions - Catalog
  setExerciseCatalog: (catalog: ExerciseCatalogEntry[]) => void;
  setCatalogLoading: (loading: boolean) => void;
  setCatalogError: (error: string | null) => void;
  setLastFetchTime: (time: Date) => void;
  
  // Actions - Filters
  setActiveFilters: (filters: ExerciseFilters) => void;
  updateFilters: (updates: Partial<ExerciseFilters>) => void;
  clearFilters: () => void;
  setAvailableEquipment: (equipment: string[]) => void;
  setAvailableTags: (tags: string[]) => void;
  
  // Utilities
  getFilteredExercises: () => ExerciseCatalogEntry[];
  isStale: () => boolean;
  
  // Reset
  resetExercises: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const createExerciseSlice: StateCreator<ExerciseSlice> = (set, get) => ({
  // Initial state
  exerciseCatalog: [],
  catalogLoading: false,
  catalogError: null,
  lastFetchTime: null,
  
  activeFilters: {},
  availableEquipment: [],
  availableTags: [],
  
  // Actions - Catalog
  setExerciseCatalog: (exerciseCatalog) => set((state) => ({
    ...state,
    exerciseCatalog,
    catalogError: null,
    lastFetchTime: new Date(),
  })),
  
  setCatalogLoading: (catalogLoading) => set((state) => ({
    ...state,
    catalogLoading,
  })),
  
  setCatalogError: (catalogError) => set((state) => ({
    ...state,
    catalogError,
    catalogLoading: false,
  })),
  
  setLastFetchTime: (lastFetchTime) => set((state) => ({
    ...state,
    lastFetchTime,
  })),
  
  // Actions - Filters
  setActiveFilters: (activeFilters) => set((state) => ({
    ...state,
    activeFilters,
  })),
  
  updateFilters: (updates) => set((state) => ({
    ...state,
    activeFilters: { ...state.activeFilters, ...updates },
  })),
  
  clearFilters: () => set((state) => ({
    ...state,
    activeFilters: {},
  })),
  
  setAvailableEquipment: (availableEquipment) => set((state) => ({
    ...state,
    availableEquipment,
  })),
  
  setAvailableTags: (availableTags) => set((state) => ({
    ...state,
    availableTags,
  })),
  
  // Utilities
  getFilteredExercises: () => {
    const state = get();
    const { exerciseCatalog, activeFilters } = state;
    
    if (!activeFilters || Object.keys(activeFilters).length === 0) {
      return exerciseCatalog;
    }
    
    return exerciseCatalog.filter(exercise => {
      // Apply tag filter
      if (activeFilters.tag && exercise.tag !== activeFilters.tag) {
        return false;
      }
      
      // Apply equipment filter (exclude)
      if (activeFilters.equipment?.length && activeFilters.equipment.includes(exercise.equipment)) {
        return false;
      }
      
      // Apply zones filter (exclude)
      if (activeFilters.excludeZones?.length && exercise.affected_zones) {
        const hasExcludedZone = exercise.affected_zones.some(zone => 
          activeFilters.excludeZones?.includes(zone)
        );
        if (hasExcludedZone) {
          return false;
        }
      }
      
      // Apply sex filter
      if (activeFilters.sex && exercise.sex && exercise.sex !== activeFilters.sex) {
        return false;
      }
      
      // Apply active filter
      if (activeFilters.active !== undefined && exercise.active !== activeFilters.active) {
        return false;
      }
      
      return true;
    });
  },
  
  isStale: () => {
    const state = get();
    if (!state.lastFetchTime) return true;
    
    const now = new Date().getTime();
    const lastFetch = state.lastFetchTime.getTime();
    return (now - lastFetch) > CACHE_DURATION;
  },
  
  // Reset
  resetExercises: () => set({
    exerciseCatalog: [],
    catalogLoading: false,
    catalogError: null,
    lastFetchTime: null,
    activeFilters: {},
    availableEquipment: [],
    availableTags: [],
  }),
});