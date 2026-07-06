import React, { useEffect } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../hooks/auth';
import { useSettings } from '../contexts/SettingsContext';
import { createLogger } from '../services/logging';

const log = createLogger('AuthLoading');

const AuthLoadingScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated, isLoading: authLoading, error } = useAuth();
  const { settings, loading: settingsLoading } = useSettings();

  const isLoading = authLoading || settingsLoading;

  useEffect(() => {
    if (isLoading) return;

    if (error) {
      Alert.alert('Error', 'There was a problem verifying the session');
      navigation.replace('Login');
      return;
    }

    if (isAuthenticated) {
      const needsOnboarding = settings.onboardingCompleted === false;

      log.debug('onboardingCompleted', settings.onboardingCompleted, needsOnboarding ? 'Onboarding' : 'Main');

      if (needsOnboarding) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Onboarding' }],
        });
      } else {
        navigation.replace('Main', { screen: 'Generator' });
      }
    } else {
      navigation.replace('Login');
    }
  }, [isAuthenticated, isLoading, error, navigation, settings.onboardingCompleted]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#ff5f6d" />
    </View>
  );
};

export default AuthLoadingScreen; 