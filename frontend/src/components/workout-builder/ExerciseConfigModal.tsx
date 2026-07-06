import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { ExerciseCatalogEntry } from '../../repositories/interfaces/IExerciseRepository';
import { CreateCustomWorkoutExerciseInput, ExerciseTag, WeightUnit } from '../../types/customWorkout';
import { getExerciseFieldConfig, getCategoryInfo } from '../../services/ExerciseCatalogService';
import { useI18n } from '../../contexts/I18nContext';

interface ExerciseConfigModalProps {
  visible: boolean;
  exercise: ExerciseCatalogEntry | null;
  initialConfig?: Partial<CreateCustomWorkoutExerciseInput>;
  userWeightUnit: WeightUnit;
  onSave: (config: CreateCustomWorkoutExerciseInput) => void;
  onCancel: () => void;
  testID?: string;
}

export const ExerciseConfigModal: React.FC<ExerciseConfigModalProps> = React.memo(({
  visible,
  exercise,
  initialConfig,
  userWeightUnit,
  onSave,
  onCancel,
  testID = 'exercise-config-modal',
}) => {
  const { t } = useI18n();

  // Local state for form fields
  const [reps, setReps] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [value, setValue] = useState<string>('');
  const [metric, setMetric] = useState<string>('cal');

  // Reset form when exercise changes
  useEffect(() => {
    if (exercise) {
      const fieldConfig = getExerciseFieldConfig(exercise);

      if (initialConfig) {
        // Edit mode - use existing values
        setReps(initialConfig.reps?.toString() || '');
        setWeight(initialConfig.weight?.toString() || '');
        setValue(initialConfig.value?.toString() || '');
        setMetric(initialConfig.metric || exercise.default_metric || 'cal');
      } else {
        // New exercise - use defaults
        if (fieldConfig.hasReps) {
          setReps('10');
        }
        if (fieldConfig.hasWeight && exercise.tag === 'weightlifting') {
          const defaultWeight = userWeightUnit === 'kg' ? exercise.kg : exercise.lbs;
          setWeight(defaultWeight?.toString() || '');
        }
        if (fieldConfig.hasCaloriesOrDistance) {
          setValue(exercise.default_value?.toString() || '20');
          setMetric(exercise.default_metric || 'cal');
        }
      }
    }
  }, [exercise, initialConfig, userWeightUnit]);

  const handleSave = useCallback(() => {
    if (!exercise) return;

    const config: CreateCustomWorkoutExerciseInput = {
      exerciseName: exercise.name,
      exerciseTag: exercise.tag as ExerciseTag,
      orderIndex: 0, // Will be set by the parent
      demoUrl: exercise.demo_url,
    };

    const fieldConfig = getExerciseFieldConfig(exercise);

    if (fieldConfig.hasReps && reps) {
      config.reps = parseInt(reps, 10);
    }

    if (fieldConfig.hasWeight && weight) {
      config.weight = parseFloat(weight);
      config.unit = userWeightUnit;
    }

    if (fieldConfig.hasCaloriesOrDistance && value) {
      config.value = parseInt(value, 10);
      config.metric = metric;
    }

    onSave(config);
  }, [exercise, reps, weight, value, metric, userWeightUnit, onSave]);

  const isValid = useCallback(() => {
    if (!exercise) return false;

    const fieldConfig = getExerciseFieldConfig(exercise);

    if (fieldConfig.hasReps && (!reps || parseInt(reps, 10) <= 0)) {
      return false;
    }

    if (fieldConfig.hasCaloriesOrDistance && (!value || parseInt(value, 10) <= 0)) {
      return false;
    }

    return true;
  }, [exercise, reps, value]);

  if (!exercise) return null;

  const fieldConfig = getExerciseFieldConfig(exercise);
  const categoryInfo = getCategoryInfo(exercise.tag as ExerciseTag);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onCancel}
      testID={testID}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('exerciseSelector.configureExercise')}</Text>
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Exercise info */}
            <View style={styles.exerciseInfo}>
              <View style={[styles.categoryBadge, { backgroundColor: categoryInfo.color }]}>
                <MaterialCommunityIcons
                  name={categoryInfo.icon as any}
                  size={16}
                  color={Colors.text.primary}
                />
              </View>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
            </View>

            {/* Reps input */}
            {fieldConfig.hasReps && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t('exerciseSelector.reps')}</Text>
                <View style={styles.inputRow}>
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setReps(Math.max(1, parseInt(reps || '0', 10) - 1).toString())}
                    testID={`${testID}-reps-decrement`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.decrease')}
                  >
                    <MaterialCommunityIcons name="minus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.numberInput}
                    value={reps}
                    onChangeText={setReps}
                    keyboardType="number-pad"
                    placeholder="10"
                    placeholderTextColor={Colors.text.disabled}
                    testID={`${testID}-reps-input`}
                  />
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setReps((parseInt(reps || '0', 10) + 1).toString())}
                    testID={`${testID}-reps-increment`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.increase')}
                  >
                    <MaterialCommunityIcons name="plus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Weight input */}
            {fieldConfig.hasWeight && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t('exerciseSelector.weight')} ({userWeightUnit})
                </Text>
                <View style={styles.inputRow}>
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setWeight(Math.max(0, parseFloat(weight || '0') - 5).toString())}
                    testID={`${testID}-weight-decrement`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.decrease')}
                  >
                    <MaterialCommunityIcons name="minus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.numberInput}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={Colors.text.disabled}
                    testID={`${testID}-weight-input`}
                  />
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setWeight((parseFloat(weight || '0') + 5).toString())}
                    testID={`${testID}-weight-increment`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.increase')}
                  >
                    <MaterialCommunityIcons name="plus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.inputHint}>{t('exerciseSelector.weightOptional')}</Text>
              </View>
            )}

            {/* Calories/Distance input */}
            {fieldConfig.hasCaloriesOrDistance && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t('exerciseSelector.value')}</Text>

                {/* Metric selector */}
                <View style={styles.metricSelector}>
                  <TouchableOpacity
                    style={[styles.metricOption, metric === 'cal' && styles.metricOptionSelected]}
                    onPress={() => setMetric('cal')}
                    testID={`${testID}-metric-cal`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: metric === 'cal' }}
                    accessibilityLabel={t('exerciseSelector.calories')}
                  >
                    <Text style={[
                      styles.metricOptionText,
                      metric === 'cal' && styles.metricOptionTextSelected,
                    ]}>
                      {t('exerciseSelector.calories')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.metricOption, metric === 'meters' && styles.metricOptionSelected]}
                    onPress={() => setMetric('meters')}
                    testID={`${testID}-metric-meters`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: metric === 'meters' }}
                    accessibilityLabel={t('exerciseSelector.meters')}
                  >
                    <Text style={[
                      styles.metricOptionText,
                      metric === 'meters' && styles.metricOptionTextSelected,
                    ]}>
                      {t('exerciseSelector.meters')}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputRow}>
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setValue(Math.max(1, parseInt(value || '0', 10) - 5).toString())}
                    testID={`${testID}-value-decrement`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.decrease')}
                  >
                    <MaterialCommunityIcons name="minus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.numberInput}
                    value={value}
                    onChangeText={setValue}
                    keyboardType="number-pad"
                    placeholder="20"
                    placeholderTextColor={Colors.text.disabled}
                    testID={`${testID}-value-input`}
                  />
                  <TouchableOpacity
                    style={styles.stepButton}
                    onPress={() => setValue((parseInt(value || '0', 10) + 5).toString())}
                    testID={`${testID}-value-increment`}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.increase')}
                  >
                    <MaterialCommunityIcons name="plus" size={20} color={Colors.primary.main} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              testID={`${testID}-cancel`}
              accessibilityRole="button"
              accessibilityLabel={t('common.cancel')}
            >
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, !isValid() && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={!isValid()}
              testID={`${testID}-save`}
              accessibilityRole="button"
              accessibilityLabel={t('exerciseSelector.addExercise')}
              accessibilityState={{ disabled: !isValid() }}
            >
              <Text style={[
                styles.saveButtonText,
                !isValid() && styles.saveButtonTextDisabled,
              ]}>
                {t('exerciseSelector.addExercise')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

ExerciseConfigModal.displayName = 'ExerciseConfigModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.background.primary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '80%',
    minHeight: 300,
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
  content: {
    flexGrow: 1,
    flexShrink: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  exerciseName: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    flex: 1,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  numberInput: {
    flex: 1,
    height: 56,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    textAlign: 'center',
    color: Colors.text.primary,
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
  },
  inputHint: {
    color: Colors.text.disabled,
    fontSize: Typography.sizes.xs,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  metricSelector: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  metricOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.state.border,
    alignItems: 'center',
  },
  metricOptionSelected: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  metricOptionText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  metricOptionTextSelected: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontWeight: Typography.weights.bold,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.background.secondary,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  saveButton: {
    flex: 2,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
  },
  saveButtonTextDisabled: {
    // Keep white text, opacity handles the disabled look
  },
});
