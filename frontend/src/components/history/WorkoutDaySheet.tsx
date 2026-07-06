/**
 * WorkoutDaySheet Component
 *
 * Bottom sheet modal showing workout details for a selected day.
 */

import React, { forwardRef, useCallback, useMemo, memo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SavedWod } from '../../types/wod';
import { useI18n } from '../../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
} from '../../styles/designSystem';

interface WorkoutDaySheetProps {
  date: Date | null;
  workouts: SavedWod[];
  onClose: () => void;
  onWorkoutPress?: (workout: SavedWod) => void;
}

/**
 * Get color for exercise tag
 */
const getExerciseColor = (tag?: string): string => {
  switch (tag) {
    case 'weightlifting':
      return Colors.exercise.weightlifting;
    case 'gymnastics':
      return Colors.exercise.gymnastics;
    case 'monostructural':
      return Colors.exercise.monostructural;
    default:
      return Colors.text.secondary;
  }
};

/**
 * Format time in seconds to mm:ss
 */
const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Workout card component
 */
const WorkoutCard = memo(
  ({
    workout,
    onPress,
    index,
    t,
  }: {
    workout: SavedWod;
    onPress?: () => void;
    index: number;
    t: (key: string, options?: Record<string, any>) => string;
  }) => {
    const timeDisplay = workout.completedTime
      ? formatTime(workout.completedTime)
      : workout.rounds
        ? `${workout.rounds} ${t('history.rounds')}`
        : '';

    return (
      <Animated.View entering={FadeIn.duration(200).delay(index * 50)}>
        <Pressable
          style={styles.workoutCard}
          onPress={onPress}
          android_ripple={{ color: Colors.primary.main + '20' }}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>{workout.wodType}</Text>
            </View>
            {timeDisplay && <Text style={styles.timeText}>{timeDisplay}</Text>}
          </View>

          {/* Exercises */}
          <View style={styles.exercisesList}>
            {workout.exercises.slice(0, 4).map((exercise, idx) => (
              <View key={`${exercise.name}-${idx}`} style={styles.exerciseRow}>
                <Text
                  style={[
                    styles.exerciseName,
                    { color: getExerciseColor(exercise.tag) },
                  ]}
                  numberOfLines={1}
                >
                  {exercise.name}
                </Text>
                <View style={styles.exerciseDetails}>
                  {exercise.reps && (
                    <Text style={styles.detailText}>
                      {exercise.reps} {t('history.reps')}
                    </Text>
                  )}
                  {exercise.weight && (
                    <Text style={styles.detailText}>
                      {exercise.weight} {exercise.unit}
                    </Text>
                  )}
                  {exercise.value && exercise.metric && (
                    <Text style={styles.detailText}>
                      {exercise.value} {exercise.metric}
                    </Text>
                  )}
                </View>
              </View>
            ))}
            {workout.exercises.length > 4 && (
              <Text style={styles.moreExercises}>
                +{workout.exercises.length - 4} more
              </Text>
            )}
          </View>

          {/* Comment */}
          {workout.comment && (
            <View style={styles.commentSection}>
              <MaterialCommunityIcons
                name="message-text-outline"
                size={14}
                color={Colors.text.tertiary}
              />
              <Text style={styles.commentText} numberOfLines={2}>
                {workout.comment}
              </Text>
            </View>
          )}
        </Pressable>
      </Animated.View>
    );
  }
);

WorkoutCard.displayName = 'WorkoutCard';

export const WorkoutDaySheet = forwardRef<BottomSheetModal, WorkoutDaySheetProps>(
  ({ date, workouts, onClose, onWorkoutPress }, ref) => {
    const { t } = useI18n();

    const snapPoints = useMemo(() => ['45%', '75%'], []);

    const renderBackdrop = useCallback(
      (props: BottomSheetDefaultBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.6}
        />
      ),
      []
    );

    const handleSheetChanges = useCallback(
      (index: number) => {
        if (index === -1) {
          onClose();
        }
      },
      [onClose]
    );

    // Format date for display
    const formattedDate = useMemo(() => {
      if (!date) return '';
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    }, [date]);

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.background}
        enableDismissOnClose
        enablePanDownToClose
      >
        <BottomSheetView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.dateText}>{formattedDate}</Text>
            <Text style={styles.workoutCount}>
              {workouts.length > 0
                ? t('history.calendar.workoutsOnDay', { count: workouts.length })
                : t('history.calendar.noWorkoutsOnDay')}
            </Text>
          </View>

          {/* Workout list */}
          {workouts.length > 0 ? (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {workouts.map((workout, index) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  index={index}
                  t={t}
                  onPress={onWorkoutPress ? () => onWorkoutPress(workout) : undefined}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={48}
                color={Colors.text.tertiary}
              />
              <Text style={styles.emptyText}>{t('history.calendar.noWorkoutsOnDay')}</Text>
            </View>
          )}
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

WorkoutDaySheet.displayName = 'WorkoutDaySheet';

const styles = StyleSheet.create({
  background: {
    backgroundColor: Colors.background.elevated,
  },
  handle: {
    backgroundColor: Colors.text.muted,
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
    marginBottom: Spacing.md,
  },
  dateText: {
    fontSize: Typography.sizes.h2,
    fontFamily: Typography.fonts.heading,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  workoutCount: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  workoutCard: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
    padding: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  typeBadge: {
    backgroundColor: Colors.primary.main + '15',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary.main,
  },
  typeBadgeText: {
    color: Colors.primary.main,
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  timeText: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  exercisesList: {
    gap: Spacing.xs,
  },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    flex: 1,
  },
  exerciseDetails: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  detailText: {
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodyMedium,
    color: Colors.text.tertiary,
    backgroundColor: Colors.metric.default + '20',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  moreExercises: {
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.body,
    color: Colors.text.tertiary,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
  commentSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.state.border,
  },
  commentText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    fontFamily: Typography.fonts.body,
    color: Colors.text.tertiary,
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    color: Colors.text.tertiary,
    marginTop: Spacing.md,
  },
});

export default WorkoutDaySheet;
