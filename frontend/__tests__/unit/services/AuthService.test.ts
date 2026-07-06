import { AuthService } from '../../../src/services/auth/AuthService';
import { AuthState, AuthUser, AuthProvider } from '../../../src/services/auth/interfaces/types';

// Mock all dependencies
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      })),
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn().mockResolvedValue({}),
      getUser: jest.fn().mockResolvedValue({ data: { user: null } }),
      refreshSession: jest.fn(),
      signInWithIdToken: jest.fn(),
      setSession: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({ data: null, error: null })
        }))
      })),
      upsert: jest.fn().mockResolvedValue({ error: null })
    })),
  },
}));

jest.mock('../../../src/services/auth/AuthConfig', () => ({
  AuthConfig: {
    getAvailableProviders: jest.fn(() => []),
    getAllProviders: jest.fn(() => []),
    getProvider: jest.fn(),
    isProviderAvailable: jest.fn(() => false),
    getDefaultProvider: jest.fn(),
  },
}));

jest.mock('../../../src/di/ServiceContainer', () => ({
  serviceContainer: {
    get: jest.fn(() => ({
      identify: jest.fn(),
      track: jest.fn(),
      reset: jest.fn(),
    })),
    has: jest.fn(() => true),
  },
}));

jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  Linking: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock('expo-constants', () => ({
  expoConfig: {
    version: '1.0.0',
    extra: {
      DEV_LOGIN_EMAIL: 'dev@fake.com',
      DEV_LOGIN_PASSWORD: 'test-dev-password',
    },
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
}));

const { supabase } = require('../../../src/services/supabase');
const { AuthConfig } = require('../../../src/services/auth/AuthConfig');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    // Ensure getAllProviders returns empty array by default
    AuthConfig.getAllProviders.mockReturnValue([]);
    authService = new AuthService();
  });

  describe('currentState', () => {
    it('should return initial state', () => {
      const state = authService.currentState;

      expect(state).toEqual({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
    });

    it('should return a copy of the state', () => {
      const state1 = authService.currentState;
      const state2 = authService.currentState;

      expect(state1).not.toBe(state2);
      expect(state1).toEqual(state2);
    });
  });

  describe('initialize', () => {
    it('should only initialize once', async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      await authService.initialize();
      await authService.initialize();
      await authService.initialize();

      // onAuthStateChange should only be called once
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);
    });

    it('should set up auth state listener', async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      await authService.initialize();

      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    it('should set isLoading to false after initialization', async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      await authService.initialize();

      expect(authService.currentState.isLoading).toBe(false);
    });

    it('should restore user session if exists', async () => {
      const mockSession = {
        user: {
          id: 'user-123',
          email: 'test@example.com',
          user_metadata: { full_name: 'Test User' },
          app_metadata: { provider: 'apple' },
        },
      };
      supabase.auth.getSession.mockResolvedValue({ data: { session: mockSession } });

      await authService.initialize();

      expect(authService.currentState.isAuthenticated).toBe(true);
      expect(authService.currentState.user?.id).toBe('user-123');
    });
  });

  describe('signIn', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should return error when provider not found', async () => {
      AuthConfig.getProvider.mockReturnValue(null);

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('PROVIDER_NOT_FOUND');
    });

    it('should return error when provider not available', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: false,
        signIn: jest.fn(),
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('PROVIDER_UNAVAILABLE');
    });

    it('should call provider signIn when available', async () => {
      const mockProviderSignIn = jest.fn().mockResolvedValue({
        success: true,
        user: {
          id: 'user-123',
          email: 'test@example.com',
          provider: 'dev',
        },
      });

      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: mockProviderSignIn,
      });

      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: { id: 'supabase-user-123' } },
        error: null,
      });
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'supabase-user-123' } },
      });

      const result = await authService.signIn('dev');

      expect(mockProviderSignIn).toHaveBeenCalled();
      expect(result.success).toBe(true);
    });

    it('should handle provider signIn failure', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: false,
          error: { code: 'APPLE_ERROR', message: 'Apple login failed' },
        }),
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('APPLE_ERROR');
    });

    it('should set isLoading during sign in', async () => {
      let resolveSignIn: Function;
      const signInPromise = new Promise(resolve => { resolveSignIn = resolve; });

      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: jest.fn().mockReturnValue(signInPromise),
      });

      const signInPromiseResult = authService.signIn('dev');

      // Should be loading
      expect(authService.currentState.isLoading).toBe(true);

      resolveSignIn!({
        success: true,
        user: { id: 'user-123', email: 'test@example.com', provider: 'dev' },
      });

      await signInPromiseResult;

      // Should not be loading anymore
      expect(authService.currentState.isLoading).toBe(false);
    });
  });

  describe('signOut', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should call supabase signOut', async () => {
      await authService.signOut();

      expect(supabase.auth.signOut).toHaveBeenCalled();
    });

    it('should clear user state after signOut', async () => {
      // First set a user
      const mockProviderSignIn = jest.fn().mockResolvedValue({
        success: true,
        user: { id: 'user-123', email: 'test@example.com', provider: 'dev' },
      });
      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: mockProviderSignIn,
      });
      supabase.auth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
      supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-123' } } });

      await authService.signIn('dev');

      // Now sign out
      await authService.signOut();

      expect(authService.currentState.user).toBeNull();
      expect(authService.currentState.isAuthenticated).toBe(false);
    });

    it('should handle signOut errors', async () => {
      supabase.auth.signOut.mockRejectedValue(new Error('Network error'));

      await authService.signOut();

      expect(authService.currentState.error?.code).toBe('SIGNOUT_ERROR');
    });
  });

  describe('getCurrentUser', () => {
    it('should return null when no user', async () => {
      supabase.auth.getUser.mockResolvedValue({ data: { user: null } });

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });

    it('should return user when authenticated', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            user_metadata: { full_name: 'Test User' },
            app_metadata: { provider: 'apple' },
          },
        },
      });

      const user = await authService.getCurrentUser();

      expect(user?.id).toBe('user-123');
      expect(user?.email).toBe('test@example.com');
      expect(user?.name).toBe('Test User');
    });

    it('should handle errors gracefully', async () => {
      supabase.auth.getUser.mockRejectedValue(new Error('Network error'));

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });
  });

  describe('refreshSession', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should refresh session successfully', async () => {
      supabase.auth.refreshSession.mockResolvedValue({
        data: {
          session: {
            user: {
              id: 'user-123',
              email: 'test@example.com',
              user_metadata: { full_name: 'Test User' },
              app_metadata: { provider: 'apple' },
            },
          },
        },
        error: null,
      });

      const result = await authService.refreshSession();

      expect(result.success).toBe(true);
      expect(result.user?.id).toBe('user-123');
    });

    it('should handle refresh errors', async () => {
      supabase.auth.refreshSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Session expired' },
      });

      const result = await authService.refreshSession();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('REFRESH_ERROR');
    });
  });

  describe('onAuthStateChanged', () => {
    it('should add listener and call with current state', () => {
      const listener = jest.fn();

      authService.onAuthStateChanged(listener);

      expect(listener).toHaveBeenCalledWith(authService.currentState);
    });

    it('should return unsubscribe function', () => {
      const listener = jest.fn();

      const unsubscribe = authService.onAuthStateChanged(listener);

      expect(typeof unsubscribe).toBe('function');
    });

    it('should not call listener after unsubscribe', async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      const listener = jest.fn();
      const unsubscribe = authService.onAuthStateChanged(listener);

      // Clear the initial call
      listener.mockClear();

      // Unsubscribe
      unsubscribe();

      // Initialize to trigger state changes
      await authService.initialize();

      // Listener should not have been called after unsubscribe
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('getAvailableProviders', () => {
    it('should return available providers', () => {
      AuthConfig.getAvailableProviders.mockReturnValue([
        { name: 'apple' },
        { name: 'google' },
      ]);

      const providers = authService.getAvailableProviders();

      expect(providers).toEqual(['apple', 'google']);
    });
  });

  describe('isProviderAvailable', () => {
    it('should return true for available provider', () => {
      AuthConfig.isProviderAvailable.mockReturnValue(true);

      const available = authService.isProviderAvailable('apple');

      expect(available).toBe(true);
      expect(AuthConfig.isProviderAvailable).toHaveBeenCalledWith('apple');
    });

    it('should return false for unavailable provider', () => {
      AuthConfig.isProviderAvailable.mockReturnValue(false);

      const available = authService.isProviderAvailable('google');

      expect(available).toBe(false);
    });
  });

  describe('isInternalUser', () => {
    it('should return true for dev user', () => {
      const user: AuthUser = {
        id: 'user-123',
        email: 'dev@fake.com',
        provider: 'dev',
      };

      expect(authService.isInternalUser(user)).toBe(true);
    });

    it('should return false for regular user', () => {
      const user: AuthUser = {
        id: 'user-123',
        email: 'real@example.com',
        provider: 'apple',
      };

      expect(authService.isInternalUser(user)).toBe(false);
    });

    it('should return false when dev login is not configured', () => {
      const Constants = require('expo-constants');
      const originalEmail = Constants.expoConfig.extra.DEV_LOGIN_EMAIL;
      Constants.expoConfig.extra.DEV_LOGIN_EMAIL = undefined;

      try {
        const user: AuthUser = {
          id: 'user-123',
          email: 'dev@fake.com',
          provider: 'dev',
        };

        expect(authService.isInternalUser(user)).toBe(false);
      } finally {
        Constants.expoConfig.extra.DEV_LOGIN_EMAIL = originalEmail;
      }
    });
  });

  describe('signIn - Apple provider', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should authenticate with Apple using identity token', async () => {
      const mockUser = {
        id: 'apple-user-123',
        email: 'apple@example.com',
        provider: 'apple' as AuthProvider,
      };

      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: mockUser,
          credentials: {
            identityToken: 'apple-identity-token-123',
          },
        }),
      });

      supabase.auth.signInWithIdToken.mockResolvedValue({
        data: {
          session: {
            user: {
              id: 'supabase-apple-user',
              email: 'apple@example.com',
            },
          },
          user: { id: 'supabase-apple-user', email: 'apple@example.com' },
        },
        error: null,
      });
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'supabase-apple-user', email: 'apple@example.com' } },
      });

      const result = await authService.signIn('apple');

      expect(supabase.auth.signInWithIdToken).toHaveBeenCalledWith({
        provider: 'apple',
        token: 'apple-identity-token-123',
      });
      expect(result.success).toBe(true);
    });

    it('should fail when Apple identity token is missing', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: {
            id: 'apple-user-123',
            email: 'apple@example.com',
            provider: 'apple',
          },
          credentials: {}, // No identity token
        }),
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('MISSING_IDENTITY_TOKEN');
    });

    it('should handle Apple Supabase auth error', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: {
            id: 'apple-user-123',
            email: 'apple@example.com',
            provider: 'apple',
          },
          credentials: {
            identityToken: 'apple-identity-token-123',
          },
        }),
      });

      supabase.auth.signInWithIdToken.mockResolvedValue({
        data: null,
        error: { message: 'Invalid token' },
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('APPLE_SUPABASE_AUTH_ERROR');
    });

    it('should block Apple sign in when email is empty (security)', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: {
            id: 'apple-user-123',
            email: undefined,
            provider: 'apple',
          },
          credentials: {
            identityToken: 'apple-identity-token-123',
          },
        }),
      });

      supabase.auth.signInWithIdToken.mockResolvedValue({
        data: {
          session: {
            user: {
              id: 'supabase-apple-user',
              email: '', // Empty email - should be blocked
            },
          },
          user: { id: 'supabase-apple-user', email: '' },
        },
        error: null,
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('INVALID_EMAIL');
      expect(supabase.auth.signOut).toHaveBeenCalled();
    });
  });

  describe('signIn - Google provider', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should handle Google OAuth pending flow', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'google',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: {
            id: 'oauth-pending',
            email: null,
            provider: 'google',
          },
        }),
      });

      const result = await authService.signIn('google');

      expect(result.success).toBe(true);
      expect(result.user?.id).toBe('oauth-pending');
      // Supabase auth should not be called for OAuth pending flow
      expect(supabase.auth.signInWithIdToken).not.toHaveBeenCalled();
    });
  });

  describe('signIn - Dev provider', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should create dev user if sign in fails', async () => {
      const mockUser = {
        id: 'dev-user-123',
        email: 'dev@fake.com',
        name: 'Dev User',
        provider: 'dev' as AuthProvider,
      };

      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: mockUser,
        }),
      });

      // First sign in fails (user doesn't exist)
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: 'User not found' },
      });

      // Sign up succeeds
      supabase.auth.signUp.mockResolvedValue({
        data: { user: { id: 'new-dev-user' } },
        error: null,
      });

      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'new-dev-user' } },
      });

      const result = await authService.signIn('dev');

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'dev@fake.com',
        password: 'test-dev-password',
        options: {
          data: {
            full_name: 'Dev User',
          },
        },
      });
      expect(result.success).toBe(true);
    });

    it('should handle dev user signup failure', async () => {
      const mockUser = {
        id: 'dev-user-123',
        email: 'dev@fake.com',
        name: 'Dev User',
        provider: 'dev' as AuthProvider,
      };

      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: mockUser,
        }),
      });

      // Sign in fails
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: 'User not found' },
      });

      // Sign up also fails
      supabase.auth.signUp.mockResolvedValue({
        data: null,
        error: { message: 'Signup failed' },
      });

      const result = await authService.signIn('dev');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('DEV_SIGNUP_ERROR');
    });

    it('should fail when dev login password is not configured', async () => {
      const Constants = require('expo-constants');
      const originalPassword = Constants.expoConfig.extra.DEV_LOGIN_PASSWORD;
      Constants.expoConfig.extra.DEV_LOGIN_PASSWORD = undefined;

      try {
        AuthConfig.getProvider.mockReturnValue({
          name: 'dev',
          isAvailable: true,
          signIn: jest.fn().mockResolvedValue({
            success: true,
            user: { id: 'dev-user-123', email: 'dev@fake.com', provider: 'dev' as AuthProvider },
          }),
        });

        const result = await authService.signIn('dev');

        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('DEV_LOGIN_NOT_CONFIGURED');
        // No credentials means we must never hit Supabase auth.
        expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
        expect(supabase.auth.signUp).not.toHaveBeenCalled();
      } finally {
        Constants.expoConfig.extra.DEV_LOGIN_PASSWORD = originalPassword;
      }
    });
  });

  describe('signIn - error handling', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should catch and return error for unexpected exceptions', async () => {
      AuthConfig.getProvider.mockReturnValue({
        name: 'apple',
        isAvailable: true,
        signIn: jest.fn().mockRejectedValue(new Error('Unexpected error')),
      });

      const result = await authService.signIn('apple');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('SIGNIN_ERROR');
    });

    it('should handle unsupported provider', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        provider: 'unknown' as AuthProvider,
      };

      AuthConfig.getProvider.mockReturnValue({
        name: 'unknown',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: mockUser,
        }),
      });

      const result = await authService.signIn('unknown' as AuthProvider);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('UNSUPPORTED_PROVIDER');
    });

    it('should handle Supabase auth exception', async () => {
      const mockUser = {
        id: 'dev-user-123',
        email: 'dev@fake.com',
        provider: 'dev' as AuthProvider,
      };

      AuthConfig.getProvider.mockReturnValue({
        name: 'dev',
        isAvailable: true,
        signIn: jest.fn().mockResolvedValue({
          success: true,
          user: mockUser,
        }),
      });

      supabase.auth.signInWithPassword.mockRejectedValue(new Error('Network error'));

      const result = await authService.signIn('dev');

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('SUPABASE_AUTH_ERROR');
    });
  });

  describe('refreshSession - error handling', () => {
    beforeEach(async () => {
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
      await authService.initialize();
    });

    it('should handle refresh session exception', async () => {
      supabase.auth.refreshSession.mockRejectedValue(new Error('Network error'));

      const result = await authService.refreshSession();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('REFRESH_ERROR');
    });
  });

  describe('initialize - error handling', () => {
    it('should handle initialization failure gracefully', async () => {
      supabase.auth.getSession.mockRejectedValue(new Error('Network error'));

      // No stored session
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      AsyncStorage.getItem.mockResolvedValue(null);

      await authService.initialize();

      expect(authService.currentState.error?.code).toBe('INITIALIZATION_ERROR');
      expect(authService.currentState.isLoading).toBe(false);
    });
  });

  describe('initialize - provider initialization', () => {
    it('should initialize providers with checkAvailability', async () => {
      const mockCheckAvailability = jest.fn().mockResolvedValue(true);

      AuthConfig.getAllProviders.mockReturnValue([
        { name: 'apple', checkAvailability: mockCheckAvailability },
        { name: 'google' }, // No checkAvailability
      ]);

      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      await authService.initialize();

      expect(mockCheckAvailability).toHaveBeenCalled();
    });

    it('should handle provider initialization failure gracefully', async () => {
      AuthConfig.getAllProviders.mockReturnValue([
        {
          name: 'apple',
          checkAvailability: jest.fn().mockRejectedValue(new Error('Provider init failed'))
        },
      ]);

      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      // Should not throw
      await authService.initialize();

      expect(authService.currentState.isLoading).toBe(false);
    });
  });

  describe('initialize - concurrent calls', () => {
    it('should return same promise for concurrent initialization calls', async () => {
      supabase.auth.getSession.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({ data: { session: null } }), 100))
      );

      const promise1 = authService.initialize();
      const promise2 = authService.initialize();

      // Both should resolve
      await Promise.all([promise1, promise2]);

      // onAuthStateChange should only be called once
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('initialize - existing listener cleanup', () => {
    it('should clean up existing auth listener on re-initialization', async () => {
      const mockUnsubscribe = jest.fn();
      supabase.auth.onAuthStateChange.mockReturnValue({
        data: { subscription: { unsubscribe: mockUnsubscribe } }
      });
      supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

      await authService.initialize();

      // Verify initial listener was set up
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);

      // Reset initialized state to allow re-initialization (simulating internal state)
      (authService as any)._isInitialized = false;
      (authService as any)._initializationPromise = null;
      // Set the auth listener to have the mockUnsubscribe
      (authService as any)._authListener = { subscription: { unsubscribe: mockUnsubscribe } };

      await authService.initialize();

      expect(mockUnsubscribe).toHaveBeenCalled();
    });
  });

  describe('getCurrentUser - name extraction', () => {
    it('should use name from user_metadata when full_name is not available', async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            user_metadata: { name: 'John Doe' },
            app_metadata: { provider: 'google' },
          },
        },
      });

      const user = await authService.getCurrentUser();

      expect(user?.name).toBe('John Doe');
    });
  });
});
