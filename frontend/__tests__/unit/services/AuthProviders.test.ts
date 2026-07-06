import { AppleAuthProvider } from '../../../src/services/auth/providers/AppleAuthProvider';
import { GoogleAuthProvider } from '../../../src/services/auth/providers/GoogleAuthProvider';
import { DevAuthProvider } from '../../../src/services/auth/providers/DevAuthProvider';
import { PlatformUtils } from '../../../src/services/auth/utils/PlatformUtils';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Mock dependencies
jest.mock('../../../src/services/auth/utils/PlatformUtils');
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));
jest.mock('expo-constants', () => ({
  executionEnvironment: 'standalone',
  isDevice: true,
  expoConfig: {
    extra: {
      DEV_LOGIN_EMAIL: 'dev@fake.com',
      DEV_LOGIN_PASSWORD: 'test-dev-password',
    },
  },
}));
jest.mock('expo-apple-authentication', () => ({
  isAvailableAsync: jest.fn(),
}));
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    auth: {
      signInWithOAuth: jest.fn(),
    },
  },
}));

const mockPlatformUtils = PlatformUtils as jest.Mocked<typeof PlatformUtils>;

// TODO: Refactor Auth Providers tests - Platform mock needs updating
describe('Auth Providers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPlatformUtils.getPlatformInfo.mockReturnValue({
      isIOS: true,
      isAndroid: false,
      isDevice: true,
    });
    mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);
  });

  describe('AppleAuthProvider', () => {
    let provider: AppleAuthProvider;

    beforeEach(() => {
      provider = new AppleAuthProvider();
    });

    it('should have correct name and display name', () => {
      expect(provider.name).toBe('apple');
      expect(provider.displayName).toBe('Sign in with Apple');
    });

    it('should be available on iOS EAS builds when Apple auth is available', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: true,
        isAndroid: false,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);
      
      // Mock Apple auth availability check
      (provider as any)._isAvailable = true;

      expect(provider.isAvailable).toBe(true);
    });

    it('should not be available on Android', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: false,
        isAndroid: true,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);

      expect(provider.isAvailable).toBe(false);
    });

    it('should not be available in Expo Go', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: true,
        isAndroid: false,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(false);

      expect(provider.isAvailable).toBe(false);
    });

    it('should support iOS device platform', () => {
      const platform = { isIOS: true, isAndroid: false, isDevice: true };
      expect(provider.isSupported(platform)).toBe(true);
    });

    it('should not support Android platform', () => {
      const platform = { isIOS: false, isAndroid: true, isDevice: true };
      expect(provider.isSupported(platform)).toBe(false);
    });
  });

  describe('GoogleAuthProvider', () => {
    let provider: GoogleAuthProvider;

    beforeEach(() => {
      provider = new GoogleAuthProvider();
    });

    it('should have correct name and display name', () => {
      expect(provider.name).toBe('google');
      expect(provider.displayName).toBe('Sign in with Google');
    });

    it('should be available on Android EAS builds', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: false,
        isAndroid: true,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);

      expect(provider.isAvailable).toBe(true);
    });

    it('should not be available on iOS', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: true,
        isAndroid: false,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);

      expect(provider.isAvailable).toBe(false);
    });

    it('should not be available in Expo Go', () => {
      mockPlatformUtils.getPlatformInfo.mockReturnValue({
        isIOS: false,
        isAndroid: true,
        isDevice: true,
      });
      mockPlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(false);

      expect(provider.isAvailable).toBe(false);
    });

    it('should support Android platform', () => {
      const platform = { isIOS: false, isAndroid: true, isDevice: true };
      expect(provider.isSupported(platform)).toBe(true);
    });

    it('should not support iOS platform', () => {
      const platform = { isIOS: true, isAndroid: false, isDevice: true };
      expect(provider.isSupported(platform)).toBe(false);
    });
  });

  describe('DevAuthProvider', () => {
    let provider: DevAuthProvider;

    beforeEach(() => {
      provider = new DevAuthProvider();
    });

    it('should have correct name and display name', () => {
      expect(provider.name).toBe('dev');
      expect(provider.displayName).toBe('Development Login');
    });

    it('should be available in Expo Go', () => {
      mockPlatformUtils.isDevModeEnabled.mockReturnValue(true);

      expect(provider.isAvailable).toBe(true);
    });

    it('should not be available in EAS builds by default', () => {
      mockPlatformUtils.isDevModeEnabled.mockReturnValue(false);

      expect(provider.isAvailable).toBe(false);
    });

    it('should be available when dev mode is enabled', () => {
      mockPlatformUtils.isDevModeEnabled.mockReturnValue(true);

      expect(provider.isAvailable).toBe(true);
    });

    it('should return success on signIn with dev user', async () => {
      const result = await provider.signIn();

      expect(result.success).toBe(true);
      expect(result.user?.email).toBe('dev@fake.com');
      expect(result.user?.name).toBe('Development User');
      expect(result.user?.provider).toBe('dev');
    }, 10000);

    it('should return a valid UUID for dev user', async () => {
      const result = await provider.signIn();

      expect(result.user?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }, 10000);

    it('should complete signOut without error', async () => {
      await expect(provider.signOut()).resolves.not.toThrow();
    });

    it('should return dev user credentials', async () => {
      const credentials = await provider.getCredentials();

      expect(credentials).toEqual({
        user: {
          email: 'dev@fake.com',
          name: {
            firstName: 'Development',
            lastName: 'User',
          },
        },
      });
    });

    it('should fail signIn when dev login is not configured', async () => {
      const constants = require('expo-constants');
      const originalEmail = constants.expoConfig.extra.DEV_LOGIN_EMAIL;
      constants.expoConfig.extra.DEV_LOGIN_EMAIL = undefined;

      try {
        const result = await provider.signIn();

        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('DEV_LOGIN_NOT_CONFIGURED');
      } finally {
        constants.expoConfig.extra.DEV_LOGIN_EMAIL = originalEmail;
      }
    });

    it('should return null credentials when dev login is not configured', async () => {
      const constants = require('expo-constants');
      const originalEmail = constants.expoConfig.extra.DEV_LOGIN_EMAIL;
      constants.expoConfig.extra.DEV_LOGIN_EMAIL = undefined;

      try {
        await expect(provider.getCredentials()).resolves.toBeNull();
      } finally {
        constants.expoConfig.extra.DEV_LOGIN_EMAIL = originalEmail;
      }
    });

    it('should support all platforms', () => {
      const iosPlatform = { isIOS: true, isAndroid: false, isDevice: true };
      const androidPlatform = { isIOS: false, isAndroid: true, isDevice: true };
      const webPlatform = { isIOS: false, isAndroid: false, isDevice: false };

      expect(provider.isSupported(iosPlatform)).toBe(true);
      expect(provider.isSupported(androidPlatform)).toBe(true);
      expect(provider.isSupported(webPlatform)).toBe(true);
    });
  });
});