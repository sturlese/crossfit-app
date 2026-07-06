import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Spacing, Typography, BorderRadius } from '../components/design-system';
import { useI18n } from '../contexts/I18nContext';
import { useCustomWorkouts } from '../store/store';
import { useAuth } from '../hooks/auth/useAuth';
import { WodTypeSelector } from '../components/workout-builder/WodTypeSelector';
import { WodConfigStep } from '../components/workout-builder/WodConfigStep';
import { ExerciseSelector } from '../components/workout-builder/ExerciseSelector';
import { ReviewStep } from '../components/workout-builder/ReviewStep';
import { WodType } from '../types/wodEditor';
import { CreateCustomWorkoutExerciseInput } from '../types/customWorkout';
import { RootStackParamList } from '../navigation/AppNavigator';
import { createCustomWorkout, updateCustomWorkout } from '../services/CustomWorkoutService';
import { validateCustomWorkout, generateDefaultWorkoutName } from '../utils/customWorkoutValidation';
import { useCustomWorkoutDraft } from '../hooks/useCustomWorkoutDraft';
import { useAnalytics } from '../hooks/useAnalytics';
import { CUSTOM_WORKOUT_EVENTS } from '../services/analytics/AnalyticsEvents';
import { createLogger } from '../services/logging';

const log = createLogger('CreateWorkout');

type CreateWorkoutNavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Wizard steps
type WizardStep = 'type' | 'config' | 'exercises' | 'review';

const STEPS: WizardStep[] = ['type', 'config', 'exercises', 'review'];

export const CreateWorkoutScreen: React.FC = React.memo(() => {
  const { t } = useI18n();
  const navigation = useNavigation<CreateWorkoutNavigationProp>();
  const { user } = useAuth();
  const userId = user?.id;
  const {
    draft,
    editingWorkoutId,
    setDraftWodType,
    setDraftTimeCap,
    setDraftRounds,
    setDraftName,
    addExerciseToDraft,
    updateExerciseInDraft,
    removeExerciseFromDraft,
    reorderExercisesInDraft,
    addCustomWorkout,
    updateCustomWorkoutInList,
    clearDraft,
  } = useCustomWorkouts();

  // Draft persistence hook
  const {
    hasSavedDraft,
    recoverDraft,
    clearSavedDraft,
  } = useCustomWorkoutDraft();

  // Analytics
  const analytics = useAnalytics();

  // Current step state
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [hasCheckedDraft, setHasCheckedDraft] = useState(false);
  const currentStep = STEPS[currentStepIndex];

  // Check for saved draft on mount (only for new workouts)
  useEffect(() => {
    if (hasCheckedDraft || editingWorkoutId) return;

    const checkForDraft = async () => {
      const hasExistingDraft = await hasSavedDraft();
      if (hasExistingDraft) {
        Alert.alert(
          t('workoutBuilder.resumeDraftTitle'),
          t('workoutBuilder.resumeDraftMessage'),
          [
            {
              text: t('workoutBuilder.startFresh'),
              style: 'destructive',
              onPress: () => {
                clearSavedDraft();
                clearDraft();
              },
            },
            {
              text: t('workoutBuilder.resumeDraft'),
              onPress: () => {
                recoverDraft();
                analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_DRAFT_RECOVERED, {});
              },
            },
          ]
        );
      }
      setHasCheckedDraft(true);
    };

    checkForDraft();
  }, [hasCheckedDraft, editingWorkoutId, hasSavedDraft, recoverDraft, clearSavedDraft, clearDraft, t]);

  // Validation for review step
  const validation = useMemo(() => {
    if (currentStep !== 'review' || !draft.wodType) return { isValid: true, errors: [] };
    return validateCustomWorkout(
      draft.wodType,
      draft.timeCap || 0,
      draft.rounds || 0,
      draft.exercises
    );
  }, [currentStep, draft]);

  // Determine if we can go forward
  const canGoNext = useMemo(() => {
    switch (currentStep) {
      case 'type':
        return draft.wodType !== null;
      case 'config':
        if (draft.wodType === 'For Time') {
          return draft.rounds !== null && draft.rounds >= 1;
        }
        return draft.timeCap !== null && draft.timeCap >= 1;
      case 'exercises':
        return draft.exercises.length > 0;
      case 'review':
        return validation.isValid && !isSaving;
      default:
        return false;
    }
  }, [currentStep, draft, validation.isValid, isSaving]);

  const handleBack = useCallback(() => {
    if (currentStepIndex === 0) {
      // On first step, go back to MyWods
      navigation.goBack();
    } else {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  }, [currentStepIndex, navigation]);

  const handleSave = useCallback(async () => {
    if (!userId || !draft.wodType) {
      return;
    }

    // Use custom name or generate default
    const workoutName = draft.name || generateDefaultWorkoutName(
      draft.wodType,
      draft.timeCap || 0,
      draft.rounds || 0,
      draft.exercises
    );

    setIsSaving(true);
    try {
      if (editingWorkoutId) {
        // Update existing workout
        const updated = await updateCustomWorkout(userId, {
          id: editingWorkoutId,
          name: workoutName,
          wodType: draft.wodType,
          timeCap: draft.timeCap || undefined,
          rounds: draft.rounds || undefined,
          exercises: draft.exercises,
        });
        if (updated) {
          analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_UPDATED, {
            workout_id: updated.id,
            wod_type: updated.wodType,
            exercise_count: draft.exercises.length,
            time_cap: draft.timeCap,
            rounds: draft.rounds,
          });
          updateCustomWorkoutInList(updated);
          clearDraft();
          clearSavedDraft();
          navigation.goBack();
        } else {
          Alert.alert(t('common.error'), t('workoutBuilder.saveError'));
        }
      } else {
        // Create new workout
        const created = await createCustomWorkout(userId, {
          name: workoutName,
          wodType: draft.wodType,
          timeCap: draft.timeCap || undefined,
          rounds: draft.rounds || undefined,
          exercises: draft.exercises,
        });
        if (created) {
          analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_CREATED, {
            workout_id: created.id,
            wod_type: created.wodType,
            exercise_count: draft.exercises.length,
            time_cap: draft.timeCap,
            rounds: draft.rounds,
          });
          addCustomWorkout(created);
          clearDraft();
          clearSavedDraft();
          navigation.goBack();
        } else {
          Alert.alert(t('common.error'), t('workoutBuilder.saveError'));
        }
      }
    } catch (error) {
      log.error('Error saving workout', error);
      Alert.alert(t('common.error'), t('workoutBuilder.saveError'));
    } finally {
      setIsSaving(false);
    }
  }, [userId, draft, editingWorkoutId, addCustomWorkout, updateCustomWorkoutInList, clearDraft, clearSavedDraft, navigation, t, analytics]);

  const handleNext = useCallback(() => {
    if (currentStep === 'review') {
      handleSave();
    } else if (currentStepIndex < STEPS.length - 1) {
      const nextStep = STEPS[currentStepIndex + 1];
      analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_BUILDER_STEP, {
        step_from: currentStep,
        step_to: nextStep,
        step_number: currentStepIndex + 2,
        wod_type: draft.wodType,
        exercise_count: draft.exercises.length,
      });
      setCurrentStepIndex(currentStepIndex + 1);
    }
  }, [currentStep, currentStepIndex, handleSave, analytics, draft.wodType, draft.exercises.length]);

  const handleTypeSelect = useCallback((type: WodType) => {
    setDraftWodType(type);
    // Set default values based on type
    if (type === 'For Time') {
      setDraftRounds(3);
    } else {
      setDraftTimeCap(12);
    }
  }, [setDraftWodType, setDraftTimeCap, setDraftRounds]);

  const handleAddExercise = useCallback((exercise: CreateCustomWorkoutExerciseInput) => {
    addExerciseToDraft(exercise);
  }, [addExerciseToDraft]);

  const handleUpdateExercise = useCallback((index: number, exercise: CreateCustomWorkoutExerciseInput) => {
    updateExerciseInDraft(index, exercise);
  }, [updateExerciseInDraft]);

  const handleRemoveExercise = useCallback((index: number) => {
    removeExerciseFromDraft(index);
  }, [removeExerciseFromDraft]);

  const handleReorderExercises = useCallback((fromIndex: number, toIndex: number) => {
    reorderExercisesInDraft(fromIndex, toIndex);
  }, [reorderExercisesInDraft]);

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {STEPS.map((step, index) => (
        <View key={step} style={styles.stepDotContainer}>
          <View
            style={[
              styles.stepDot,
              index <= currentStepIndex && styles.stepDotActive,
              index < currentStepIndex && styles.stepDotCompleted,
            ]}
          >
            {index < currentStepIndex && (
              <MaterialCommunityIcons
                name="check"
                size={12}
                color={Colors.text.primary}
              />
            )}
          </View>
          {index < STEPS.length - 1 && (
            <View
              style={[
                styles.stepLine,
                index < currentStepIndex && styles.stepLineActive,
              ]}
            />
          )}
        </View>
      ))}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'type':
        return (
          <WodTypeSelector
            selectedType={draft.wodType}
            onTypeSelect={handleTypeSelect}
          />
        );
      case 'config':
        if (!draft.wodType) return null;
        return (
          <WodConfigStep
            wodType={draft.wodType}
            timeCap={draft.timeCap}
            rounds={draft.rounds}
            onTimeCapChange={setDraftTimeCap}
            onRoundsChange={setDraftRounds}
          />
        );
      case 'exercises':
        return (
          <ExerciseSelector
            selectedExercises={draft.exercises}
            onAddExercise={handleAddExercise}
            onRemoveExercise={handleRemoveExercise}
            onReorderExercises={handleReorderExercises}
            onUpdateExercise={handleUpdateExercise}
          />
        );
      case 'review':
        return (
          <ReviewStep
            wodType={draft.wodType || 'AMRAP'}
            timeCap={draft.timeCap || 12}
            rounds={draft.rounds || 1}
            exercises={draft.exercises}
            workoutName={draft.name || ''}
            onNameChange={setDraftName}
            isSaving={isSaving}
            testID="review-step"
          />
        );
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'type':
        return t('workoutBuilder.stepType');
      case 'config':
        return t('workoutBuilder.stepConfig');
      case 'exercises':
        return t('workoutBuilder.stepExercises');
      case 'review':
        return t('workoutBuilder.stepReview');
      default:
        return '';
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {editingWorkoutId
              ? t('workoutBuilder.editTitle')
              : t('workoutBuilder.createTitle')
            }
          </Text>
          <Text style={styles.headerStep}>
            {t('workoutBuilder.step', { current: currentStepIndex + 1, total: STEPS.length })}
          </Text>
        </View>

        {/* Step indicator */}
        {renderStepIndicator()}

        {/* Step title */}
        <Text style={styles.stepTitle}>{getStepTitle()}</Text>

        {/* Content */}
        {currentStep === 'exercises' || currentStep === 'review' ? (
          <View style={styles.content}>
            {renderCurrentStep()}
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {renderCurrentStep()}
          </ScrollView>
        )}

        {/* Footer with navigation buttons */}
        <View style={styles.footer}>
          {currentStepIndex > 0 ? (
            <>
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                testID="create-workout-prev"
                accessibilityRole="button"
                accessibilityLabel={t('workoutBuilder.back')}
              >
                <Text style={styles.backButtonText}>{t('workoutBuilder.back')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.nextButton,
                  !canGoNext && styles.nextButtonDisabled,
                ]}
                onPress={handleNext}
                disabled={!canGoNext}
                testID="create-workout-next"
                accessibilityRole="button"
                accessibilityLabel={currentStep === 'review' ? t('workoutBuilder.save') : t('workoutBuilder.next')}
                accessibilityState={{ disabled: !canGoNext }}
              >
                <Text style={[
                  styles.nextButtonText,
                  !canGoNext && styles.nextButtonTextDisabled,
                ]}>
                  {currentStep === 'review'
                    ? t('workoutBuilder.save')
                    : t('workoutBuilder.next')
                  }
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[
                styles.nextButtonFull,
                !canGoNext && styles.nextButtonDisabled,
              ]}
              onPress={handleNext}
              disabled={!canGoNext}
              testID="create-workout-next"
              accessibilityRole="button"
              accessibilityLabel={t('workoutBuilder.next')}
              accessibilityState={{ disabled: !canGoNext }}
            >
              <Text style={[
                styles.nextButtonText,
                !canGoNext && styles.nextButtonTextDisabled,
              ]}>
                {t('workoutBuilder.next')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
});

CreateWorkoutScreen.displayName = 'CreateWorkoutScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background.secondary,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  headerStep: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.xs,
    marginTop: 2,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  stepDotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.background.secondary,
    borderWidth: 2,
    borderColor: Colors.state.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.primary.main,
  },
  stepDotCompleted: {
    backgroundColor: Colors.state.success,
    borderColor: Colors.state.success,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: Colors.state.border,
    marginHorizontal: Spacing.xs,
  },
  stepLineActive: {
    backgroundColor: Colors.state.success,
  },
  stepTitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: Spacing.md,
    flexGrow: 1,
  },
  placeholderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  placeholderText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.background.secondary,
    gap: Spacing.md,
  },
  backButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
  },
  nextButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary.main,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  nextButtonFull: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary.main,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
  },
  nextButtonTextDisabled: {
    // Keep white text, opacity handles the disabled look
  },
});
