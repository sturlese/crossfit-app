import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from './useAuth';

interface UseAuthGuardOptions {
  redirectTo?: string;
  requireAuth?: boolean;
  onAuthRequired?: () => void;
  onAuthSuccess?: () => void;
}

export const useAuthGuard = (options: UseAuthGuardOptions = {}) => {
  const {
    redirectTo = 'Login',
    requireAuth = true,
    onAuthRequired,
    onAuthSuccess,
  } = options;

  const navigation = useNavigation();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (requireAuth && !isAuthenticated) {
      onAuthRequired?.();
      navigation.navigate(redirectTo as never);
    } else if (isAuthenticated && user) {
      onAuthSuccess?.();
    }
  }, [isAuthenticated, isLoading, user, requireAuth, redirectTo, navigation, onAuthRequired, onAuthSuccess]);

  return {
    isAuthenticated,
    isLoading,
    user,
    canAccess: isAuthenticated || !requireAuth,
  };
};