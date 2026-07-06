import React, { Component, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createLogger } from '../../services/logging';

const log = createLogger('ErrorBoundary');

interface Props {
  children: ReactNode;
  fallback?: (error: Error, errorInfo: any, retry: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
  level?: 'screen' | 'component' | 'global';
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
}

export class BaseErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    this.setState({
      error,
      errorInfo,
    });

    log.error('Error Boundary caught an error', error, errorInfo);

    this.props.onError?.(error, errorInfo);

    if (!__DEV__) {
      this.reportError(error, errorInfo);
    }
  }

  private reportError = (error: Error, errorInfo: any) => {
    // Intended integration point for a remote crash reporter (Sentry, Bugsnag, etc.).
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      level: this.props.level || 'component',
    };

    log.error('Error report', errorReport);
  };

  private retry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private renderDefaultFallback = (error: Error, errorInfo: any) => {
    const level = this.props.level || 'component';
    
    return (
      <View style={[styles.container, styles[level]]}>
        <Text style={styles.title}>
          {level === 'global' ? 'Application Error' : 
           level === 'screen' ? 'Screen Error' : 
           'Something went wrong'}
        </Text>
        
        <Text style={styles.message}>
          {level === 'global' 
            ? 'The application encountered an unexpected error and needs to restart.'
            : 'An error occurred while rendering this content.'}
        </Text>

        {__DEV__ && (
          <View style={styles.debugInfo}>
            <Text style={styles.debugTitle}>Debug Information:</Text>
            <Text style={styles.debugText}>{error.message}</Text>
            {error.stack && (
              <Text style={styles.debugStack}>{error.stack.slice(0, 500)}...</Text>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.retryButton} onPress={this.retry}>
          <Text style={styles.retryButtonText}>
            {level === 'global' ? 'Restart App' : 'Try Again'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  render() {
    if (this.state.hasError) {
      const { fallback } = this.props;
      const { error, errorInfo } = this.state;

      if (fallback && error) {
        return fallback(error, errorInfo, this.retry);
      }

      return this.renderDefaultFallback(error!, errorInfo);
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  global: {
    backgroundColor: '#fff5f5',
  },
  screen: {
    backgroundColor: '#fefcfc',
  },
  component: {
    backgroundColor: '#fafafa',
    minHeight: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  debugInfo: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#dc3545',
    marginBottom: 8,
  },
  debugStack: {
    fontSize: 10,
    color: '#6c757d',
    fontFamily: 'monospace',
  },
  retryButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});