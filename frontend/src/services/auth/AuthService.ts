import { IAuthService } from './interfaces/IAuthService';
import { AuthResult, AuthUser, AuthProvider, AuthState } from './interfaces/types';
import { AuthConfig } from './AuthConfig';
import { getDevLoginConfig } from './devLoginConfig';
import { supabase } from '../supabase';
import { AppState } from 'react-native';
import { serviceContainer } from '../../di/ServiceContainer';
import { IAnalyticsService, UserProperties } from '../analytics';
import Constants from 'expo-constants';
import { createLogger } from '../logging';

const log = createLogger('AuthService');

export class AuthService implements IAuthService {
  private _currentState: AuthState = {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,
  };

  private _listeners: Set<(state: AuthState) => void> = new Set();
  private _authListener: any = null;
  private _linkingListener: any = null;
  private _appStateListener: any = null;
  private _isInitialized: boolean = false;
  private _initializationPromise: Promise<void> | null = null;
  private _analyticsService: IAnalyticsService | null = null;

  get currentState(): AuthState {
    return { ...this._currentState };
  }

  async initialize(): Promise<void> {
    if (this._isInitialized) {
      return;
    }

    if (this._initializationPromise) {
      return this._initializationPromise;
    }

    this._initializationPromise = this._performInitialization();
    return this._initializationPromise;
  }

  private async _performInitialization(): Promise<void> {
    this._updateState({ isLoading: true, error: null });

    try {
      try {
        this._analyticsService = serviceContainer.get<IAnalyticsService>('analytics');
      } catch (error) {
        log.warn('Analytics service not available:', error);
      }

      await this._initializeProviders();

      if (this._authListener) {
        this._authListener.subscription.unsubscribe();
      }

      // Listen for auth state changes (important for OAuth flows)
      this._authListener = supabase.auth.onAuthStateChange((event, session) => {
        log.debug(`Auth state changed: ${event}`);

        if (event === 'SIGNED_IN' && session?.user) {
          const user: AuthUser = {
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            provider: this._getProviderFromSession(session),
          };
          
          log.info(`User signed in via ${user.provider}: ${user.id}`);

          this._trackUserSignIn(user, false);
          
          this._updateState({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          
        } else if (event === 'SIGNED_OUT') {
          this._trackUserSignOut();

          this._updateState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      });

      const handleDeepLink = async (url: string) => {
        if (!url.includes('access_token=')) return;

        log.debug('Processing OAuth callback...');

        try {
          const urlParts = url.split('#');
          if (urlParts.length > 1) {
            const fragment = urlParts[1];
            const params = new URLSearchParams(fragment);
            
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');
            
            if (accessToken && refreshToken) {
              const { error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });
              
              if (error) {
                log.error('Error setting session:', error);
              } else {
                log.info('OAuth session established');
              }
            }
          }
        } catch (error) {
          log.error('Error processing OAuth callback:', error);
        }
      };

      if (this._linkingListener) {
        this._linkingListener.remove();
      }

      const { Linking } = require('react-native');
      this._linkingListener = Linking.addEventListener('url', (event: { url: string }) => {
        handleDeepLink(event.url);
      });

      this._appStateListener = AppState.addEventListener('change', this._handleAppStateChange.bind(this));

      const session = await this._getSessionWithRetry();
      
      if (session?.user) {
        const user: AuthUser = {
          id: session.user.id, // This is already the Supabase UUID
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
          provider: this._getProviderFromSession(session),
        };

        this._trackUserSignIn(user, false);
        
        this._updateState({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        this._updateState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }

      this._isInitialized = true;
      this._initializationPromise = null;
      log.info('AuthService initialized successfully');

    } catch (error: any) {
      log.error('AuthService initialization failed:', error);

      // Don't show error if we have tokens in storage (likely transient network issue)
      const hasStoredSession = await this._hasStoredSession();

      if (hasStoredSession) {
        log.info('Found stored session, retrying initialization...');
        setTimeout(() => {
          this._isInitialized = false;
          this._initializationPromise = null;
          this.initialize();
        }, 2000);
        
        this._updateState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null, // Don't show error to user
        });
      } else {
        this._updateState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: {
            code: 'INITIALIZATION_ERROR',
            message: 'Failed to initialize authentication',
            details: error,
          },
        });
      }
      
      this._initializationPromise = null;
    }
  }

  async signIn(provider: AuthProvider): Promise<AuthResult> {
    this._updateState({ isLoading: true, error: null });

    try {
      const authProvider = AuthConfig.getProvider(provider);
      
      if (!authProvider) {
        const error = {
          code: 'PROVIDER_NOT_FOUND',
          message: `Authentication provider ${provider} not found`,
        };
        this._updateState({ isLoading: false, error });
        return { success: false, error };
      }

      if (!authProvider.isAvailable) {
        log.warn(`Provider ${provider} not available:`, authProvider.isAvailable);
        const error = {
          code: 'PROVIDER_UNAVAILABLE',
          message: `Authentication provider ${provider} is not available`,
        };
        this._updateState({ isLoading: false, error });
        return { success: false, error };
      }

      log.debug(`Provider ${provider} is available, calling signIn...`);

      const result = await authProvider.signIn();

      if (!result.success || !result.user) {
        this._updateState({ isLoading: false, error: result.error });
        return result;
      }

      // Handle OAuth flows differently
      if (provider === 'google' && result.user?.id === 'oauth-pending') {
        // For OAuth flows, the authentication is handled by the browser redirect;
        // return success and let the auth state listener handle the session.
        log.debug('OAuth flow initiated for Google, waiting for redirect...');
        this._updateState({ isLoading: false });
        return { success: true, user: result.user };
      }

      // Authenticate with Supabase using the provider result (for non-OAuth flows)
      const supabaseResult = await this._authenticateWithSupabase(provider, result.user, result);
      
      if (supabaseResult.success) {
        // For dev and external providers, update the user ID with the real Supabase user ID
        let finalUser = result.user;
        if (provider === 'dev' || provider === 'apple') {
          const { data: { user: supabaseUser } } = await supabase.auth.getUser();
          log.debug(`Auth provider ${provider}: Original ID=${result.user.id}, Supabase ID=${supabaseUser?.id}`);
          if (supabaseUser) {
            finalUser = {
              ...result.user,
              id: supabaseUser.id // Use the real Supabase user ID
            };
            log.debug(`Updated user ID to Supabase UUID: ${finalUser.id}`);
          }
        }
        
        // Track new user sign in and identify user
        const isNewUser = provider === 'dev' ? false : true; // Assume new user for non-dev providers
        this._trackUserSignIn(finalUser, isNewUser);
        
        this._updateState({
          user: finalUser,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        this._updateState({ isLoading: false, error: supabaseResult.error });
      }

      return supabaseResult;

    } catch (error: any) {
      const authError = {
        code: 'SIGNIN_ERROR',
        message: 'Sign-in failed',
        details: error,
      };
      this._updateState({ isLoading: false, error: authError });
      return { success: false, error: authError };
    }
  }

  async signOut(): Promise<void> {
    this._updateState({ isLoading: true });

    try {
      this._trackUserSignOut();

      // Clean up all listeners and state before signing out
      this._cleanup();

      await supabase.auth.signOut();
      
      this._updateState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      this._updateState({
        isLoading: false,
        error: {
          code: 'SIGNOUT_ERROR',
          message: 'Sign-out failed',
          details: error,
        },
      });
    }
  }

  private _cleanup(): void {
    if (this._authListener) {
      this._authListener.subscription.unsubscribe();
      this._authListener = null;
    }

    if (this._linkingListener) {
      this._linkingListener.remove();
      this._linkingListener = null;
    }

    if (this._appStateListener) {
      this._appStateListener.remove();
      this._appStateListener = null;
    }

    this._isInitialized = false;
    this._initializationPromise = null;

    log.debug('AuthService cleaned up');
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || user.user_metadata?.name,
        provider: this._getProviderFromUser(user),
      };
    } catch (error) {
      return null;
    }
  }

  async refreshSession(): Promise<AuthResult> {
    this._updateState({ isLoading: true });

    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error || !data.session?.user) {
        const authError = {
          code: 'REFRESH_ERROR',
          message: 'Session refresh failed',
          details: error,
        };
        this._updateState({ isLoading: false, error: authError });
        return { success: false, error: authError };
      }

      const user: AuthUser = {
        id: data.session.user.id,
        email: data.session.user.email,
        name: data.session.user.user_metadata?.full_name || data.session.user.user_metadata?.name,
        provider: this._getProviderFromSession(data.session),
      };

      this._updateState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { success: true, user };
    } catch (error: any) {
      const authError = {
        code: 'REFRESH_ERROR',
        message: 'Session refresh failed',
        details: error,
      };
      this._updateState({ isLoading: false, error: authError });
      return { success: false, error: authError };
    }
  }

  onAuthStateChanged(callback: (state: AuthState) => void): () => void {
    this._listeners.add(callback);
    
    // Immediately call with current state
    callback(this.currentState);
    
    // Return unsubscribe function
    return () => {
      this._listeners.delete(callback);
    };
  }

  getAvailableProviders(): AuthProvider[] {
    return AuthConfig.getAvailableProviders().map(provider => provider.name as AuthProvider);
  }

  isProviderAvailable(provider: AuthProvider): boolean {
    return AuthConfig.isProviderAvailable(provider);
  }

  private _updateState(updates: Partial<AuthState>): void {
    this._currentState = { ...this._currentState, ...updates };
    this._listeners.forEach(listener => listener(this.currentState));
  }

  private async _authenticateWithSupabase(provider: AuthProvider, user: AuthUser, authResult?: AuthResult): Promise<AuthResult> {
    try {
      if (provider === 'dev') {
        // Dev login identity is never hardcoded: email + password (and the rest of
        // the dev identity) come from the developer's local, git-ignored .env,
        // surfaced via app.config.js `extra`. This keeps every dev credential out of
        // the public repo — without them, the public anon key alone can't be used to
        // sign into a real Supabase account.
        const devConfig = getDevLoginConfig();

        if (!devConfig) {
          log.error('Dev login is not configured. Set DEV_LOGIN_EMAIL and DEV_LOGIN_PASSWORD in your local .env');
          return {
            success: false,
            error: {
              code: 'DEV_LOGIN_NOT_CONFIGURED',
              message: 'Development login is not configured on this build.',
            },
          };
        }

        const { email: devEmail, password: devPassword } = devConfig;

        // For development, sign in with the actual dev user in Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
          email: devEmail,
          password: devPassword,
        });

        if (error) {
          // If user doesn't exist in dev mode, create them
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: devEmail,
            password: devPassword,
            options: {
              data: {
                full_name: user.name,
              },
            },
          });

          if (signUpError) {
            log.error('Failed to create dev user:', signUpError);
            return {
              success: false,
              error: {
                code: 'DEV_SIGNUP_ERROR',
                message: 'Failed to create development user in Supabase',
                details: signUpError,
              },
            };
          }
          
          log.info('Dev user created in Supabase');
        } else {
          log.info('Dev user signed in to Supabase');
        }

        return { success: true, user };
      }

      // For Apple/Google, use signInWithIdToken from authResult.credentials
      if (provider === 'apple') {
        if (!authResult?.credentials?.identityToken) {
          return {
            success: false,
            error: {
              code: 'MISSING_IDENTITY_TOKEN',
              message: 'No identity token received from Apple'
            }
          };
        }

        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: 'apple',
          token: authResult.credentials.identityToken,
        });

        if (error) {
          return {
            success: false,
            error: {
              code: 'APPLE_SUPABASE_AUTH_ERROR',
              message: 'Failed to authenticate with Supabase using Apple credentials',
              details: error,
            },
          };
        }

        // Security: Block users without valid email (potential exploit)
        const userEmail = data.session?.user?.email;
        if (!userEmail || userEmail.trim() === '') {
          // Track suspicious attempt
          this._analyticsService?.track('BLOCKED_EMPTY_EMAIL_LOGIN', {
            provider: 'apple',
            user_id: data.session?.user?.id,
            timestamp: new Date().toISOString(),
          });

          // Sign out immediately to invalidate the session
          await supabase.auth.signOut();

          return {
            success: false,
            error: {
              code: 'INVALID_EMAIL',
              message: 'A valid email is required to sign in',
            },
          };
        }

        return { success: true, user };
      }

      if (provider === 'google') {
        // For Google OAuth, the authentication is already handled by the provider
        // The Supabase session will be established through the OAuth redirect flow
        return { success: true, user };
      }

      return {
        success: false,
        error: {
          code: 'UNSUPPORTED_PROVIDER',
          message: `Authentication provider ${provider} not supported`,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'SUPABASE_AUTH_ERROR',
          message: 'Failed to authenticate with Supabase',
          details: error,
        },
      };
    }
  }

  private _getProviderFromSession(session: any): AuthProvider {
    // Extract provider from session metadata
    return session.user?.app_metadata?.provider || 'apple';
  }

  private _getProviderFromUser(user: any): AuthProvider {
    // Extract provider from user metadata
    return user.app_metadata?.provider || 'apple';
  }

  private async _initializeProviders(): Promise<void> {
    const allProviders = AuthConfig.getAllProviders();

    await Promise.all(
      allProviders.map(async (provider) => {
        if ('checkAvailability' in provider && typeof provider.checkAvailability === 'function') {
          try {
            await provider.checkAvailability();
          } catch (error) {
            log.warn(`Failed to initialize provider ${provider.name}:`, error);
          }
        }
      })
    );
  }

  private async _getSessionWithRetry(maxRetries: number = 3, delay: number = 1000): Promise<any> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        log.debug(`Getting session (attempt ${attempt}/${maxRetries})`);
        const { data: { session } } = await supabase.auth.getSession();
        return session;
      } catch (error) {
        log.warn(`Session retrieval attempt ${attempt} failed:`, error);

        if (attempt === maxRetries) {
          throw error;
        }

        const waitTime = delay * Math.pow(2, attempt - 1);
        log.debug(`Retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  private async _hasStoredSession(): Promise<boolean> {
    try {
      const { AsyncStorage } = require('@react-native-async-storage/async-storage');
      const storedSession = await AsyncStorage.getItem('sb-localStorage-item');
      return storedSession !== null;
    } catch {
      return false;
    }
  }

  private _handleAppStateChange = (nextAppState: string) => {
    log.debug(`App state changed to: ${nextAppState}`);

    if (nextAppState === 'active' && this._isInitialized) {
      // App became active, refresh session to ensure it's still valid
      this._refreshSessionSilently();
    }
  };

  private async _refreshSessionSilently(): Promise<void> {
    try {
      log.debug('Silently refreshing session...');
      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        log.warn('Silent session refresh failed:', error);
      } else {
        log.debug('Session refreshed silently');
      }
    } catch (error) {
      log.warn('Silent session refresh error:', error);
    }
  }

  public isInternalUser(user: AuthUser): boolean {
    const devEmail = getDevLoginConfig()?.email;
    return !!devEmail && user.email === devEmail;
  }

  private _trackUserSignIn(user: AuthUser, isNewUser: boolean): void {
    if (!this._analyticsService) return;

    try {
      const isInternalUser = this.isInternalUser(user);

      const userProperties: UserProperties = {
        email: user.email,
        provider: user.provider,
        is_internal_user: isInternalUser,
        created_at: new Date().toISOString(),
        app_version: Constants.expoConfig?.version || 'unknown',
        units_weight: 'kg', // Default, will be updated from settings
        units_distance: 'km', // Default, will be updated from settings
        language: 'en', // Default, will be updated from settings
      };

      this._analyticsService.identify(user.id, userProperties);

      this._analyticsService.track('User Signed In', {
        provider: user.provider,
        is_new_user: isNewUser,
        is_internal_user: isInternalUser,
      });

      log.debug(`User ${user.id} tracked and identified`);
    } catch (error) {
      log.error('Failed to track user sign in:', error);
    }
  }

  private _trackUserSignOut(): void {
    if (!this._analyticsService || !this._currentState.user) return;

    try {
      this._analyticsService.track('User Signed Out');

      this._analyticsService.reset();

      log.debug('User sign out tracked');
    } catch (error) {
      log.error('Failed to track user sign out:', error);
    }
  }

}

// Export singleton instance
export const authService = new AuthService();