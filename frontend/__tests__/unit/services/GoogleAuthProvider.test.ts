// Mock dependencies before importing
const mockPlatformInfo = {
  isIOS: false,
  isAndroid: true,
  isDevice: true,
  isExpoGo: false,
};

jest.mock('../../../src/services/auth/utils/PlatformUtils', () => ({
  PlatformUtils: {
    getPlatformInfo: jest.fn(() => mockPlatformInfo),
    shouldShowPlatformSpecificAuth: jest.fn(() => true),
  },
}));

jest.mock('react-native', () => ({
  Linking: {
    canOpenURL: jest.fn().mockResolvedValue(true),
    openURL: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    auth: {
      signInWithOAuth: jest.fn().mockResolvedValue({
        data: { url: 'https://test.com/oauth' },
        error: null,
      }),
    },
  },
}));

// Mock expo-constants to simulate EAS build
jest.mock('expo-constants', () => ({
  default: {
    executionEnvironment: 'standalone',
  },
}));

import { GoogleAuthProvider } from '../../../src/services/auth/providers/GoogleAuthProvider';

const { PlatformUtils } = require('../../../src/services/auth/utils/PlatformUtils');

describe('GoogleAuthProvider', () => {
  let provider: GoogleAuthProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPlatformInfo.isAndroid = true;
    mockPlatformInfo.isIOS = false;
    mockPlatformInfo.isDevice = true;
    mockPlatformInfo.isExpoGo = false;
    PlatformUtils.getPlatformInfo.mockReturnValue(mockPlatformInfo);
    PlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);
    provider = new GoogleAuthProvider();
  });

  describe('name', () => {
    it('should have correct name', () => {
      expect(provider.name).toBe('google');
    });
  });

  describe('displayName', () => {
    it('should have correct display name', () => {
      expect(provider.displayName).toBe('Sign in with Google');
    });
  });

  describe('isAvailable', () => {
    it('should return true on Android in EAS build', () => {
      mockPlatformInfo.isAndroid = true;
      PlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);

      expect(provider.isAvailable).toBe(true);
    });

    it('should return false on iOS', () => {
      mockPlatformInfo.isAndroid = false;
      mockPlatformInfo.isIOS = true;

      expect(provider.isAvailable).toBe(false);
    });

    it('should return false when shouldShowPlatformSpecificAuth is false', () => {
      PlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(false);

      expect(provider.isAvailable).toBe(false);
    });
  });

  describe('isSupported', () => {
    it('should return true for Android platform', () => {
      expect(provider.isSupported({ isAndroid: true, isIOS: false, isDevice: true })).toBe(true);
    });

    it('should return false for iOS platform', () => {
      expect(provider.isSupported({ isAndroid: false, isIOS: true, isDevice: true })).toBe(false);
    });
  });

  describe('signOut', () => {
    it('should complete without error', async () => {
      await expect(provider.signOut()).resolves.toBeUndefined();
    });
  });

  describe('getCredentials', () => {
    it('should return null', async () => {
      const credentials = await provider.getCredentials();
      expect(credentials).toBeNull();
    });
  });

  describe('signIn', () => {
    const { Linking } = require('react-native');
    const { supabase } = require('../../../src/services/supabase');

    beforeEach(() => {
      jest.clearAllMocks();
      supabase.auth.signInWithOAuth.mockResolvedValue({
        data: { url: 'https://test.com/oauth' },
        error: null,
      });
      Linking.canOpenURL.mockResolvedValue(true);
      Linking.openURL.mockResolvedValue(undefined);
    });

    it('should return success with oauth-pending when browser opens successfully', async () => {
      const result = await provider.signIn();

      expect(result.success).toBe(true);
      expect(result.user?.id).toBe('oauth-pending');
      expect(result.user?.provider).toBe('google');
      expect(Linking.openURL).toHaveBeenCalledWith('https://test.com/oauth');
    });

    it('should handle user_cancelled error code', async () => {
      supabase.auth.signInWithOAuth.mockResolvedValue({
        data: null,
        error: { message: 'user_cancelled' },
      });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('USER_CANCELLED');
    });

    it('should handle cancelled in error message', async () => {
      supabase.auth.signInWithOAuth.mockResolvedValue({
        data: null,
        error: { message: 'Operation cancelled by user' },
      });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('USER_CANCELLED');
    });

    it('should handle OAuth error with generic message', async () => {
      supabase.auth.signInWithOAuth.mockResolvedValue({
        data: null,
        error: { message: 'Server error' },
      });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('GOOGLE_SIGNIN_ERROR');
      expect(result.error?.message).toBe('Server error');
    });

    it('should open browser even when canOpenURL returns false', async () => {
      Linking.canOpenURL.mockResolvedValue(false);

      const result = await provider.signIn();

      expect(result.success).toBe(true);
      expect(Linking.openURL).toHaveBeenCalledWith('https://test.com/oauth');
    });

    it('should return error when no URL is provided', async () => {
      supabase.auth.signInWithOAuth.mockResolvedValue({
        data: { url: null },
        error: null,
      });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('NO_URL');
    });

    it('should handle browser opening error', async () => {
      const browserError = new Error('Cannot open browser');
      Linking.openURL.mockRejectedValue(browserError);

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('BROWSER_ERROR');
      expect(result.error?.message).toContain('Cannot open browser');
    });

    it('should handle unexpected exception', async () => {
      supabase.auth.signInWithOAuth.mockRejectedValue(new Error('Network error'));

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('GOOGLE_SIGNIN_ERROR');
      expect(result.error?.message).toBe('Network error');
    });

    it('should handle exception with error code', async () => {
      const errorWithCode = new Error('Custom error');
      (errorWithCode as any).code = 'CUSTOM_CODE';
      supabase.auth.signInWithOAuth.mockRejectedValue(errorWithCode);

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('CUSTOM_CODE');
    });
  });

  describe('isAvailable - Expo Go detection', () => {
    it('should return false when in Expo Go environment', () => {
      // Reset modules to test the require inside isAvailable
      jest.resetModules();

      jest.doMock('expo-constants', () => ({
        default: {
          executionEnvironment: 'storeClient', // Expo Go
        },
      }));

      jest.doMock('../../../src/services/auth/utils/PlatformUtils', () => ({
        PlatformUtils: {
          getPlatformInfo: jest.fn(() => ({ isAndroid: true, isIOS: false, isDevice: true })),
          shouldShowPlatformSpecificAuth: jest.fn(() => true),
        },
      }));

      const { GoogleAuthProvider: FreshGoogleProvider } = require('../../../src/services/auth/providers/GoogleAuthProvider');
      const freshProvider = new FreshGoogleProvider();

      expect(freshProvider.isAvailable).toBe(false);
    });
  });
});
