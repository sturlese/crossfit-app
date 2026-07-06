/**
 * WorkoutCalendar Component
 *
 * Main calendar component that integrates all calendar subcomponents.
 * Displays workout history in a monthly calendar view.
 */

import React, { memo, useState, useCallback, useRef, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { SavedWod } from '../../types/wod';
import { CalendarDayData, WorkoutCalendarProps } from '../../types/calendar';
import { useCalendarData } from '../../hooks/useCalendarData';
import { useWorkoutStreak } from '../../hooks/useWorkoutStreak';
import { MonthNavigator } from './MonthNavigator';
import { CalendarGrid } from './CalendarGrid';
import { StreakCounter } from './StreakCounter';
import { WorkoutDaySheet } from './WorkoutDaySheet';
import { Colors, Spacing, Animation } from '../../styles/designSystem';

const SWIPE_THRESHOLD = 50;

export const WorkoutCalendar: React.FC<WorkoutCalendarProps> = memo(
  ({ workouts, onDayPress, initialMonth, testID }) => {
    // Current month state
    const [currentMonth, setCurrentMonth] = useState(() => {
      if (initialMonth) return initialMonth;
      return new Date();
    });

    // Selected day state
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedWorkouts, setSelectedWorkouts] = useState<SavedWod[]>([]);

    // Bottom sheet ref
    const bottomSheetRef = useRef<BottomSheetModal>(null);

    // Hooks
    const calendarData = useCalendarData(workouts);
    const streakData = useWorkoutStreak(workouts);

    // Get current month data
    const monthData = useMemo(() => {
      return calendarData.getMonthData(
        currentMonth.getFullYear(),
        currentMonth.getMonth()
      );
    }, [calendarData, currentMonth]);

    // Animation values for swipe
    const translateX = useSharedValue(0);

    // Handle month change
    const handleMonthChange = useCallback((newMonth: Date) => {
      setCurrentMonth(newMonth);
    }, []);

    // Navigate to previous month
    const goToPrevMonth = useCallback(() => {
      const newDate = new Date(currentMonth);
      newDate.setMonth(newDate.getMonth() - 1);
      setCurrentMonth(newDate);
    }, [currentMonth]);

    // Navigate to next month (with limit to current month)
    const goToNextMonth = useCallback(() => {
      const now = new Date();
      const newDate = new Date(currentMonth);
      newDate.setMonth(newDate.getMonth() + 1);

      // Don't go past current month
      if (
        newDate.getFullYear() < now.getFullYear() ||
        (newDate.getFullYear() === now.getFullYear() &&
          newDate.getMonth() <= now.getMonth())
      ) {
        setCurrentMonth(newDate);
      }
    }, [currentMonth]);

    // Handle day press
    const handleDayPress = useCallback(
      (dayData: CalendarDayData) => {
        setSelectedDate(dayData.date);
        setSelectedWorkouts(dayData.workouts);

        // Open bottom sheet
        bottomSheetRef.current?.present();

        // Notify parent
        onDayPress(dayData.date, dayData.workouts);
      },
      [onDayPress]
    );

    // Handle sheet close
    const handleSheetClose = useCallback(() => {
      setSelectedDate(null);
    }, []);

    // Swipe gesture for month navigation
    const swipeGesture = Gesture.Pan()
      .onUpdate((event) => {
        translateX.value = event.translationX * 0.3;
      })
      .onEnd((event) => {
        if (event.translationX > SWIPE_THRESHOLD) {
          runOnJS(goToPrevMonth)();
        } else if (event.translationX < -SWIPE_THRESHOLD) {
          runOnJS(goToNextMonth)();
        }
        translateX.value = withSpring(0, Animation.spring.smooth);
      });

    // Animated style for swipe feedback
    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: translateX.value }],
    }));

    return (
      <View style={styles.container} testID={testID}>
        {/* Month navigator */}
        <MonthNavigator
          currentMonth={currentMonth}
          onMonthChange={handleMonthChange}
          testID={`${testID}-navigator`}
        />

        {/* Calendar grid with swipe gesture */}
        <GestureDetector gesture={swipeGesture}>
          <Animated.View style={animatedStyle}>
            <CalendarGrid
              days={monthData.days}
              selectedDate={selectedDate}
              onDayPress={handleDayPress}
              testID={`${testID}-grid`}
            />
          </Animated.View>
        </GestureDetector>

        {/* Streak counter */}
        <StreakCounter
          currentStreak={streakData.currentStreak}
          bestStreak={streakData.bestStreak}
          testID={`${testID}-streak`}
        />

        {/* Day details bottom sheet */}
        <WorkoutDaySheet
          ref={bottomSheetRef}
          date={selectedDate}
          workouts={selectedWorkouts}
          onClose={handleSheetClose}
        />
      </View>
    );
  }
);

WorkoutCalendar.displayName = 'WorkoutCalendar';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
});

export default WorkoutCalendar;
