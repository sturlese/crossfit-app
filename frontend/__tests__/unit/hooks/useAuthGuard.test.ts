import { renderHook } from '@testing-library/react-native';
import { useAuthGuard } from '../../../src/hooks/auth/useAuthGuard';

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// Mock useAuth hook
const mockUseAuth = jest.fn();
jest.mock('../../../src/hooks/auth/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('useAuthGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });
  });

  describe('when loading', () => {
    it('should not navigate while loading', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: true,
        user: null,
      });

      renderHook(() => useAuthGuard());

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should return loading state', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: true,
        user: null,
      });

      const { result } = renderHook(() => useAuthGuard());

      expect(result.current.isLoading).toBe(true);
      expect(result.current.canAccess).toBe(false);
    });
  });

  describe('when not authenticated', () => {
    it('should navigate to Login when requireAuth is true', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      renderHook(() => useAuthGuard({ requireAuth: true }));

      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });

    it('should navigate to custom redirectTo', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      renderHook(() => useAuthGuard({ redirectTo: 'CustomLogin' }));

      expect(mockNavigate).toHaveBeenCalledWith('CustomLogin');
    });

    it('should call onAuthRequired callback', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      const onAuthRequired = jest.fn();
      renderHook(() => useAuthGuard({ onAuthRequired }));

      expect(onAuthRequired).toHaveBeenCalled();
    });

    it('should not navigate when requireAuth is false', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      renderHook(() => useAuthGuard({ requireAuth: false }));

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should return canAccess true when requireAuth is false', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      const { result } = renderHook(() => useAuthGuard({ requireAuth: false }));

      expect(result.current.canAccess).toBe(true);
    });
  });

  describe('when authenticated', () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
    };

    it('should not navigate when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: mockUser,
      });

      renderHook(() => useAuthGuard());

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should call onAuthSuccess callback', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: mockUser,
      });

      const onAuthSuccess = jest.fn();
      renderHook(() => useAuthGuard({ onAuthSuccess }));

      expect(onAuthSuccess).toHaveBeenCalled();
    });

    it('should return canAccess true', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: mockUser,
      });

      const { result } = renderHook(() => useAuthGuard());

      expect(result.current.canAccess).toBe(true);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
    });
  });

  describe('default options', () => {
    it('should use Login as default redirectTo', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      renderHook(() => useAuthGuard());

      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });

    it('should default requireAuth to true', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
      });

      renderHook(() => useAuthGuard({}));

      expect(mockNavigate).toHaveBeenCalled();
    });
  });
});
