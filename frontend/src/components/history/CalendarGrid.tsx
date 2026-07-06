/**
 * CalendarGrid Component
 *
 * 7-column grid layout for calendar days with weekday headers.
 */

import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CalendarDayData } from '../../types/calendar';
import { CalendarDay } from './CalendarDay';
import { useI18n } from '../../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
} from '../../styles/designSystem';

interface CalendarGridProps {
  days: CalendarDayData[];
  selectedDate: Date | null;
  onDayPress: (data: CalendarDayData) => void;
  testID?: string;
}

// Calculate cell size based on screen width
const SCREEN_WIDTH = Dimensions.get('window').width;
const HORIZONTAL_PADDING = Spacing.lg * 2;
const GAP_SIZE = 4;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - HORIZONTAL_PADDING - GAP_SIZE * 6) / 7);

export const CalendarGrid: React.FC<CalendarGridProps> = memo(
  ({ days, selectedDate, onDayPress, testID }) => {
    const { t } = useI18n();

    // Weekday headers (Monday-first ISO standard)
    const weekdays = useMemo(() => {
      return [
        t('history.calendar.weekdays.mon'),
        t('history.calendar.weekdays.tue'),
        t('history.calendar.weekdays.wed'),
        t('history.calendar.weekdays.thu'),
        t('history.calendar.weekdays.fri'),
        t('history.calendar.weekdays.sat'),
        t('history.calendar.weekdays.sun'),
      ];
    }, [t]);

    // Check if a date matches the selected date
    const isDateSelected = (date: Date): boolean => {
      if (!selectedDate) return false;
      return (
        date.getFullYear() === selectedDate.getFullYear() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getDate() === selectedDate.getDate()
      );
    };

    // Group days into weeks (rows of 7)
    const weeks = useMemo(() => {
      const result: CalendarDayData[][] = [];
      for (let i = 0; i < days.length; i += 7) {
        result.push(days.slice(i, i + 7));
      }
      return result;
    }, [days]);

    return (
      <View style={styles.container} testID={testID}>
        {/* Weekday headers */}
        <View style={styles.weekdayRow}>
          {weekdays.map((day, index) => (
            <View key={day} style={[styles.weekdayCell, { width: CELL_SIZE }]}>
              <Text
                style={[
                  styles.weekdayText,
                  // Highlight weekend days
                  (index === 5 || index === 6) && styles.weekendText,
                ]}
              >
                {day}
              </Text>
            </View>
          ))}
        </View>

        {/* Calendar grid */}
        <View style={styles.grid}>
          {weeks.map((week, weekIndex) => (
            <Animated.View
              key={`week-${weekIndex}`}
              entering={FadeIn.duration(200).delay(weekIndex * 30)}
              style={styles.weekRow}
            >
              {week.map((dayData, dayIndex) => (
                <CalendarDay
                  key={`${weekIndex}-${dayIndex}`}
                  data={dayData}
                  isSelected={isDateSelected(dayData.date)}
                  onPress={onDayPress}
                  size={CELL_SIZE}
                  testID={`${testID}-day-${dayData.dayOfMonth}`}
                />
              ))}
            </Animated.View>
          ))}
        </View>
      </View>
    );
  }
);

CalendarGrid.displayName = 'CalendarGrid';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  weekdayCell: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
  },
  weekdayText: {
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekendText: {
    color: Colors.text.muted,
  },
  grid: {
    gap: GAP_SIZE,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default CalendarGrid;
