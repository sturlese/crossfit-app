import React, { ReactNode } from 'react';
import { ServiceProvider } from '../../src/di';
import { SettingsProvider } from '../../src/contexts/SettingsContext';
import { serviceContainer } from '../../src/di/ServiceContainer';
import {
  mockAuthService,
  mockUserRepository,
  mockWorkoutRepository,
  mockExerciseRepository
} from './mockServices';

interface TestProvidersProps {
  children: ReactNode;
  initialAuthState?: {
    isAuthenticated?: boolean;
    user?: any;
  };
  mockServices?: {
    auth?: any;
    userRepository?: any;
    workoutRepository?: any;
    exerciseRepository?: any;
  };
}

export const TestProviders: React.FC<TestProvidersProps> = ({ 
  children, 
  initialAuthState,
  mockServices = {}
}) => {
  // Setup mock services
  React.useEffect(() => {
    // Register mock services
    serviceContainer.override('auth', mockServices.auth || mockAuthService);
    serviceContainer.override('userRepository', mockServices.userRepository || mockUserRepository);
    serviceContainer.override('workoutRepository', mockServices.workoutRepository || mockWorkoutRepository);
    serviceContainer.override('exerciseRepository', mockServices.exerciseRepository || mockExerciseRepository);

    // Set initial auth state if provided
    if (initialAuthState) {
      if (mockServices.auth) {
        mockServices.auth.mockAuthState?.(initialAuthState);
      } else {
        mockAuthService.mockAuthState(initialAuthState);
      }
    }
  }, [initialAuthState, mockServices]);

  return (
    <ServiceProvider>
      <SettingsProvider>
        {children}
      </SettingsProvider>
    </ServiceProvider>
  );
};

// Wrapper for testing hooks
export const HookTestWrapper: React.FC<{ children: ReactNode }> = ({ children }) => (
  <TestProviders>{children}</TestProviders>
);

// Wrapper for testing authenticated screens
export const AuthenticatedTestWrapper: React.FC<{ children: ReactNode }> = ({ children }) => (
  <TestProviders 
    initialAuthState={{
      isAuthenticated: true,
      user: {
        id: 'test-user-123',
        email: 'test@example.com',
        name: 'Test User',
        provider: 'dev' as const,
      },
    }}
  >
    {children}
  </TestProviders>
);

// Wrapper for testing unauthenticated screens
export const UnauthenticatedTestWrapper: React.FC<{ children: ReactNode }> = ({ children }) => (
  <TestProviders 
    initialAuthState={{
      isAuthenticated: false,
      user: null,
    }}
  >
    {children}
  </TestProviders>
);