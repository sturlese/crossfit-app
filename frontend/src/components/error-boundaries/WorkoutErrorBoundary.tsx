import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BaseErrorBoundary } from './BaseErrorBoundary';
import AppButton from '../AppButton';

interface Props {
  children: React.ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
  onRetry?: () => void;
}

export const WorkoutErrorBoundary: React.FC<Props> = ({ children, onError, onRetry }) => {
  const handleWorkoutError = (error: Error, errorInfo: any, retry: () => void) => {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Workout Generation Error</Text>
        <Text style={styles.message}>
          We couldn't generate your workout. This might be due to a network issue or server problem.
        </Text>
        
        <View style={styles.buttonContainer}>
          <AppButton
            title="Try Again"
            onPress={() => {
              retry();
              onRetry?.();
            }}
            style={styles.retryButton}
          />
          <AppButton
            title="Generate Different Workout"
            onPress={() => {
              // Reset and try with different parameters
              retry();
              onRetry?.();
            }}
            style={styles.altButton}
          />
        </View>
        
        <Text style={styles.helpText}>
          If the problem persists, check your internet connection or try again later.
        </Text>
      </View>
    );
  };

  return (
    <BaseErrorBoundary
      level="component"
      fallback={handleWorkoutError}
      onError={onError}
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
    padding: 20,
    backgroundColor: '#fefcfc',
    minHeight: 200,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007bff',
  },
  altButton: {
    backgroundColor: '#17a2b8',
  },
  helpText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});