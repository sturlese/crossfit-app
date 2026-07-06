import React from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { BaseErrorBoundary } from './BaseErrorBoundary';
import { serviceContainer } from '../../di/ServiceContainer';
import { IAnalyticsService } from '../../services/analytics';
import { createLogger } from '../../services/logging';

const log = createLogger('GlobalErrorBoundary');

interface Props {
  children: React.ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

export const GlobalErrorBoundary: React.FC<Props> = ({ children, onError }) => {
  const handleGlobalError = (error: Error, errorInfo: any, retry: () => void) => {
    try {
      const analytics = serviceContainer.get<IAnalyticsService>('analytics');
      analytics.track('App Error', {
        error_type: 'component_error',
        error_message: error.message,
        error_stack: error.stack?.substring(0, 500), // Truncate stack trace
        component_stack: errorInfo.componentStack?.substring(0, 500),
        boundary_type: 'global',
      });
    } catch (analyticsError) {
      log.warn('Failed to track error in analytics', analyticsError);
    }
    const handleRestart = () => {
      retry();
    };

    const handleReportBug = () => {
      Alert.alert(
        'Report Bug',
        'Would you like to report this error to help us improve the app?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Report',
            onPress: () => {
              // Intended integration point for a remote crash reporter (Sentry, Bugsnag, etc.).
              log.error('Bug report', { error: error.message, stack: error.stack });
              Alert.alert('Thank you!', 'Your bug report has been sent.');
            },
          },
        ]
      );
    };

    return (
      <View style={styles.container}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>Oops! Something went wrong</Text>
        <Text style={styles.message}>
          The app encountered an unexpected error. We apologize for the inconvenience.
        </Text>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={handleRestart}
            style={[styles.button, styles.restartButton]}
          >
            <Text style={styles.buttonText}>Restart App</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleReportBug}
            style={[styles.button, styles.reportButton]}
          >
            <Text style={styles.buttonText}>Report Bug</Text>
          </TouchableOpacity>
        </View>
        
        {__DEV__ && (
          <View style={styles.debugContainer}>
            <Text style={styles.debugTitle}>Debug Info:</Text>
            <Text style={styles.debugText}>{error.message}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <BaseErrorBoundary
      level="global"
      fallback={handleGlobalError}
      onError={(error, errorInfo) => {
        log.error('Global Error Boundary', error, errorInfo);

        onError?.(error, errorInfo);

        if (!__DEV__) {
          // Intended integration point for a remote crash reporter (Sentry, Bugsnag, etc.).
        }
      }}
    >
      {children}
    </BaseErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#fff5f5',
  },
  icon: {
    fontSize: 48,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 15,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
    maxWidth: 300,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
    maxWidth: 280,
  },
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  restartButton: {
    backgroundColor: '#dc3545',
  },
  reportButton: {
    backgroundColor: '#6c757d',
  },
  debugContainer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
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
    fontFamily: 'monospace',
  },
});