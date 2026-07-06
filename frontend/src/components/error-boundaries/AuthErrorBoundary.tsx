import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BaseErrorBoundary } from './BaseErrorBoundary';
import AppButton from '../AppButton';
import { useNavigation } from '@react-navigation/native';

interface Props {
  children: React.ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

export const AuthErrorBoundary: React.FC<Props> = ({ children, onError }) => {
  const navigation = useNavigation();

  const handleAuthError = (error: Error, errorInfo: any, retry: () => void) => {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Authentication Error</Text>
        <Text style={styles.message}>
          There was a problem with authentication. Please try logging in again.
        </Text>
        
        <View style={styles.buttonContainer}>
          <AppButton
            title="Try Again"
            onPress={retry}
            style={styles.retryButton}
          />
          <AppButton
            title="Go to Login"
            onPress={() => navigation.reset({
              index: 0,
              routes: [{ name: 'Login' as never }],
            })}
            style={styles.loginButton}
          />
        </View>
      </View>
    );
  };

  return (
    <BaseErrorBoundary
      level="screen"
      fallback={handleAuthError}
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
    backgroundColor: '#fff5f5',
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
    marginBottom: 30,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  retryButton: {
    backgroundColor: '#007bff',
  },
  loginButton: {
    backgroundColor: '#28a745',
  },
});