import { renderHook } from '@testing-library/react-native';
import { useAuthProvider } from '../../../src/hooks/auth/useAuthProvider';
import { AuthProvider } from '../../../src/services/auth/interfaces/types';

// Mock AuthConfig
const mockGetAvailableProviders = jest.fn();
const mockGetDefaultProvider = jest.fn();
const mockIsProviderAvailable = jest.fn();
const mockGetProvider = jest.fn();

jest.mock('../../../src/services/auth/AuthConfig', () => ({
  AuthConfig: {
    getAvailableProviders: () => mockGetAvailableProviders(),
    getDefaultProvider: () => mockGetDefaultProvider(),
    isProviderAvailable: (provider: AuthProvider) => mockIsProviderAvailable(provider),
    getProvider: (provider: AuthProvider) => mockGetProvider(provider),
  },
}));

// Mock PlatformUtils
const mockGetPlatformInfo = jest.fn();
const mockIsDevModeEnabled = jest.fn();

jest.mock('../../../src/services/auth/utils/PlatformUtils', () => ({
  PlatformUtils: {
    getPlatformInfo: () => mockGetPlatformInfo(),
    isDevModeEnabled: () => mockIsDevModeEnabled(),
  },
}));

describe('useAuthProvider', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };

    // Default mock implementations
    mockGetAvailableProviders.mockReturnValue(['google', 'apple']);
    mockGetDefaultProvider.mockReturnValue('google');
    mockIsProviderAvailable.mockReturnValue(true);
    mockGetProvider.mockReturnValue({ displayName: 'Google' });
    mockGetPlatformInfo.mockReturnValue({ os: 'ios', isDevice: true });
    mockIsDevModeEnabled.mockReturnValue(false);
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('platformInfo', () => {
    it('should return platform info from PlatformUtils', () => {
      mockGetPlatformInfo.mockReturnValue({ os: 'ios', isDevice: true, version: '17.0' });

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.platformInfo).toEqual({ os: 'ios', isDevice: true, version: '17.0' });
    });

    it('should return android platform info', () => {
      mockGetPlatformInfo.mockReturnValue({ os: 'android', isDevice: false });

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.platformInfo).toEqual({ os: 'android', isDevice: false });
    });
  });

  describe('availableProviders', () => {
    it('should return available providers from AuthConfig', () => {
      mockGetAvailableProviders.mockReturnValue(['google', 'apple', 'email']);

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.availableProviders).toEqual(['google', 'apple', 'email']);
    });

    it('should use override providers when provided', () => {
      const overrideProviders: AuthProvider[] = ['dev'];

      const { result } = renderHook(() =>
        useAuthProvider({ availableProviders: overrideProviders })
      );

      expect(result.current.availableProviders).toEqual(['dev']);
      expect(mockGetAvailableProviders).not.toHaveBeenCalled();
    });

    it('should return empty array when no providers available', () => {
      mockGetAvailableProviders.mockReturnValue([]);

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.availableProviders).toEqual([]);
    });
  });

  describe('defaultProvider', () => {
    it('should return default provider from AuthConfig', () => {
      mockGetDefaultProvider.mockReturnValue('apple');

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.defaultProvider).toBe('apple');
    });

    it('should return google as default provider', () => {
      mockGetDefaultProvider.mockReturnValue('google');

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.defaultProvider).toBe('google');
    });
  });

  describe('isProviderAvailable', () => {
    it('should check provider availability via AuthConfig', () => {
      mockIsProviderAvailable.mockReturnValue(true);

      const { result } = renderHook(() => useAuthProvider());

      const isAvailable = result.current.isProviderAvailable('google');

      expect(isAvailable).toBe(true);
      expect(mockIsProviderAvailable).toHaveBeenCalledWith('google');
    });

    it('should return false for unavailable provider', () => {
      mockIsProviderAvailable.mockReturnValue(false);

      const { result } = renderHook(() => useAuthProvider());

      const isAvailable = result.current.isProviderAvailable('apple');

      expect(isAvailable).toBe(false);
    });

    it('should use override function when provided', () => {
      const overrideIsAvailable = jest.fn().mockReturnValue(true);

      const { result } = renderHook(() =>
        useAuthProvider({ isProviderAvailable: overrideIsAvailable })
      );

      const isAvailable = result.current.isProviderAvailable('dev');

      expect(isAvailable).toBe(true);
      expect(overrideIsAvailable).toHaveBeenCalledWith('dev');
      expect(mockIsProviderAvailable).not.toHaveBeenCalled();
    });
  });

  describe('getProviderDisplayName', () => {
    it('should return display name from provider instance', () => {
      mockGetProvider.mockReturnValue({ displayName: 'Google Account' });

      const { result } = renderHook(() => useAuthProvider());

      const displayName = result.current.getProviderDisplayName('google');

      expect(displayName).toBe('Google Account');
    });

    it('should return provider name as fallback when no instance', () => {
      mockGetProvider.mockReturnValue(null);

      const { result } = renderHook(() => useAuthProvider());

      const displayName = result.current.getProviderDisplayName('google');

      expect(displayName).toBe('google');
    });

    it('should return provider name when displayName is not set', () => {
      mockGetProvider.mockReturnValue({});

      const { result } = renderHook(() => useAuthProvider());

      const displayName = result.current.getProviderDisplayName('apple');

      expect(displayName).toBe('apple');
    });
  });

  describe('shouldShowDevLogin', () => {
    it('should return true when dev mode is enabled', () => {
      mockIsDevModeEnabled.mockReturnValue(true);

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.shouldShowDevLogin).toBe(true);
    });

    it('should return false when dev mode is disabled', () => {
      mockIsDevModeEnabled.mockReturnValue(false);
      delete process.env.EXPO_PUBLIC_SHOW_DEV_LOGIN;

      const { result } = renderHook(() => useAuthProvider());

      expect(result.current.shouldShowDevLogin).toBe(false);
    });

    // Note: EXPO_PUBLIC_SHOW_DEV_LOGIN env var test is skipped because
    // env vars are evaluated at import time, not runtime

    it('should use override value when provided as true', () => {
      mockIsDevModeEnabled.mockReturnValue(false);

      const { result } = renderHook(() =>
        useAuthProvider({ shouldShowDevLogin: true })
      );

      expect(result.current.shouldShowDevLogin).toBe(true);
    });

    it('should use override value when provided as false', () => {
      mockIsDevModeEnabled.mockReturnValue(true);

      const { result } = renderHook(() =>
        useAuthProvider({ shouldShowDevLogin: false })
      );

      expect(result.current.shouldShowDevLogin).toBe(false);
    });
  });

  describe('memoization', () => {
    it('should memoize platformInfo', () => {
      const { result, rerender } = renderHook(() => useAuthProvider());

      const firstPlatformInfo = result.current.platformInfo;
      rerender({});
      const secondPlatformInfo = result.current.platformInfo;

      expect(firstPlatformInfo).toBe(secondPlatformInfo);
    });

    it('should memoize availableProviders', () => {
      const { result, rerender } = renderHook(() => useAuthProvider());

      const firstProviders = result.current.availableProviders;
      rerender({});
      const secondProviders = result.current.availableProviders;

      expect(firstProviders).toBe(secondProviders);
    });

    it('should memoize defaultProvider', () => {
      const { result, rerender } = renderHook(() => useAuthProvider());

      const firstDefault = result.current.defaultProvider;
      rerender({});
      const secondDefault = result.current.defaultProvider;

      expect(firstDefault).toBe(secondDefault);
    });
  });

  describe('combined options', () => {
    it('should accept all options together', () => {
      const options = {
        availableProviders: ['dev'] as AuthProvider[],
        isProviderAvailable: jest.fn().mockReturnValue(true),
        shouldShowDevLogin: true,
      };

      const { result } = renderHook(() => useAuthProvider(options));

      expect(result.current.availableProviders).toEqual(['dev']);
      expect(result.current.shouldShowDevLogin).toBe(true);

      result.current.isProviderAvailable('dev');
      expect(options.isProviderAvailable).toHaveBeenCalledWith('dev');
    });
  });
});
