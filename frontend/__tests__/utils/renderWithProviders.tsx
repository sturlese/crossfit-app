import React from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { TestProviders, AuthenticatedTestWrapper, UnauthenticatedTestWrapper } from '../setup/testProviders';

// Custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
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

export const renderWithProviders = (
  ui: React.ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { initialAuthState, mockServices, ...renderOptions } = options;

  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <TestProviders 
      initialAuthState={initialAuthState}
      mockServices={mockServices}
    >
      {children}
    </TestProviders>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Convenience functions for common scenarios
export const renderWithAuth = (ui: React.ReactElement, options: Omit<RenderOptions, 'wrapper'> = {}) => {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <AuthenticatedTestWrapper>{children}</AuthenticatedTestWrapper>
  );

  return render(ui, { wrapper: Wrapper, ...options });
};

export const renderWithoutAuth = (ui: React.ReactElement, options: Omit<RenderOptions, 'wrapper'> = {}) => {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <UnauthenticatedTestWrapper>{children}</UnauthenticatedTestWrapper>
  );

  return render(ui, { wrapper: Wrapper, ...options });
};

// Re-export everything from testing library
export * from '@testing-library/react-native';