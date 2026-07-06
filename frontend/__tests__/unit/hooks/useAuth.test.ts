import { renderHook, act } from '@testing-library/react-native';
import { useAuth } from '../../../src/hooks/auth/useAuth';
import { IAuthService } from '../../../src/services/auth/interfaces/IAuthService';
import { AuthState, AuthProvider, AuthUser } from '../../../src/services/auth/interfaces/types';

/**
 * Creates a mock auth service for testing.
 * Each test gets a fresh instance to avoid state leaking between tests.
 */
function createMockAuthService(): IAuthService & {
  _listeners: Set<(state: AuthState) => void>;
  _state: AuthState;
  _triggerStateChange: (state: Partial<AuthState>) => void;
} {
  const listeners = new Set<(state: AuthState) => void>();
  let state: AuthState = {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,
  };

  const triggerStateChange = (updates: Partial<AuthState>) => {
    state = { ...state, ...updates };
    listeners.forEach(listener => listener(state));
  };

  return {
    _listeners: listeners,
    _state: state,
    _triggerStateChange: triggerStateChange,

    get currentState() {
      return state;
    },

    initialize: jest.fn().mockResolvedValue(undefined),

    signIn: jest.fn().mockImplementation(async (provider: AuthProvider) => {
      const user: AuthUser = {
        id: 'test-user-123',
        email: 'test@example.com',
        name: 'Test User',
        provider,
      };
      triggerStateChange({ user, isAuthenticated: true, error: null });
      return { success: true, user };
    }),

    signOut: jest.fn().mockImplementation(async () => {
      triggerStateChange({ user: null, isAuthenticated: false, error: null });
    }),

    getCurrentUser: jest.fn().mockImplementation(async () => state.user),

    refreshSession: jest.fn().mockImplementation(async () => {
      if (state.user) {
        return { success: true, user: state.user };
      }
      return { success: false, error: { code: 'NO_USER', message: 'No user to refresh' } };
    }),

    onAuthStateChanged: jest.fn().mockImplementation((callback: (state: AuthState) => void) => {
      listeners.add(callback);
      callback(state);
      return () => listeners.delete(callback);
    }),

    getAvailableProviders: jest.fn().mockReturnValue(['apple', 'google', 'dev']),

    isProviderAvailable: jest.fn().mockReturnValue(true),
  };
}

describe('useAuth', () => {
  it('should return initial auth state', () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should initialize the auth service on mount', () => {
    const mockService = createMockAuthService();
    renderHook(() => useAuth({ service: mockService }));

    expect(mockService.initialize).toHaveBeenCalledTimes(1);
  });

  it('should subscribe to auth state changes', () => {
    const mockService = createMockAuthService();
    renderHook(() => useAuth({ service: mockService }));

    expect(mockService.onAuthStateChanged).toHaveBeenCalledTimes(1);
  });

  it('should handle successful sign in', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    await act(async () => {
      const authResult = await result.current.signIn('dev');
      expect(authResult.success).toBe(true);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual({
      id: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
      provider: 'dev',
    });
    expect(result.current.error).toBeNull();
  });

  it('should handle sign out', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    // First sign in
    await act(async () => {
      await result.current.signIn('dev');
    });
    expect(result.current.isAuthenticated).toBe(true);

    // Then sign out
    await act(async () => {
      await result.current.signOut();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('should provide available auth providers', () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    const providers = result.current.getAvailableProviders();

    expect(providers).toContain('apple');
    expect(providers).toContain('google');
    expect(providers).toContain('dev');
  });

  it('should check provider availability', () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    expect(result.current.isProviderAvailable('apple')).toBe(true);
    expect(result.current.isProviderAvailable('google')).toBe(true);
    expect(result.current.isProviderAvailable('dev')).toBe(true);
  });

  it('should get current user after sign in', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    await act(async () => {
      await result.current.signIn('dev');
    });

    const currentUser = await result.current.getCurrentUser();
    expect(currentUser).toEqual({
      id: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
      provider: 'dev',
    });
  });

  it('should refresh session when user exists', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    await act(async () => {
      await result.current.signIn('dev');
    });

    const refreshResult = await result.current.refreshSession();
    expect(refreshResult.success).toBe(true);
    expect(refreshResult.user).toBeDefined();
  });

  it('should fail to refresh session when no user', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    const refreshResult = await result.current.refreshSession();
    expect(refreshResult.success).toBe(false);
    expect(refreshResult.error).toBeDefined();
  });

  it('should react to external auth state changes', async () => {
    const mockService = createMockAuthService();
    const { result } = renderHook(() => useAuth({ service: mockService }));

    expect(result.current.isAuthenticated).toBe(false);

    // Simulate external auth state change (e.g., from another tab or token refresh)
    await act(async () => {
      mockService._triggerStateChange({
        user: {
          id: 'external-user',
          email: 'external@example.com',
          name: 'External User',
          provider: 'apple',
        },
        isAuthenticated: true,
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.id).toBe('external-user');
  });

  it('should unsubscribe from state changes on unmount', () => {
    const mockService = createMockAuthService();
    const { unmount } = renderHook(() => useAuth({ service: mockService }));

    expect(mockService._listeners.size).toBe(1);

    unmount();

    expect(mockService._listeners.size).toBe(0);
  });
});
