import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useI18n } from '../contexts/I18nContext';
import { Colors, Spacing, Typography, ComponentTokens } from './design-system';

interface WarmupCardProps {
  duration: string;
  onPress: () => void;
  isOpen: boolean;
}

export const WarmupCard: React.FC<WarmupCardProps> = React.memo(({ duration, onPress, isOpen }) => {
  const { t } = useI18n();
  const pressed = useSharedValue(0);

  const animatedScale = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value ? 0.98 : 1 }],
  }));


  const handlePressIn = () => {
    pressed.value = withTiming(1, { duration: 100 });
  };

  const handlePressOut = () => {
    pressed.value = withTiming(0, { duration: 100 });
  };

  const handlePress = () => {
    onPress();
  };

  return (
    <Animated.View style={[styles.container, animatedScale]}>
      <Pressable
        style={styles.card}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`${t('workout.warmup')} ${duration}`}
        accessibilityHint={isOpen ? t('workout.warmup.close') : t('workout.warmup.open')}
        accessibilityState={{ expanded: isOpen }}
      >
        <Text style={styles.title}>
          {t('workout.warmup')}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

WarmupCard.displayName = 'WarmupCard';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  card: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primary.main,
    borderRadius: ComponentTokens.button.primary.borderRadius,
    height: 44,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: Colors.primary.main,
    fontSize: Typography.sizes.bodyLarge,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    flex: 1,
  },
});