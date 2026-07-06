import React, { useMemo } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Typography } from './design-system';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
  style?: any;
}

const gradients = {
  primary: Colors.gradients.primary,
};

const AppButton: React.FC<AppButtonProps> = React.memo(({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
}) => {
  const isDisabled = disabled || loading;
  const opacity = useMemo(() => (disabled ? 0.6 : 1), [disabled]);
  const gradientStart = useMemo(() => ({ x: 0, y: 0 }), []);
  const gradientEnd = useMemo(() => ({ x: 1, y: 0 }), []);

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        disabled={isDisabled}
        style={[styles.buttonSecondary, style, { opacity }]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonTextSecondary}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      disabled={isDisabled}
      style={[style, { opacity }]}
    >
      <LinearGradient
        colors={gradients.primary}
        start={gradientStart}
        end={gradientEnd}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator color={Colors.text.inverse} />
        ) : (
          <Text style={styles.buttonText}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
});

AppButton.displayName = 'AppButton';

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  buttonText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.bodyLarge,
    fontWeight: Typography.weights.bold,
    letterSpacing: 0.5,
  },
  buttonSecondary: {
    borderRadius: 12,
    backgroundColor: '#232b39',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#b0b8c9',
    marginBottom: 0,
    paddingVertical: 10,
  },
  buttonTextSecondary: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

export default AppButton; 