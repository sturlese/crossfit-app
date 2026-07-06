// Mock react-native Platform
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios', // default
  },
}));

// Mock expo-constants
jest.mock('expo-constants', () => ({
  default: {
    isDevice: true,
    executionEnvironment: 'standalone', // default to EAS build
  },
}));

// Mock expo-apple-authentication
jest.mock('expo-apple-authentication', () => ({
  isAvailableAsync: jest.fn().mockResolvedValue(true),
}));

import { PlatformUtils } from '../../../src/services/auth/utils/PlatformUtils';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';

describe('PlatformUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPlatformInfo', () => {
    it('should return correct platform info for iOS', () => {
      (Platform as any).OS = 'ios';
      (Constants as any).isDevice = true;

      const platformInfo = PlatformUtils.getPlatformInfo();

      expect(platformInfo).toEqual({
        isIOS: true,
        isAndroid: false,
        isDevice: true,
      });
    });

    it('should return correct platform info for Android', () => {
      (Platform as any).OS = 'android';
      (Constants as any).isDevice = true;

      const platformInfo = PlatformUtils.getPlatformInfo();

      expect(platformInfo).toEqual({
        isIOS: false,
        isAndroid: true,
        isDevice: true,
      });
    });
  });

  describe('isDevModeEnabled', () => {
    it('should return true for Expo Go', () => {
      (Constants as any).executionEnvironment = 'storeClient';

      const result = PlatformUtils.isDevModeEnabled();

      expect(result).toBe(true);
    });

    it('should return false for EAS builds', () => {
      (Constants as any).executionEnvironment = 'standalone';

      const result = PlatformUtils.isDevModeEnabled();

      expect(result).toBe(false);
    });
  });

  describe('shouldShowPlatformSpecificAuth', () => {
    it('should return false for Expo Go', () => {
      (Constants as any).executionEnvironment = 'storeClient';

      const result = PlatformUtils.shouldShowPlatformSpecificAuth();

      expect(result).toBe(false);
    });

    it('should return true for EAS builds', () => {
      (Constants as any).executionEnvironment = 'standalone';

      const result = PlatformUtils.shouldShowPlatformSpecificAuth();

      expect(result).toBe(true);
    });
  });

  describe('getPreferredAuthProvider', () => {
    it('should return null for Expo Go', () => {
      (Constants as any).executionEnvironment = 'storeClient';

      const result = PlatformUtils.getPreferredAuthProvider();

      expect(result).toBe(null);
    });

    it('should return apple for iOS EAS builds', () => {
      (Platform as any).OS = 'ios';
      (Constants as any).executionEnvironment = 'standalone';

      const result = PlatformUtils.getPreferredAuthProvider();

      expect(result).toBe('apple');
    });

    it('should return google for Android EAS builds', () => {
      (Platform as any).OS = 'android';
      (Constants as any).executionEnvironment = 'standalone';

      const result = PlatformUtils.getPreferredAuthProvider();

      expect(result).toBe('google');
    });

    it('should return null for unsupported platforms', () => {
      (Platform as any).OS = 'web';
      (Constants as any).executionEnvironment = 'standalone';

      const result = PlatformUtils.getPreferredAuthProvider();

      expect(result).toBe(null);
    });
  });

  describe('isGoogleSignInSupported', () => {
    it('should return true for Android', () => {
      (Platform as any).OS = 'android';

      const result = PlatformUtils.isGoogleSignInSupported();

      expect(result).toBe(true);
    });

    it('should return true for iOS', () => {
      (Platform as any).OS = 'ios';

      const result = PlatformUtils.isGoogleSignInSupported();

      expect(result).toBe(true);
    });

    it('should return false for web', () => {
      (Platform as any).OS = 'web';

      const result = PlatformUtils.isGoogleSignInSupported();

      expect(result).toBe(false);
    });
  });

  describe('isAppleSignInSupported', () => {
    it('should return true on iOS when available', async () => {
      (Platform as any).OS = 'ios';
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(true);

      const result = await PlatformUtils.isAppleSignInSupported();

      expect(result).toBe(true);
    });

    it('should return false on Android', async () => {
      (Platform as any).OS = 'android';

      const result = await PlatformUtils.isAppleSignInSupported();

      expect(result).toBe(false);
      expect(AppleAuthentication.isAvailableAsync).not.toHaveBeenCalled();
    });

    it('should return false when Apple Auth is not available', async () => {
      (Platform as any).OS = 'ios';
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(false);

      const result = await PlatformUtils.isAppleSignInSupported();

      expect(result).toBe(false);
    });

    it('should return false when Apple Auth throws', async () => {
      (Platform as any).OS = 'ios';
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockRejectedValue(new Error('Not available'));

      const result = await PlatformUtils.isAppleSignInSupported();

      expect(result).toBe(false);
    });
  });
});