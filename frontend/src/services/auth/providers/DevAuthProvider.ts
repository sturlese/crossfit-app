import { IAuthProvider } from '../interfaces/IAuthProvider';
import { AuthCredentials, AuthResult, PlatformInfo } from '../interfaces/types';
import { PlatformUtils } from '../utils/PlatformUtils';
import { getDevLoginConfig } from '../devLoginConfig';

export class DevAuthProvider implements IAuthProvider {
  readonly name = 'dev';
  readonly displayName = 'Development Login';

  get isAvailable(): boolean {
    const isDevMode = PlatformUtils.isDevModeEnabled();
    const platform = PlatformUtils.getPlatformInfo();
    const isDeviceSupported = this.isSupported(platform);
    
    return isDevMode && isDeviceSupported;
  }

  isSupported(platform: PlatformInfo): boolean {
    // Dev login should work in all Expo Go environments (simulators, emulators, and devices)
    return true;
  }

  async signIn(): Promise<AuthResult> {
    try {
      const config = getDevLoginConfig();
      if (!config) {
        return {
          success: false,
          error: {
            code: 'DEV_LOGIN_NOT_CONFIGURED',
            message: 'Development login is not configured. Set DEV_LOGIN_EMAIL and DEV_LOGIN_PASSWORD in your local .env',
          },
        };
      }

      // Simulate authentication delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      return {
        success: true,
        user: {
          id: config.userId,
          email: config.email,
          name: config.name,
          provider: 'dev'
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'DEV_SIGNIN_ERROR',
          message: 'Development sign-in failed',
          details: error
        }
      };
    }
  }

  async signOut(): Promise<void> {
    // Simulate sign-out delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  async getCredentials(): Promise<AuthCredentials | null> {
    const config = getDevLoginConfig();
    if (!config) {
      return null;
    }

    const [firstName, ...rest] = config.name.split(' ');
    return {
      user: {
        email: config.email,
        name: {
          firstName: firstName || 'Development',
          lastName: rest.join(' ') || 'User'
        }
      }
    };
  }
}