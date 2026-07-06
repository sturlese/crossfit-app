import React from 'react';
import { AuthErrorBoundary } from './AuthErrorBoundary';

export { BaseErrorBoundary } from './BaseErrorBoundary';
export { AuthErrorBoundary } from './AuthErrorBoundary';
export { WorkoutErrorBoundary } from './WorkoutErrorBoundary';
export { GlobalErrorBoundary } from './GlobalErrorBoundary';

export type ErrorBoundaryLevel = 'screen' | 'component' | 'global';
export type ErrorBoundaryFallback = (error: Error, errorInfo: React.ErrorInfo, retry: () => void) => React.ReactNode;

/** Wraps a screen/component in an error boundary (defaults to auth-aware). */

export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  ErrorBoundaryComponent: React.ComponentType<{ children: React.ReactNode }> = AuthErrorBoundary
) => {
  const WrappedComponent = (props: P) =>
    React.createElement(
      ErrorBoundaryComponent,
      { children: React.createElement(Component, props as P & React.Attributes) }
    );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};