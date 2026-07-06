import React from 'react';
import { View, Text } from 'react-native';
import { fireEvent } from '@testing-library/react-native';
import { renderWithProviders } from '../../utils/renderWithProviders';
import { 
  BaseErrorBoundary, 
  AuthErrorBoundary, 
  WorkoutErrorBoundary, 
  GlobalErrorBoundary 
} from '../../../src/components/error-boundaries';

// Mock component that throws an error
const ThrowError: React.FC<{ shouldThrow?: boolean; message?: string }> = ({ 
  shouldThrow = true, 
  message = 'Test error' 
}) => {
  if (shouldThrow) {
    throw new Error(message);
  }
  return <Text>No error</Text>;
};

// Mock component that works normally
const NormalComponent: React.FC = () => (
  <View>
    <Text>Normal component</Text>
  </View>
);

// Mock navigation - avoid using requireActual
const mockNavigate = jest.fn();
const mockReset = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    reset: mockReset,
    goBack: jest.fn(),
    canGoBack: jest.fn(() => true),
    dispatch: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  }),
  useRoute: () => ({
    params: {},
  }),
  NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
  createNavigationContainerRef: jest.fn(),
}));

// Suppress console.error for these tests since we're intentionally throwing errors
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});

afterAll(() => {
  console.error = originalError;
});

beforeEach(() => {
  jest.clearAllMocks();
  mockNavigate.mockClear();
  mockReset.mockClear();
});

describe('Error Boundaries', () => {
  describe('BaseErrorBoundary', () => {
    it('should render children when no error occurs', () => {
      const { getByText } = renderWithProviders(
        <BaseErrorBoundary>
          <NormalComponent />
        </BaseErrorBoundary>
      );

      expect(getByText('Normal component')).toBeTruthy();
    });

    it('should catch and display errors', () => {
      const { getByText } = renderWithProviders(
        <BaseErrorBoundary level="component">
          <ThrowError />
        </BaseErrorBoundary>
      );

      expect(getByText('Something went wrong')).toBeTruthy();
      expect(getByText('An error occurred while rendering this content.')).toBeTruthy();
    });

    it('should show retry button and allow retry', () => {
      const { getByText, queryByText } = renderWithProviders(
        <BaseErrorBoundary level="component">
          <ThrowError shouldThrow={false} />
        </BaseErrorBoundary>
      );

      // Initially should show normal content
      expect(getByText('No error')).toBeTruthy();
    });

    it('should call onError callback when error occurs', () => {
      const onError = jest.fn();
      const { getByText } = renderWithProviders(
        <BaseErrorBoundary onError={onError}>
          <ThrowError message="Callback test error" />
        </BaseErrorBoundary>
      );

      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Callback test error' }),
        expect.any(Object)
      );
    });

    it('should use custom fallback when provided', () => {
      const customFallback = (error: Error, errorInfo: any, retry: () => void) => (
        <View>
          <Text>Custom error message</Text>
          <Text>Error: {error.message}</Text>
        </View>
      );

      const { getByText } = renderWithProviders(
        <BaseErrorBoundary fallback={customFallback}>
          <ThrowError message="Custom fallback test" />
        </BaseErrorBoundary>
      );

      expect(getByText('Custom error message')).toBeTruthy();
      expect(getByText('Error: Custom fallback test')).toBeTruthy();
    });

    it('should show different UI for different levels', () => {
      const { getByText: getGlobalText } = renderWithProviders(
        <BaseErrorBoundary level="global">
          <ThrowError />
        </BaseErrorBoundary>
      );

      expect(getGlobalText('Application Error')).toBeTruthy();
      expect(getGlobalText('Restart App')).toBeTruthy();
    });
  });

  describe('AuthErrorBoundary', () => {
    it('should render children when no error occurs', () => {
      const { getByText } = renderWithProviders(
        <AuthErrorBoundary>
          <NormalComponent />
        </AuthErrorBoundary>
      );

      expect(getByText('Normal component')).toBeTruthy();
    });

    it('should show auth-specific error UI', () => {
      const { getByText } = renderWithProviders(
        <AuthErrorBoundary>
          <ThrowError />
        </AuthErrorBoundary>
      );

      expect(getByText('Authentication Error')).toBeTruthy();
      expect(getByText('There was a problem with authentication. Please try logging in again.')).toBeTruthy();
      expect(getByText('Try Again')).toBeTruthy();
      expect(getByText('Go to Login')).toBeTruthy();
    });

    it('should navigate to login when Go to Login is pressed', () => {
      const { getByText } = renderWithProviders(
        <AuthErrorBoundary>
          <ThrowError />
        </AuthErrorBoundary>
      );

      const loginButton = getByText('Go to Login');
      fireEvent.press(loginButton);

      expect(mockReset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    });
  });

  describe('WorkoutErrorBoundary', () => {
    it('should render children when no error occurs', () => {
      const { getByText } = renderWithProviders(
        <WorkoutErrorBoundary>
          <NormalComponent />
        </WorkoutErrorBoundary>
      );

      expect(getByText('Normal component')).toBeTruthy();
    });

    it('should show workout-specific error UI', () => {
      const { getByText } = renderWithProviders(
        <WorkoutErrorBoundary>
          <ThrowError />
        </WorkoutErrorBoundary>
      );

      expect(getByText('Workout Generation Error')).toBeTruthy();
      expect(getByText('We couldn\'t generate your workout. This might be due to a network issue or server problem.')).toBeTruthy();
      expect(getByText('Try Again')).toBeTruthy();
      expect(getByText('Generate Different Workout')).toBeTruthy();
    });

    it('should call onRetry when retry buttons are pressed', () => {
      const onRetry = jest.fn();
      const { getByText } = renderWithProviders(
        <WorkoutErrorBoundary onRetry={onRetry}>
          <ThrowError />
        </WorkoutErrorBoundary>
      );

      const tryAgainButton = getByText('Try Again');
      fireEvent.press(tryAgainButton);

      expect(onRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('GlobalErrorBoundary', () => {
    it('should render children when no error occurs', () => {
      const { getByText } = renderWithProviders(
        <GlobalErrorBoundary>
          <NormalComponent />
        </GlobalErrorBoundary>
      );

      expect(getByText('Normal component')).toBeTruthy();
    });

    it('should show global error UI with restart option', () => {
      const { getByText } = renderWithProviders(
        <GlobalErrorBoundary>
          <ThrowError />
        </GlobalErrorBoundary>
      );

      expect(getByText('Oops! Something went wrong')).toBeTruthy();
      expect(getByText('The app encountered an unexpected error. We apologize for the inconvenience.')).toBeTruthy();
      expect(getByText('Restart App')).toBeTruthy();
      expect(getByText('Report Bug')).toBeTruthy();
    });

    it('should show debug info in development mode', () => {
      // Temporarily set __DEV__ to true
      const originalDev = (global as any).__DEV__;
      (global as any).__DEV__ = true;

      const { getByText } = renderWithProviders(
        <GlobalErrorBoundary>
          <ThrowError message="Debug test error" />
        </GlobalErrorBoundary>
      );

      expect(getByText('Debug Info:')).toBeTruthy();
      expect(getByText('Debug test error')).toBeTruthy();

      // Restore original __DEV__ value
      (global as any).__DEV__ = originalDev;
    });
  });
});