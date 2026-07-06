/**
 * CalendarDay Component
 *
 * Individual day cell in the calendar grid with animations.
 * Shows workout indicator ring when the day has workouts.
 */

import React, { memo, useEffect } from 'react';
import { Pressable, Text, StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { CalendarDayProps } from '../../types/calendar';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Animation,
} from '../../styles/designSystem';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Get color for the workout indicator based on dominant category
 */
const getCategoryColor = (category: string | null): string => {
  switch (category) {
    case 'weightlifting':
      return Colors.exercise.weightlifting;
    case 'gymnastics':
      return Colors.exercise.gymnastics;
    case 'monostructural':
      return Colors.exercise.monostructural;
    default:
      return Colors.primary.main;
  }
};

export const CalendarDay: React.FC<CalendarDayProps> = memo(
  ({ data, isSelected, onPress, size, testID }) => {
    const { dayOfMonth, isCurrentMonth, isToday, workouts, dominantCategory } = data;
    const hasWorkout = workouts.length > 0;

    // Animation values
    const scale = useSharedValue(1);
    const todayPulse = useSharedValue(1);

    // Today pulse animation
    useEffect(() => {
      if (isToday && isCurrentMonth) {
        todayPulse.value = withRepeat(
          withSequence(
            withTiming(1.08, { duration: 1200 }),
            withTiming(1, { duration: 1200 })
          ),
          -1,
          true
        );
      }
    }, [isToday, isCurrentMonth, todayPulse]);

    // Animated styles
    const containerStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const todayRingStyle = useAnimatedStyle(() => ({
      transform: [{ scale: todayPulse.value }],
      opacity: 0.6 + (todayPulse.value - 1) * 2,
    }));

    // Press handlers
    const handlePressIn = () => {
      scale.value = withSpring(0.92, Animation.spring.stiff);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePressOut = () => {
      scale.value = withSpring(1, Animation.spring.smooth);
    };

    const handlePress = () => {
      onPress(data);
    };

    // Get indicator color
    const indicatorColor = getCategoryColor(dominantCategory);

    // Container dimensions
    const containerSize = size;
    const innerSize = size - 8;

    return (
      <AnimatedPressable
        style={[
          styles.container,
          containerStyle,
          { width: containerSize, height: containerSize },
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        testID={testID}
      >
        {/* Today pulse ring */}
        {isToday && isCurrentMonth && (
          <Animated.View
            style={[
              styles.todayRing,
              todayRingStyle,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                borderColor: Colors.primary.main,
              },
            ]}
          />
        )}

        {/* Workout indicator ring */}
        {hasWorkout && (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={[
              styles.workoutRing,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                borderColor: indicatorColor,
                shadowColor: indicatorColor,
              },
            ]}
          />
        )}

        {/* Day number */}
        <View
          style={[
            styles.dayContainer,
            { width: innerSize, height: innerSize, borderRadius: innerSize / 2 },
            isSelected && styles.selectedDay,
          ]}
        >
          <Text
            style={[
              styles.dayText,
              !isCurrentMonth && styles.otherMonthText,
              isToday && isCurrentMonth && styles.todayText,
              isSelected && styles.selectedText,
              hasWorkout && isCurrentMonth && { color: Colors.text.primary },
            ]}
          >
            {dayOfMonth}
          </Text>
        </View>
      </AnimatedPressable>
    );
  }
);

CalendarDay.displayName = 'CalendarDay';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayRing: {
    position: 'absolute',
    borderWidth: 2,
  },
  workoutRing: {
    position: 'absolute',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  dayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDay: {
    backgroundColor: Colors.primary.main,
  },
  dayText: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
    color: Colors.text.tertiary,
  },
  otherMonthText: {
    color: Colors.text.muted,
    opacity: 0.3,
  },
  todayText: {
    color: Colors.primary.main,
    fontWeight: Typography.weights.bold,
  },
  selectedText: {
    color: Colors.text.inverse,
    fontWeight: Typography.weights.bold,
  },
});

export default CalendarDay;
