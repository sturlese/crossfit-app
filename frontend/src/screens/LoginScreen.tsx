import React, { useState, useEffect } from 'react';
import { View, Image, Text, StyleSheet, Alert, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import AppButton from '../components/AppButton';
import GoogleSignInButton from '../components/GoogleSignInButton';
import MyErrorText from '../components/MyErrorText';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useNavigation } from '@react-navigation/native';
import { useAuth, useAuthProvider } from '../hooks/auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import { PlatformUtils } from '../services/auth/utils/PlatformUtils';
import { getDevLoginConfig } from '../services/auth/devLoginConfig';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../styles/designSystem';
import Constants from 'expo-constants';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [localError, setLocalError] = useState('');

  const { signIn, isLoading, error: authError, isAuthenticated } = useAuth();
  const {
    availableProviders,
    defaultProvider,
    isProviderAvailable,
    getProviderDisplayName,
    shouldShowDevLogin,
  } = useAuthProvider();

  // Animation values for logo glow
  const glowOpacity = useSharedValue(0.3);
  const logoScale = useSharedValue(1);

  useEffect(() => {
    // Subtle pulsing glow animation
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    // Subtle breathing animation for logo
    logoScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const error = localError || authError?.message || '';

  // Navigate when user becomes authenticated - go through AuthLoading to check onboarding
  React.useEffect(() => {
    if (isAuthenticated) {
      navigation.replace('AuthLoading');
    }
  }, [isAuthenticated, navigation]);

  const handleDevLogin = async () => {
    try {
      setLocalError('');
      const result = await signIn('dev');

      if (!result.success) {
        const errorMessage = result.error?.message || 'Development login failed';
        setLocalError(errorMessage);
        Alert.alert('Login Error', errorMessage);
      }
      // Navigation handled by useEffect when isAuthenticated changes
    } catch (err: any) {
      const errorMessage = 'Unexpected login error';
      setLocalError(errorMessage);
      Alert.alert('Login Error', errorMessage);
    }
  };

  const handleAppleLogin = async () => {
    try {
      setLocalError('');
      const result = await signIn('apple');

      if (!result.success) {
        if (result.error?.code === 'ERR_CANCELED') {
          setLocalError('Apple login cancelled');
        } else {
          const errorMessage = result.error?.message || 'Apple login failed';
          setLocalError(errorMessage);
          Alert.alert('Apple Login Error', errorMessage);
        }
      }
      // Navigation handled by useEffect when isAuthenticated changes
    } catch (err: any) {
      const errorMessage = 'Unexpected Apple login error';
      setLocalError(errorMessage);
      Alert.alert('Apple Login Error', errorMessage);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLocalError('');
      const result = await signIn('google');

      if (!result.success) {
        if (result.error?.code === 'USER_CANCELLED') {
          setLocalError('Google login cancelled');
        } else {
          const errorMessage = result.error?.message || 'Google login failed';
          setLocalError(errorMessage);
          Alert.alert('Google Login Error', errorMessage);
        }
      }
      // Navigation handled by useEffect when isAuthenticated changes
    } catch (err: any) {
      const errorMessage = 'Unexpected Google login error';
      setLocalError(errorMessage);
      Alert.alert('Google Login Error', errorMessage);
    }
  };

  const preferredProvider = PlatformUtils.getPreferredAuthProvider();
  const isAppleAvailable = isProviderAvailable('apple');
  const isGoogleAvailable = isProviderAvailable('google');

  const renderAuthButton = () => {
    if (shouldShowDevLogin) {
      // Expo Go - Show dev login. Email comes from local env config, never hardcoded.
      const devEmail = getDevLoginConfig()?.email;
      const devLoginLabel = devEmail ? `Dev Login (${devEmail})` : 'Dev Login';
      return (
        <AppButton
          title={isLoading ? 'Logging in…' : devLoginLabel}
          onPress={handleDevLogin}
          loading={isLoading}
          variant="secondary"
        />
      );
    }

    // EAS builds - Show platform-specific auth
    if (preferredProvider === 'apple' && isAppleAvailable) {
      return (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={BorderRadius.md}
          style={styles.appleButton}
          onPress={isLoading ? () => {} : handleAppleLogin}
        />
      );
    }

    if (preferredProvider === 'google' && isGoogleAvailable) {
      return (
        <GoogleSignInButton
          onPress={handleGoogleLogin}
          disabled={isLoading}
          loading={isLoading}
        />
      );
    }

    // Fallback - no auth available
    return (
      <AppButton
        title="No authentication available"
        onPress={() =>
          Alert.alert(
            'Not Available',
            'No authentication methods available on this device.'
          )
        }
        variant="secondary"
      />
    );
  };

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  return (
    <View style={styles.gradient}>
      <View style={styles.container}>
        {/* Logo with animated glow */}
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.logoGlow, glowStyle]} />
          <Animated.Image
            source={require('../assets/cf_wod_logo.png')}
            style={[styles.logo, logoAnimatedStyle]}
          />
        </View>

        {/* Title */}
        <Text style={styles.chalkTitle}>Chalk</Text>
        <Text style={styles.tagline}>Lock in. Go hard.</Text>

        {/* Auth section */}
        <View style={styles.form}>
          {error ? <MyErrorText>{error}</MyErrorText> : null}

          <View style={styles.buttonContainer}>
            {renderAuthButton()}
          </View>
        </View>

        {/* Version at bottom */}
        <Text style={styles.version}>v{appVersion}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  logoGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.background.void,
    borderWidth: 2,
    borderColor: Colors.primary.main,
    ...Shadows.glow.primary,
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  chalkTitle: {
    color: Colors.text.primary,
    fontSize: 56,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  tagline: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  form: {
    width: '100%',
    alignItems: 'center',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  appleButton: {
    width: '85%',
    height: 40,
  },
  version: {
    position: 'absolute',
    bottom: Spacing.xxl,
    color: Colors.text.tertiary,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.body,
  },
});

export default LoginScreen;
