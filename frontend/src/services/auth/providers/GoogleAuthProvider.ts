import { Linking } from 'react-native';
import { IAuthProvider } from '../interfaces/IAuthProvider';
import { AuthCredentials, AuthResult, PlatformInfo } from '../interfaces/types';
import { PlatformUtils } from '../utils/PlatformUtils';
import { supabase } from '../../supabase';
import { createLogger } from '../../logging';

const log = createLogger('GoogleAuth');

export class GoogleAuthProvider implements IAuthProvider {
  readonly name = 'google';
  readonly displayName = 'Sign in with Google';

  get isAvailable(): boolean {
    const platform = PlatformUtils.getPlatformInfo();
    const shouldShowAuth = PlatformUtils.shouldShowPlatformSpecificAuth();
    
    // Check if we're in Expo Go environment
    try {
      const Constants = require('expo-constants');
      const isExpoGo = Constants.default.executionEnvironment === 'storeClient';
      
      if (isExpoGo) {
        // Never show Google auth in Expo Go since it causes crashes
        return false;
      }
    } catch (error) {
      // Assume EAS build if can't determine execution environment
    }
    
    
    // Only available on Android in EAS builds (not Expo Go)
    return platform.isAndroid && shouldShowAuth;
  }

  isSupported(platform: PlatformInfo): boolean {
    return platform.isAndroid;
  }

  async signIn(): Promise<AuthResult> {
    try {
      log.debug('Starting Google OAuth flow...');

      // Use Supabase's built-in OAuth flow for Google
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          scopes: 'openid profile email',
          redirectTo: 'com.sturlese.chalk://auth/callback',
        }
      });

      log.debug('OAuth response:', { data, error });

      if (error) {
        if (error.message.includes('cancelled') || error.message.includes('user_cancelled')) {
          return {
            success: false,
            error: {
              code: 'USER_CANCELLED',
              message: 'Google login cancelled'
            }
          };
        }

        return {
          success: false,
          error: {
            code: 'GOOGLE_SIGNIN_ERROR',
            message: error.message || 'Google Sign-In failed',
            details: error
          }
        };
      }

      // In Android APK, we need to manually open the browser BEFORE returning
      if (data?.url) {
        log.debug('Opening browser with URL:', data.url);

        try {
          const canOpen = await Linking.canOpenURL(data.url);
          log.debug('Can open URL?', canOpen);

          if (canOpen) {
            await Linking.openURL(data.url);
            log.debug('Browser opened successfully');
          } else {
            // Try to open anyway, sometimes canOpenURL is unreliable
            await Linking.openURL(data.url);
            log.debug('Browser opened (forced)');
          }
        } catch (linkingError) {
          log.error('Linking error:', linkingError);
          return {
            success: false,
            error: {
              code: 'BROWSER_ERROR',
              message: `Cannot open browser: ${linkingError.message}`
            }
          };
        }
      } else {
        log.error('No URL provided by Supabase');
        return {
          success: false,
          error: {
            code: 'NO_URL',
            message: 'No OAuth URL provided by Supabase'
          }
        };
      }

      return {
        success: true,
        user: {
          id: 'oauth-pending', // Special marker for OAuth flows
          provider: 'google'
        }
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.code || 'GOOGLE_SIGNIN_ERROR',
          message: error.message || 'Google Sign-In failed',
          details: error
        }
      };
    }
  }

  async signOut(): Promise<void> {
    // Google sign-out is handled by the main auth service through Supabase
  }

  async getCredentials(): Promise<AuthCredentials | null> {
    // Credentials are handled by Supabase OAuth flow
    return null;
  }
}