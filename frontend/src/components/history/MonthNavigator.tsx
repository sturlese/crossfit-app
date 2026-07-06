/**
 * MonthNavigator Component
 *
 * Navigation header for calendar months with swipe gesture support.
 */

import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { MonthNavigatorProps } from '../../types/calendar';
import { useI18n } from '../../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
  Animation,
} from '../../styles/designSystem';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const MonthNavigator: React.FC<MonthNavigatorProps> = memo(
  ({ currentMonth, onMonthChange, testID }) => {
    const { t } = useI18n();

    // Animation values for buttons
    const leftScale = useSharedValue(1);
    const rightScale = useSharedValue(1);

    // Get month and year info
    const { monthName, year, isCurrentMonthYear } = useMemo(() => {
      const now = new Date();
      const monthIndex = currentMonth.getMonth();
      const yearNum = currentMonth.getFullYear();

      // Get localized month name
      const monthKey = `history.calendar.months.${[
        'january',
        'february',
        'march',
        'april',
        'may',
        'june',
        'july',
        'august',
        'september',
        'october',
        'november',
        'december',
      ][monthIndex]}`;

      return {
        monthName: t(monthKey),
        year: yearNum,
        isCurrentMonthYear:
          now.getMonth() === monthIndex && now.getFullYear() === yearNum,
      };
    }, [currentMonth, t]);

    // Check if we can navigate to next month (don't go past current month)
    const canGoNext = useMemo(() => {
      const now = new Date();
      const current = new Date(currentMonth);
      return (
        current.getFullYear() < now.getFullYear() ||
        (current.getFullYear() === now.getFullYear() &&
          current.getMonth() < now.getMonth())
      );
    }, [currentMonth]);

    // Navigation handlers
    const handlePrevMonth = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newDate = new Date(currentMonth);
      newDate.setMonth(newDate.getMonth() - 1);
      onMonthChange(newDate);
    };

    const handleNextMonth = () => {
      if (!canGoNext) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newDate = new Date(currentMonth);
      newDate.setMonth(newDate.getMonth() + 1);
      onMonthChange(newDate);
    };

    // Animated styles
    const leftButtonStyle = useAnimatedStyle(() => ({
      transform: [{ scale: leftScale.value }],
    }));

    const rightButtonStyle = useAnimatedStyle(() => ({
      transform: [{ scale: rightScale.value }],
      opacity: canGoNext ? 1 : 0.3,
    }));

    // Press handlers
    const handleLeftPressIn = () => {
      leftScale.value = withSpring(0.9, Animation.spring.stiff);
    };

    const handleLeftPressOut = () => {
      leftScale.value = withSpring(1, Animation.spring.smooth);
    };

    const handleRightPressIn = () => {
      if (canGoNext) {
        rightScale.value = withSpring(0.9, Animation.spring.stiff);
      }
    };

    const handleRightPressOut = () => {
      rightScale.value = withSpring(1, Animation.spring.smooth);
    };

    // Show year only if not current year
    const showYear = new Date().getFullYear() !== year;

    return (
      <Animated.View
        entering={FadeIn.duration(300)}
        style={styles.container}
        testID={testID}
      >
        <AnimatedPressable
          style={[styles.navButton, leftButtonStyle]}
          onPressIn={handleLeftPressIn}
          onPressOut={handleLeftPressOut}
          onPress={handlePrevMonth}
          testID={`${testID}-prev`}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={28}
            color={Colors.text.primary}
          />
        </AnimatedPressable>

        <View style={styles.monthContainer}>
          <Text style={styles.monthText}>
            {monthName}
            {showYear && <Text style={styles.yearText}> {year}</Text>}
          </Text>
          {isCurrentMonthYear && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>{t('history.calendar.today')}</Text>
            </View>
          )}
        </View>

        <AnimatedPressable
          style={[styles.navButton, rightButtonStyle]}
          onPressIn={handleRightPressIn}
          onPressOut={handleRightPressOut}
          onPress={handleNextMonth}
          disabled={!canGoNext}
          testID={`${testID}-next`}
        >
          <MaterialCommunityIcons
            name="chevron-right"
            size={28}
            color={canGoNext ? Colors.text.primary : Colors.text.muted}
          />
        </AnimatedPressable>
      </Animated.View>
    );
  }
);

MonthNavigator.displayName = 'MonthNavigator';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  navButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  monthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  monthText: {
    fontSize: Typography.sizes.h2,
    fontFamily: Typography.fonts.heading,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  yearText: {
    color: Colors.text.secondary,
  },
  currentBadge: {
    backgroundColor: Colors.primary.main + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Spacing.xs,
  },
  currentBadgeText: {
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodySemibold,
    color: Colors.primary.main,
  },
});

export default MonthNavigator;
