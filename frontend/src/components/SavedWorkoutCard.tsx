import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius, ComponentTokens } from './design-system';
import { CustomWorkout, CustomWorkoutExercise } from '../types/customWorkout';
import { useI18n } from '../contexts/I18nContext';

// Helper to get exercise color by tag
const getExerciseNameColor = (tag?: string): string => {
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

interface SavedWorkoutCardProps {
  workout: CustomWorkout;
  onPress: () => void;
  onMenuPress: () => void;
  testID?: string;
}

interface ExerciseItemProps {
  exercise: CustomWorkoutExercise;
}

const ExerciseItem: React.FC<ExerciseItemProps> = React.memo(({ exercise }) => {
  const { t } = useI18n();

  return (
    <View style={styles.exerciseItem}>
      <Text style={[styles.exerciseName, { color: getExerciseNameColor(exercise.exerciseTag) }]} numberOfLines={1}>
        {exercise.exerciseName}
      </Text>
      <View style={styles.exerciseDetails}>
        {exercise.metric && exercise.value != null && (
          <View style={styles.detailPill}>
            <Text style={styles.detailText}>
              {exercise.value} {exercise.metric}
            </Text>
          </View>
        )}
        {exercise.weight != null && (
          <View style={styles.detailPill}>
            <Text style={styles.detailText}>
              {exercise.weight} {exercise.unit || 'kg'}
            </Text>
          </View>
        )}
        {exercise.reps != null && (
          <View style={styles.detailPill}>
            <Text style={styles.detailText}>
              {exercise.reps} {t('history.reps')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
});

ExerciseItem.displayName = 'ExerciseItem';

export const SavedWorkoutCard: React.FC<SavedWorkoutCardProps> = React.memo(({
  workout,
  onPress,
  onMenuPress,
  testID = 'saved-workout-card',
}) => {
  const { t } = useI18n();

  const getTypeLabel = () => {
    switch (workout.wodType) {
      case 'AMRAP': return 'AMRAP';
      case 'EMOM': return 'EMOM';
      case 'For Time': return 'FOR TIME';
      default: return (workout.wodType as string | undefined)?.toUpperCase() ?? '';
    }
  };

  const getConfigLabel = () => {
    if (workout.wodType === 'For Time') {
      return `${workout.rounds} ${t('workoutBuilder.rounds')}`;
    }
    return `${workout.timeCap} min`;
  };

  const exercises = useMemo(() => workout.exercises || [], [workout.exercises]);

  const accessibilityDescription = `${workout.name || t('myWods.unnamedWorkout')}, ${getTypeLabel()}, ${getConfigLabel()}, ${workout.exerciseCount} ${t('workoutBuilder.exercises')}`;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityDescription}
      accessibilityHint={t('myWods.tapToStart')}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.name} numberOfLines={1}>
            {workout.name || t('myWods.unnamedWorkout')}
          </Text>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{getTypeLabel()}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.configText}>{getConfigLabel()}</Text>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={onMenuPress}
            hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
            testID={`${testID}-menu`}
            accessibilityRole="button"
            accessibilityLabel={t('myWods.moreOptions')}
            accessibilityHint={t('myWods.openMenuHint')}
          >
            <MaterialCommunityIcons
              name="dots-vertical"
              size={24}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Exercises list */}
      <View style={styles.exercisesList}>
        {exercises.map((exercise, idx) => (
          <ExerciseItem key={`${exercise.exerciseName}-${idx}`} exercise={exercise} />
        ))}
        {workout.wodType === 'For Time' && workout.rounds && (
          <Text style={styles.roundsText}>
            {workout.rounds} {t('history.rounds')}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});

SavedWorkoutCard.displayName = 'SavedWorkoutCard';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
    padding: Spacing.lg,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
    flexShrink: 1,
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
  configText: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
  },
  menuButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  exercisesList: {
    gap: Spacing.sm,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    flex: 1,
  },
  exerciseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  detailPill: {
    backgroundColor: Colors.metric.default + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  detailText: {
    color: Colors.metric.default,
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  roundsText: {
    color: Colors.text.tertiary,
    fontSize: Typography.sizes.xs,
    fontFamily: Typography.fonts.bodyMedium,
    marginTop: Spacing.xs,
  },
});
