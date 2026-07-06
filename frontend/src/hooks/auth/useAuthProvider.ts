import { useMemo } from 'react';
import { AuthConfig } from '../../services/auth/AuthConfig';
import { AuthProvider } from '../../services/auth/interfaces/types';
import { PlatformUtils } from '../../services/auth/utils/PlatformUtils';

interface UseAuthProviderOptions {
  /** Override available providers (for testing) */
  availableProviders?: AuthProvider[];
  /** Override isProviderAvailable (for testing) */
  isProviderAvailable?: (provider: AuthProvider) => boolean;
  /** Override shouldShowDevLogin (for testing) */
  shouldShowDevLogin?: boolean;
}

export const useAuthProvider = (options: UseAuthProviderOptions = {}) => {
  const platformInfo = useMemo(() => PlatformUtils.getPlatformInfo(), []);

  const availableProviders = useMemo(() => {
    if (options.availableProviders) {
      return options.availableProviders;
    }
    return AuthConfig.getAvailableProviders();
  }, [options.availableProviders]);

  const defaultProvider = useMemo(() => {
    return AuthConfig.getDefaultProvider();
  }, []);

  const isProviderAvailable = (provider: AuthProvider): boolean => {
    if (options.isProviderAvailable) {
      return options.isProviderAvailable(provider);
    }
    return AuthConfig.isProviderAvailable(provider);
  };

  const getProviderDisplayName = (provider: AuthProvider): string => {
    const providerInstance = AuthConfig.getProvider(provider);
    return providerInstance?.displayName || provider;
  };

  const shouldShowDevLogin = useMemo(() => {
    if (options.shouldShowDevLogin !== undefined) {
      return options.shouldShowDevLogin;
    }
    // Show dev login only in Expo Go (dev mode + not device) OR if explicitly enabled
    return PlatformUtils.isDevModeEnabled() || process.env.EXPO_PUBLIC_SHOW_DEV_LOGIN === 'true';
  }, [options.shouldShowDevLogin]);

  return {
    platformInfo,
    availableProviders,
    defaultProvider,
    isProviderAvailable,
    getProviderDisplayName,
    shouldShowDevLogin,
  };
};