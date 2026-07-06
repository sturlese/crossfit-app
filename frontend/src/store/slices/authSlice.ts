import { StateCreator } from 'zustand';
import { AuthUser, AuthProvider, AuthResult } from '../../services/auth/interfaces/types';

export interface AuthSlice {
  // State
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  
  // Computed
  canAccess: boolean;
  
  // Reset
  resetAuth: () => void;
}

export const createAuthSlice: StateCreator<AuthSlice> = (set, get) => ({
  // Initial state
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
  
  // Actions
  setUser: (user) => set((state) => ({
    ...state,
    user,
    isAuthenticated: !!user,
    canAccess: !!user && !state.isLoading,
    error: null
  })),
  
  setLoading: (isLoading) => set((state) => ({
    ...state,
    isLoading,
    canAccess: state.isAuthenticated && !isLoading
  })),
  
  setError: (error) => set((state) => ({ 
    ...state, 
    error,
    isLoading: false 
  })),
  
  setAuthenticated: (isAuthenticated) => set((state) => ({
    ...state,
    isAuthenticated,
    canAccess: isAuthenticated && !state.isLoading
  })),
  
  // Computed - as a function to avoid get() being called during store creation
  canAccess: false,
  
  // Reset
  resetAuth: () => set({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    canAccess: false,
    error: null,
  }),
});