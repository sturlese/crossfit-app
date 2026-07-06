import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';

// Local color constants for states not in design system
const StateColors = {
  error: '#e74c3c',
  errorBackground: 'rgba(231, 76, 60, 0.1)',
  success: '#27ae60',
  successBackground: 'rgba(39, 174, 96, 0.1)',
};

// Use unified neutral gray for all metrics
const METRIC_COLOR = Colors.metric.default;
import { CreateCustomWorkoutExerciseInput, WodType } from '../../types/customWorkout';
import { getCategoryInfo } from '../../services/ExerciseCatalogService';
import { useI18n } from '../../contexts/I18nContext';
import { WorkoutNameInput } from './WorkoutNameInput';
import {
  validateCustomWorkout,
  generateDefaultWorkoutName,
  ValidationError,
} from '../../utils/customWorkoutValidation';

interface ReviewStepProps {
  wodType: WodType;
  timeCap: number;
  rounds: number;
  exercises: CreateCustomWorkoutExerciseInput[];
  workoutName: string;
  onNameChange: (name: string) => void;
  isSaving?: boolean;
  testID?: string;
}

const WOD_TYPE_INFO: Record<WodType, { icon: string; label: string }> = {
  'AMRAP': { icon: 'infinity', label: 'AMRAP' },
  'EMOM': { icon: 'clock-outline', label: 'EMOM' },
  'For Time': { icon: 'timer-outline', label: 'For Time' },
};

interface ExerciseSummaryItemProps {
  exercise: CreateCustomWorkoutExerciseInput;
}

const ExerciseSummaryItem: React.FC<ExerciseSummaryItemProps> = React.memo(({
  exercise,
}) => {
  const { t } = useI18n();
  const categoryInfo = getCategoryInfo(exercise.exerciseTag);

  return (
    <View style={styles.exerciseItem}>
      {/* Square icon matching WodResultScreen style */}
      <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color }]}>
        <MaterialCommunityIcons
          name={categoryInfo.icon as any}
          size={24}
          color={Colors.text.primary}
        />
      </View>
      <View style={styles.exerciseContent}>
        <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
        <View style={styles.exerciseDetailsRow}>
          {exercise.value != null && exercise.metric && (
            <Text style={[styles.exerciseDetail, { color: METRIC_COLOR }]}>
              {exercise.value} {exercise.metric}
            </Text>
          )}
          {exercise.weight != null && (
            <Text style={[styles.exerciseDetail, { color: METRIC_COLOR }]}>
              {exercise.weight} {exercise.unit || 'kg'}
            </Text>
          )}
          {exercise.reps != null && (
            <Text style={[styles.exerciseDetail, { color: METRIC_COLOR }]}>
              {exercise.reps} {t('history.reps')}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
});

ExerciseSummaryItem.displayName = 'ExerciseSummaryItem';

export const ReviewStep: React.FC<ReviewStepProps> = React.memo(({
  wodType,
  timeCap,
  rounds,
  exercises,
  workoutName,
  onNameChange,
  isSaving = false,
  testID = 'review-step',
}) => {
  const { t } = useI18n();
  // Defensive fallback in case wodType is invalid or not in WOD_TYPE_INFO
  const typeInfo = WOD_TYPE_INFO[wodType] || WOD_TYPE_INFO['AMRAP'];

  const validation = useMemo(() => {
    return validateCustomWorkout(wodType, timeCap, rounds, exercises);
  }, [wodType, timeCap, rounds, exercises]);

  const suggestedName = useMemo(() => {
    return generateDefaultWorkoutName(wodType, timeCap, rounds, exercises);
  }, [wodType, timeCap, rounds, exercises]);

  const getTimeDisplay = () => {
    if (wodType === 'For Time') {
      return `${rounds} ${t('workoutBuilder.rounds')}`;
    }
    return `${timeCap} ${t('workoutBuilder.minutes')}`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      testID={testID}
    >
      {/* Workout Name */}
      <WorkoutNameInput
        value={workoutName}
        onChange={onNameChange}
        suggestedName={suggestedName}
        testID={`${testID}-name`}
      />

      {/* Workout Type Header - matching WodResultScreen style */}
      <View style={styles.wodHeaderCard}>
        <View style={styles.wodTypeChip}>
          <Text style={styles.wodTypeText}>{typeInfo.label}</Text>
        </View>
        <View style={styles.timeDisplay}>
          <MaterialCommunityIcons
            name={wodType === 'For Time' ? 'repeat-variant' : 'timer-outline'}
            size={18}
            color={Colors.text.secondary}
            style={styles.timeIcon}
          />
          <Text style={styles.timeText}>{getTimeDisplay()}</Text>
        </View>
      </View>

      {/* Exercises List - matching WodResultScreen sectionTitleRow */}
      <View style={styles.sectionTitleRow}>
        <MaterialCommunityIcons
          name="target"
          size={22}
          color={Colors.primary.main}
          style={styles.sectionIcon}
        />
        <Text style={styles.sectionTitle}>{t('workoutBuilder.exercises')}</Text>
      </View>
      <View style={styles.exercisesList}>
        {exercises.map((exercise, index) => (
          <ExerciseSummaryItem
            key={`${exercise.exerciseName}-${index}`}
            exercise={exercise}
          />
        ))}
      </View>

      {/* Validation Errors */}
      {!validation.isValid && (
        <View style={styles.errorsCard} testID={`${testID}-errors`}>
          {validation.errors.map((error: ValidationError, index: number) => (
            <Text key={index} style={styles.errorText}>
              {error.code === 'EMOM_TIME_NOT_DIVISIBLE'
                ? t('workoutBuilder.emomDivisibleError')
                : error.message}
            </Text>
          ))}
        </View>
      )}

      {/* Saving Indicator */}
      {isSaving && (
        <View style={styles.savingCard} testID={`${testID}-saving`}>
          <ActivityIndicator size="small" color={Colors.primary.main} />
          <Text style={styles.savingText}>{t('workoutBuilder.saving')}</Text>
        </View>
      )}
    </ScrollView>
  );
});

ReviewStep.displayName = 'ReviewStep';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  // WOD Header - matching WodResultScreen/EditableWodHeader style
  wodHeaderCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  wodTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.text.secondary,
  },
  wodTypeText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0.5,
  },
  timeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background.tertiary,
  },
  timeIcon: {
    marginRight: Spacing.xs,
  },
  timeText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  // Section header - matching WodResultScreen style
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionIcon: {
    marginRight: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    letterSpacing: 0.5,
  },
  exercisesList: {
    gap: Spacing.md,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseName: {
    ...Typography.body,
    fontWeight: '500',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  exerciseDetailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  exerciseDetail: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.regular,
    marginRight: Spacing.sm,
  },
  errorsCard: {
    backgroundColor: StateColors.errorBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: StateColors.error,
  },
  errorText: {
    ...Typography.body,
    color: StateColors.error,
  },
  savingCard: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  savingText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
});
