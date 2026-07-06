/**
 * StreakCounter Component
 *
 * Displays the current workout streak with spectacular animations.
 * Features: counting animation, bouncing fire icons, shimmer effect.
 */

import React, { memo, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StreakCounterProps } from '../../types/calendar';
import { useI18n } from '../../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
} from '../../styles/designSystem';

// Animated fire icon component
const AnimatedFire = memo(({
  index,
  isHotStreak,
  size = 24,
}: {
  index: number;
  isHotStreak: boolean;
  size?: number;
}) => {
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);
  const yOffset = useSharedValue(0);
  const flicker = useSharedValue(1);

  useEffect(() => {
    // Staggered entrance with bounce
    scale.value = withDelay(
      index * 80,
      withSpring(1, { damping: 8, stiffness: 150 })
    );

    // Continuous floating up and down movement
    yOffset.value = withDelay(
      index * 150,
      withRepeat(
        withSequence(
          withTiming(-3, { duration: 400 + index * 100, easing: Easing.inOut(Easing.ease) }),
          withTiming(2, { duration: 500 + index * 100, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // Rotation wobble
    rotation.value = withDelay(
      index * 120,
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 350 + index * 80 }),
          withTiming(8, { duration: 350 + index * 80 }),
          withTiming(0, { duration: 250 })
        ),
        -1,
        true
      )
    );

    // Scale flicker effect
    flicker.value = withDelay(
      index * 100,
      withRepeat(
        withSequence(
          withTiming(1.1, { duration: 200 + index * 50 }),
          withTiming(0.95, { duration: 150 + index * 30 }),
          withTiming(1.05, { duration: 180 }),
          withTiming(1, { duration: 170 })
        ),
        -1,
        true
      )
    );
  }, [index, scale, rotation, yOffset, flicker]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * flicker.value } as { scale: number },
      { translateY: yOffset.value } as { translateY: number },
      { rotate: `${rotation.value}deg` as `${number}deg` },
    ],
    opacity: interpolate(scale.value, [0, 0.5, 1], [0, 0.8, 1]),
  }));

  // Color varies slightly per flame
  const flameColors = [
    Colors.semantic.warning,
    '#FF6B35',
    '#FF8C42',
  ];

  return (
    <Animated.View style={animatedStyle}>
      <MaterialCommunityIcons
        name="fire"
        size={size}
        color={isHotStreak ? flameColors[index % flameColors.length] : Colors.primary.main}
      />
    </Animated.View>
  );
});

AnimatedFire.displayName = 'AnimatedFire';

// Counting number animation hook
const useCountingAnimation = (targetValue: number, duration: number = 800) => {
  const [displayValue, setDisplayValue] = useState(0);
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withDelay(
      300, // Wait for fire icons
      withTiming(targetValue, {
        duration,
        easing: Easing.out(Easing.cubic),
      })
    );

    // Update display value during animation
    const interval = setInterval(() => {
      const progress = animatedValue.value;
      runOnJS(setDisplayValue)(Math.round(progress));
    }, 16);

    // Final value
    const timeout = setTimeout(() => {
      setDisplayValue(targetValue);
      clearInterval(interval);
    }, duration + 350);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [targetValue, duration, animatedValue]);

  return displayValue;
};

export const StreakCounter: React.FC<StreakCounterProps> = memo(
  ({ currentStreak, bestStreak, testID }) => {
    const { t } = useI18n();
    const displayNumber = useCountingAnimation(currentStreak);

    // Container entrance animation
    const containerScale = useSharedValue(0.9);
    const containerOpacity = useSharedValue(0);

    const isHotStreak = currentStreak >= 7;

    // Calculate number of fire icons (1-3 based on streak)
    const fireCount = Math.min(Math.max(1, Math.floor((currentStreak + 2) / 3)), 3);

    useEffect(() => {
      containerOpacity.value = withTiming(1, { duration: 300 });
      containerScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    }, [containerOpacity, containerScale]);

    const containerStyle = useAnimatedStyle(() => ({
      opacity: containerOpacity.value,
      transform: [{ scale: containerScale.value }],
    }));

    // Don't show if no streak
    if (currentStreak === 0) {
      return null;
    }

    const glowColor = isHotStreak ? 'rgba(255, 149, 0, 0.6)' : 'rgba(212, 230, 0, 0.5)';

    return (
      <Animated.View
        style={[styles.container, containerStyle]}
        testID={testID}
      >
        {/* Badge with glow */}
        <View style={styles.badgeWrapper}>
          {/* Glow layers behind badge */}
          <View style={[styles.glowOuter, { backgroundColor: glowColor }]} />
          <View style={[styles.glowMiddle, { backgroundColor: glowColor }]} />

          {/* Badge circle */}
          <View style={[styles.badge, isHotStreak && styles.badgeHot]}>
            <View style={styles.fireContainer}>
              {Array.from({ length: Math.min(fireCount, 3) }).map((_, index) => (
                <AnimatedFire
                  key={index}
                  index={index}
                  isHotStreak={isHotStreak}
                  size={20}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Streak info */}
        <View style={styles.content}>
          <Text style={[
            styles.streakNumber,
            isHotStreak && styles.hotStreakNumber
          ]}>
            {displayNumber}
          </Text>
          <Text style={styles.streakLabel}>
            {t('history.calendar.streak', { count: currentStreak })}
          </Text>
        </View>

        {/* Best streak */}
        {bestStreak > currentStreak && (
          <View style={styles.bestBadge}>
            <MaterialCommunityIcons
              name="trophy-outline"
              size={12}
              color={Colors.primary.main}
            />
            <Text style={styles.bestText}>
              {t('history.calendar.bestStreak', { count: bestStreak })}
            </Text>
          </View>
        )}
      </Animated.View>
    );
  }
);

StreakCounter.displayName = 'StreakCounter';

const BADGE_SIZE = 48;
const GLOW_OUTER_SIZE = BADGE_SIZE + 24;
const GLOW_MIDDLE_SIZE = BADGE_SIZE + 12;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  badgeWrapper: {
    width: GLOW_OUTER_SIZE,
    height: GLOW_OUTER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: GLOW_OUTER_SIZE,
    height: GLOW_OUTER_SIZE,
    borderRadius: GLOW_OUTER_SIZE / 2,
    opacity: 0.2,
  },
  glowMiddle: {
    position: 'absolute',
    width: GLOW_MIDDLE_SIZE,
    height: GLOW_MIDDLE_SIZE,
    borderRadius: GLOW_MIDDLE_SIZE / 2,
    opacity: 0.35,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: Colors.background.surface,
    borderWidth: 2,
    borderColor: Colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeHot: {
    borderColor: Colors.semantic.warning,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  fireContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakNumber: {
    fontSize: 28,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  hotStreakNumber: {
    color: Colors.semantic.warning,
  },
  streakLabel: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary.main + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  bestText: {
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodySemibold,
    color: Colors.primary.main,
  },
});

export default StreakCounter;
