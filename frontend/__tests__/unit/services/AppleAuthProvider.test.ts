// Mock dependencies before importing
jest.mock('expo-apple-authentication', () => ({
  isAvailableAsync: jest.fn().mockResolvedValue(true),
  signInAsync: jest.fn(),
  getCredentialStateAsync: jest.fn(),
  AppleAuthenticationScope: {
    FULL_NAME: 0,
    EMAIL: 1,
  },
  AppleAuthenticationCredentialState: {
    AUTHORIZED: 1,
    REVOKED: 0,
    NOT_FOUND: 2,
    TRANSFERRED: 3,
  },
}));

jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
  },
}));

const mockPlatformInfo = {
  isIOS: true,
  isAndroid: false,
  isDevice: true,
  isExpoGo: false,
};

jest.mock('../../../src/services/auth/utils/PlatformUtils', () => ({
  PlatformUtils: {
    getPlatformInfo: jest.fn(() => mockPlatformInfo),
    shouldShowPlatformSpecificAuth: jest.fn(() => true),
  },
}));

import { AppleAuthProvider } from '../../../src/services/auth/providers/AppleAuthProvider';
import * as AppleAuthentication from 'expo-apple-authentication';

const { PlatformUtils } = require('../../../src/services/auth/utils/PlatformUtils');
const { Platform } = require('react-native');

describe('AppleAuthProvider', () => {
  let provider: AppleAuthProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPlatformInfo.isIOS = true;
    mockPlatformInfo.isAndroid = false;
    mockPlatformInfo.isDevice = true;
    PlatformUtils.getPlatformInfo.mockReturnValue(mockPlatformInfo);
    PlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(true);
    Platform.OS = 'ios';
    (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(true);
    provider = new AppleAuthProvider();
  });

  describe('name', () => {
    it('should have correct name', () => {
      expect(provider.name).toBe('apple');
    });
  });

  describe('displayName', () => {
    it('should have correct display name', () => {
      expect(provider.displayName).toBe('Sign in with Apple');
    });
  });

  describe('checkAvailability', () => {
    it('should return true when Apple Auth is available on iOS', async () => {
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(true);
      Platform.OS = 'ios';

      const result = await provider.checkAvailability();

      expect(result).toBe(true);
      expect(AppleAuthentication.isAvailableAsync).toHaveBeenCalled();
    });

    it('should return false when not on iOS', async () => {
      Platform.OS = 'android';

      const result = await provider.checkAvailability();

      expect(result).toBe(false);
      expect(AppleAuthentication.isAvailableAsync).not.toHaveBeenCalled();
    });

    it('should return false when Apple Auth is not available', async () => {
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(false);
      Platform.OS = 'ios';

      const result = await provider.checkAvailability();

      expect(result).toBe(false);
    });

    it('should handle errors and return false', async () => {
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockRejectedValue(new Error('Check failed'));
      Platform.OS = 'ios';

      const result = await provider.checkAvailability();

      expect(result).toBe(false);
    });
  });

  describe('isAvailable', () => {
    it('should return false before checkAvailability is called', () => {
      expect(provider.isAvailable).toBe(false);
    });

    it('should return true after checkAvailability confirms availability', async () => {
      (AppleAuthentication.isAvailableAsync as jest.Mock).mockResolvedValue(true);
      Platform.OS = 'ios';

      await provider.checkAvailability();

      expect(provider.isAvailable).toBe(true);
    });

    it('should return false when not iOS', async () => {
      mockPlatformInfo.isIOS = false;
      mockPlatformInfo.isAndroid = true;
      PlatformUtils.getPlatformInfo.mockReturnValue(mockPlatformInfo);

      expect(provider.isAvailable).toBe(false);
    });

    it('should return false when shouldShowPlatformSpecificAuth is false', () => {
      PlatformUtils.shouldShowPlatformSpecificAuth.mockReturnValue(false);

      expect(provider.isAvailable).toBe(false);
    });
  });

  describe('isSupported', () => {
    it('should return true for iOS device', () => {
      expect(provider.isSupported({ isIOS: true, isAndroid: false, isDevice: true })).toBe(true);
    });

    it('should return false for Android', () => {
      expect(provider.isSupported({ isIOS: false, isAndroid: true, isDevice: true })).toBe(false);
    });

    it('should return false for simulator', () => {
      expect(provider.isSupported({ isIOS: true, isAndroid: false, isDevice: false })).toBe(false);
    });
  });

  describe('signIn', () => {
    it('should return successful result with credentials', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
        user: 'apple-user-123',
        email: 'test@example.com',
        fullName: { givenName: 'John', familyName: 'Doe' },
        identityToken: 'mock-identity-token',
      });

      const result = await provider.signIn();

      expect(result.success).toBe(true);
      expect(result.user?.id).toBe('apple-user-123');
      expect(result.user?.email).toBe('test@example.com');
      expect(result.user?.name).toBe('John Doe');
      expect(result.user?.provider).toBe('apple');
      expect(result.credentials?.identityToken).toBe('mock-identity-token');
    });

    it('should handle missing email', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
        user: 'apple-user-123',
        email: null,
        fullName: null,
        identityToken: 'mock-identity-token',
      });

      const result = await provider.signIn();

      expect(result.success).toBe(true);
      expect(result.user?.email).toBeUndefined();
      expect(result.user?.name).toBeUndefined();
    });

    it('should handle partial name with only given name', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
        user: 'apple-user-123',
        email: 'test@example.com',
        fullName: { givenName: 'John', familyName: null },
        identityToken: 'mock-identity-token',
      });

      const result = await provider.signIn();

      expect(result.user?.name).toBe('John');
    });

    it('should handle missing identity token', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockResolvedValue({
        user: 'apple-user-123',
        email: 'test@example.com',
        fullName: null,
        identityToken: null,
      });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('MISSING_IDENTITY_TOKEN');
    });

    it('should handle user cancellation', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockRejectedValue({ code: 'ERR_CANCELED' });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('USER_CANCELLED');
    });

    it('should handle other errors with code', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockRejectedValue({ code: 'CUSTOM_ERROR', message: 'Something went wrong' });

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('CUSTOM_ERROR');
      expect(result.error?.message).toBe('Something went wrong');
    });

    it('should handle errors without code', async () => {
      (AppleAuthentication.signInAsync as jest.Mock).mockRejectedValue(new Error('Generic error'));

      const result = await provider.signIn();

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('APPLE_SIGNIN_ERROR');
    });
  });

  describe('signOut', () => {
    it('should complete without error', async () => {
      await expect(provider.signOut()).resolves.toBeUndefined();
    });
  });

  describe('getCredentials', () => {
    it('should return null when checking credentials fails', async () => {
      (AppleAuthentication.getCredentialStateAsync as jest.Mock).mockRejectedValue(new Error('Failed'));

      const credentials = await provider.getCredentials();

      expect(credentials).toBeNull();
    });

    it('should return null when not authorized', async () => {
      (AppleAuthentication.getCredentialStateAsync as jest.Mock).mockResolvedValue(0); // REVOKED

      const credentials = await provider.getCredentials();

      expect(credentials).toBeNull();
    });

    it('should return empty credentials when authorized', async () => {
      (AppleAuthentication.getCredentialStateAsync as jest.Mock).mockResolvedValue(
        AppleAuthentication.AppleAuthenticationCredentialState.AUTHORIZED
      );

      const credentials = await provider.getCredentials();

      expect(credentials).toEqual({});
    });
  });
});
