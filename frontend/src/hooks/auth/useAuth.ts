import { useState, useEffect, useCallback, useMemo } from 'react';
import { authService as defaultAuthService } from '../../services/auth';
import { serviceContainer } from '../../di/ServiceContainer';
import { IAuthService } from '../../services/auth/interfaces/IAuthService';
import { AuthState, AuthProvider, AuthResult } from '../../services/auth/interfaces/types';

interface UseAuthOptions {
  /** Optional auth service for dependency injection (useful for testing) */
  service?: IAuthService;
}

/**
 * Gets the auth service from the ServiceContainer if available,
 * otherwise falls back to the default singleton.
 */
const getAuthService = (): IAuthService => {
  try {
    if (serviceContainer.has('auth')) {
      return serviceContainer.get<IAuthService>('auth');
    }
  } catch {
    // Fall through to default
  }
  return defaultAuthService;
};

/**
 * Hook for authentication state and actions.
 *
 * @param options - Optional configuration
 * @param options.service - Custom auth service (defaults to ServiceContainer or singleton)
 *
 * @example
 * // Normal usage (production)
 * const { user, signIn, signOut } = useAuth();
 *
 * @example
 * // Testing with mock service
 * const { result } = renderHook(() => useAuth({ service: mockAuthService }));
 */
export const useAuth = (options: UseAuthOptions = {}) => {
  const service = options.service ?? getAuthService();

  const [authState, setAuthState] = useState<AuthState>(service.currentState);

  useEffect(() => {
    // Initialize auth service
    service.initialize();

    // Subscribe to auth state changes
    const unsubscribe = service.onAuthStateChanged(setAuthState);

    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [service]);

  const signIn = useCallback(async (provider: AuthProvider): Promise<AuthResult> => {
    return service.signIn(provider);
  }, [service]);

  const signOut = useCallback(async (): Promise<void> => {
    return service.signOut();
  }, [service]);

  const refreshSession = useCallback(async (): Promise<AuthResult> => {
    return service.refreshSession();
  }, [service]);

  const getCurrentUser = useCallback(async () => {
    return service.getCurrentUser();
  }, [service]);

  const getAvailableProviders = useCallback(() => {
    return service.getAvailableProviders();
  }, [service]);

  const isProviderAvailable = useCallback((provider: AuthProvider) => {
    return service.isProviderAvailable(provider);
  }, [service]);

  return useMemo(() => ({
    // State
    user: authState.user,
    isLoading: authState.isLoading,
    isAuthenticated: authState.isAuthenticated,
    error: authState.error,

    // Actions
    signIn,
    signOut,
    refreshSession,
    getCurrentUser,

    // Utilities
    getAvailableProviders,
    isProviderAvailable,
  }), [
    authState,
    signIn,
    signOut,
    refreshSession,
    getCurrentUser,
    getAvailableProviders,
    isProviderAvailable,
  ]);
};
