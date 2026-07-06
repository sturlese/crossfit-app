import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';
import { IAuthProvider } from '../interfaces/IAuthProvider';
import { AuthCredentials, AuthResult, PlatformInfo } from '../interfaces/types';
import { PlatformUtils } from '../utils/PlatformUtils';

export class AppleAuthProvider implements IAuthProvider {
  readonly name = 'apple';
  readonly displayName = 'Sign in with Apple';
  private _isAvailable: boolean | null = null;

  async checkAvailability(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    
    try {
      this._isAvailable = await AppleAuthentication.isAvailableAsync();
      return this._isAvailable;
    } catch {
      this._isAvailable = false;
      return false;
    }
  }

  get isAvailable(): boolean {
    const platform = PlatformUtils.getPlatformInfo();
    // Only available on iOS in EAS builds (not Expo Go)
    return platform.isIOS && PlatformUtils.shouldShowPlatformSpecificAuth() && (this._isAvailable ?? false);
  }

  isSupported(platform: PlatformInfo): boolean {
    return platform.isIOS && platform.isDevice;
  }

  async signIn(): Promise<AuthResult> {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        return {
          success: false,
          error: {
            code: 'MISSING_IDENTITY_TOKEN',
            message: 'No identity token received from Apple'
          }
        };
      }

      return {
        success: true,
        user: {
          id: credential.user,
          email: credential.email || undefined,
          name: credential.fullName 
            ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
            : undefined,
          provider: 'apple'
        },
        credentials: {
          identityToken: credential.identityToken
        }
      };

    } catch (error: any) {
      if (error.code === 'ERR_CANCELED') {
        return {
          success: false,
          error: {
            code: 'USER_CANCELLED',
            message: 'Apple login cancelled'
          }
        };
      }
      
      return {
        success: false,
        error: {
          code: error.code || 'APPLE_SIGNIN_ERROR',
          message: error.message || 'Apple Sign-In failed',
          details: error
        }
      };
    }
  }

  async signOut(): Promise<void> {
    // Apple doesn't provide a programmatic sign-out
    // Sign-out is handled by the main auth service
  }

  async getCredentials(): Promise<AuthCredentials | null> {
    try {
      const credentialState = await AppleAuthentication.getCredentialStateAsync(
        // We would need to store the user ID from the sign-in
        // For now, return null as we can't get credentials without user ID
        ''
      );
      
      if (credentialState === AppleAuthentication.AppleAuthenticationCredentialState.AUTHORIZED) {
        // Return minimal credentials info
        return {};
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }
}