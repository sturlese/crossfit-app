import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Constants from 'expo-constants';
import { createLogger } from '../services/logging';

const log = createLogger('GoogleSignIn');

interface GoogleSignInButtonProps {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onPress,
  disabled = false,
  loading = false,
}) => {
  
  const handlePress = () => {
    log.debug('Google button pressed');
    onPress();
  };

  // Only load Google Sign-In in EAS builds, not Expo Go
  if (Constants.executionEnvironment === 'storeClient') {
    return (
      <View style={styles.button}>
        <Text style={styles.fallbackText}>Google Sign-In not available in Expo Go</Text>
      </View>
    );
  }

  try {
    const { GoogleSigninButton } = require('@react-native-google-signin/google-signin');
    
    return (
      <View style={styles.buttonWrapper}>
        <GoogleSigninButton
          style={styles.googleButton}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Light}
          onPress={handlePress}
          disabled={disabled || loading}
        />
      </View>
    );
  } catch (error) {
    return (
      <View style={styles.button}>
        <Text style={styles.fallbackText}>Google Sign-In not available</Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    height: 48, // Official Google button height
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  buttonWrapper: {
    width: '100%',
    height: 48,
    overflow: 'hidden',       // Hides the overflowing border
    borderRadius: 4,          // Keeps the border radius
    backgroundColor: 'transparent',
  },
  googleButton: {
    width: '100%',
    height: 48,
    borderWidth: 0,           // Removes the native button border
    margin: 0,                // No margins
    padding: 0,               // No extra padding
  },
  fallbackText: {
    color: '#666',
    fontSize: 14,
  },
});

export default GoogleSignInButton;