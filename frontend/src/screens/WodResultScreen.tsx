import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { generateWOD, ExerciseCatalogEntry, UserUnits, UserPrefs } from '../services/generateWOD';
import YoutubePlayer from 'react-native-youtube-iframe';
import { optimizeWod } from '../services/wodOptimizer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGlobalLoader } from '../contexts/LoaderContext';
import { GlobalLoader } from '../components/GlobalLoader';
import { useI18n } from '../contexts/I18nContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button } from '../components/design-system';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
} from '../styles/designSystem';
import { WarmupCard } from '../components/WarmupCard';
import { WarmupSheet } from '../components/WarmupSheet';
import { useWarmupSheet } from '../hooks/useWarmupSheet';
import { useAnalytics } from '../hooks/useAnalytics';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { EditableValue } from '../components/EditableValue';
import { EditableWodHeader } from '../components/EditableWodHeader';
import { NumericInputModal } from '../components/NumericInputModal';
import { EditableValueType, VALUE_CONSTRAINTS, getExerciseEditConfig } from '../types/wodEditor';
import { WodType } from '../types/wodEditor';
import { createLogger } from '../services/logging';

const log = createLogger('WodResult');

// Exercise family config with Incubus semantic colors
const EXERCISE_FAMILIES = {
  Weightlifting: {
    icon: 'dumbbell',
    color: Colors.exercise.weightlifting,
    backgroundColor: Colors.exercise.weightlifting,
  },
  Gymnastics: {
    icon: 'circle-outline',
    color: Colors.exercise.gymnastics,
    backgroundColor: Colors.exercise.gymnastics,
  },
  Monostructural: {
    icon: 'heart-pulse',
    color: Colors.exercise.monostructural,
    backgroundColor: Colors.exercise.monostructural,
  },
};

const DEFAULT_FAMILY = {
  icon: 'dumbbell',
  color: Colors.exercise.weightlifting,
  backgroundColor: Colors.exercise.weightlifting,
};

const WOD_TYPE_ICONS: Record<string, string> = {
  AMRAP: 'repeat-variant',
  EMOM: 'timer-outline',
  'For Time': 'fire',
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const getFamily = (ex: any) => {
  if (ex.tag) {
    if (ex.tag === 'weightlifting') return 'Weightlifting';
    if (ex.tag === 'gymnastics') return 'Gymnastics';
    if (ex.tag === 'monostructural') return 'Monostructural';
    return ex.tag.charAt(0).toUpperCase() + ex.tag.slice(1);
  }
  return 'Weightlifting';
};

function extractYoutubeId(url: string | undefined | null): string | null {
  if (!url) return null;
  const regex = /(?:youtube\.com\/(?:.*v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  if (match && match[1]) return match[1];
  return null;
}

function mergeWod(original, optimized) {
  if (!Array.isArray(original) || !Array.isArray(optimized) || original.length !== optimized.length) {
    return original;
  }
  for (let i = 0; i < original.length; i++) {
    const diffs = [];
    if (original[i].name !== optimized[i].name) diffs.push(`name: '${original[i].name}' vs '${optimized[i].name}'`);
    if (original[i].type !== optimized[i].type) diffs.push(`type: '${original[i].type}' vs '${optimized[i].type}'`);
    if (diffs.length > 0) {
      return original;
    }
  }
  const merged = original.map((ex, i) => ({
    ...ex,
    reps: optimized[i].reps,
    timecap: optimized[i].timecap ?? ex.timecap,
  }));
  return merged;
}

const WodResultScreen = ({ route }: any) => {
  const navigation = useNavigation<NavigationProp>();
  const { t, currentLanguage } = useI18n();
  const { settings } = useSettings();

  const warmupData = route.params.wod?.warmup || [];
  const { sheetRef, openSheet, closeSheet, handleSheetChanges, totalDuration, isOpen } = useWarmupSheet(warmupData || []);
  const { wod: initialWodRaw, wodType, wodId, createdAt, allExercises, userUnits, userPrefs, timeCap, rounds } = route.params;
  const { showLoader, hideLoader, loaderVisible } = useGlobalLoader();
  const analytics = useAnalytics();

  const initialExercises = Array.isArray(initialWodRaw)
    ? initialWodRaw
    : (initialWodRaw && Array.isArray(initialWodRaw.exercises))
      ? initialWodRaw.exercises
      : [];

  const originalWod = React.useRef<any[]>(initialExercises);

  const [wod, setWod] = React.useState<any[]>(originalWod.current);
  const [localTimeCap, setLocalTimeCap] = React.useState<number | undefined>(timeCap);
  const [localRounds, setLocalRounds] = React.useState<number | undefined>(rounds);
  const [loading, setLoading] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [currentVideo, setCurrentVideo] = React.useState<string | null>(null);
  const [currentExerciseName, setCurrentExerciseName] = React.useState<string | null>(null);

  const [editModalVisible, setEditModalVisible] = React.useState(false);
  const [editingExerciseIndex, setEditingExerciseIndex] = React.useState<number | null>(null);
  const [editingField, setEditingField] = React.useState<'reps' | 'weight' | 'value' | null>(null);
  const [editingValueType, setEditingValueType] = React.useState<EditableValueType>('reps');
  const [editingCurrentValue, setEditingCurrentValue] = React.useState<number>(0);
  const [editingUnit, setEditingUnit] = React.useState<string | undefined>(undefined);
  const [editingTitle, setEditingTitle] = React.useState<string>('');

  React.useEffect(() => {
    const exercises = Array.isArray(initialWodRaw)
      ? initialWodRaw
      : (initialWodRaw && Array.isArray(initialWodRaw.exercises))
        ? initialWodRaw.exercises
        : [];
    const newRounds = Array.isArray(initialWodRaw)
      ? undefined
      : initialWodRaw && typeof initialWodRaw.rounds === 'number'
        ? initialWodRaw.rounds
        : undefined;
    const newTimeCap = Array.isArray(initialWodRaw)
      ? undefined
      : initialWodRaw && typeof initialWodRaw.timeCap === 'number'
        ? initialWodRaw.timeCap
        : undefined;
    if (Array.isArray(exercises) && exercises.length > 0) {
      setWod(exercises);
      if (typeof newRounds === 'number') setLocalRounds(newRounds);
      if (typeof newTimeCap === 'number') setLocalTimeCap(newTimeCap);
    } else if (Array.isArray(exercises) && exercises.length === 0) {
      setWod(originalWod.current);
    }
  }, [initialWodRaw]);

  const handleEditExercise = useCallback((
    exerciseIndex: number,
    field: 'reps' | 'weight' | 'value',
    currentValue: number,
    exercise: any
  ) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingExerciseIndex(exerciseIndex);
    setEditingField(field);
    setEditingCurrentValue(currentValue);

    if (field === 'reps') {
      setEditingValueType('reps');
      setEditingUnit(t('wodResult.reps'));
      setEditingTitle(t('editWod.editReps'));
    } else if (field === 'weight') {
      setEditingValueType('weight');
      setEditingUnit(exercise.unit || 'kg');
      setEditingTitle(t('editWod.editWeight'));
    } else if (field === 'value') {
      if (exercise.metric === 'cal') {
        setEditingValueType('calories');
        setEditingUnit('cal');
        setEditingTitle(t('editWod.editCalories'));
      } else {
        setEditingValueType('distance');
        setEditingUnit(exercise.metric || 'meters');
        setEditingTitle(t('editWod.editDistance'));
      }
    }

    setEditModalVisible(true);
  }, [t]);

  const handleSaveExerciseEdit = useCallback((newValue: number) => {
    if (editingExerciseIndex === null || editingField === null) return;

    const updatedWod = [...wod];
    const exercise = { ...updatedWod[editingExerciseIndex] };

    const constraints = VALUE_CONSTRAINTS[editingValueType];
    const constrainedValue = Math.max(constraints.min, Math.min(constraints.max, newValue));

    exercise[editingField] = constrainedValue;
    updatedWod[editingExerciseIndex] = exercise;

    setWod(updatedWod);
    setEditModalVisible(false);
    setEditingExerciseIndex(null);
    setEditingField(null);

    analytics.track('WOD Exercise Edited', {
      wod_id: wodId,
      wod_type: wodType,
      exercise_index: editingExerciseIndex,
      field: editingField,
      old_value: editingCurrentValue,
      new_value: constrainedValue,
    });
  }, [editingExerciseIndex, editingField, editingValueType, wod, wodId, wodType, editingCurrentValue, analytics]);

  const handleCancelEdit = useCallback(() => {
    setEditModalVisible(false);
    setEditingExerciseIndex(null);
    setEditingField(null);
  }, []);

  const handleTimeCapChange = useCallback((newTimeCap: number) => {
    const oldValue = localTimeCap;
    setLocalTimeCap(newTimeCap);
    analytics.track('WOD TimeCap Edited', { wod_id: wodId, wod_type: wodType, old_value: oldValue, new_value: newTimeCap });
  }, [localTimeCap, wodId, wodType, analytics]);

  const handleRoundsChange = useCallback((newRounds: number) => {
    const oldValue = localRounds;
    setLocalRounds(newRounds);
    analytics.track('WOD Rounds Edited', { wod_id: wodId, wod_type: wodType, old_value: oldValue, new_value: newRounds });
  }, [localRounds, wodId, wodType, analytics]);

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    analytics.track('Workout Started from Result', {
      wod_id: wodId,
      wod_type: wodType,
      exercise_count: wod.length,
      estimated_duration: localTimeCap || localRounds,
      has_warmup: !!(warmupData && warmupData.length > 0),
    });
    navigation.replace('ActiveWorkout', {
      wodType,
      exercises: wod,
      wodId,
      createdAt,
      timeCap: localTimeCap,
      rounds: localRounds,
      warmup: route.params.wod?.warmup,
    });
  };

  const handleWarmupOpen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    analytics.track('Warmup Started', {
      wod_id: wodId,
      wod_type: wodType,
      warmup_duration: totalDuration,
      exercise_count: wod.length,
    });
    openSheet();
  };

  const handleNewWod = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      analytics.track('WOD Regeneration Requested', {
        original_wod_id: wodId,
        original_wod_type: wodType,
        original_exercise_count: wod.length,
      });

      showLoader();
      // Allow React to render the loader before running sync operations
      await new Promise(resolve => setTimeout(resolve, 50));
      const newWodObj = generateWOD(allExercises, userUnits, userPrefs);
      const newWod = Array.isArray(newWodObj)
        ? newWodObj
        : (newWodObj && Array.isArray(newWodObj.exercises))
          ? newWodObj.exercises
          : [];
      if (!Array.isArray(newWod) || newWod.length === 0) {
        navigation.setParams({ wod: originalWod.current });
        hideLoader();
        return;
      }
      const isDevLogin = (await AsyncStorage.getItem('isDevLogin')) === 'true';
      const optimizedWodObj = await optimizeWod(newWodObj, isDevLogin, settings.language);
      const optimizedWod = Array.isArray(optimizedWodObj)
        ? optimizedWodObj
        : (optimizedWodObj && Array.isArray(optimizedWodObj.exercises))
          ? optimizedWodObj.exercises
          : [];
      if (!Array.isArray(optimizedWod) || optimizedWod.length === 0) {
        navigation.setParams({ wod: originalWod.current });
        hideLoader();
        return;
      }
      const merged = mergeWod(newWod, optimizedWod);
      if (!Array.isArray(merged) || merged.length === 0) {
        navigation.setParams({ wod: originalWod.current });
        hideLoader();
        return;
      }
      navigation.setParams({ wod: { ...optimizedWodObj, exercises: merged } });
      hideLoader();
    } catch (error) {
      log.error('Unexpected error', error);
      navigation.setParams({ wod: originalWod.current });
      hideLoader();
    }
  };

  const openDemo = (url: string, name?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    analytics.track('Exercise Demo Viewed', {
      exercise_name: name || 'Unknown',
      video_url: url,
      wod_id: wodId,
      wod_type: wodType,
      wod_context: 'result_screen',
    });
    setCurrentVideo(url);
    setCurrentExerciseName(name || null);
    setModalVisible(true);
  };

  const closeDemo = () => {
    if (currentExerciseName) {
      analytics.track('Exercise Demo Closed', {
        exercise_name: currentExerciseName,
        wod_id: wodId,
        wod_context: 'result_screen',
      });
    }
    setModalVisible(false);
    setCurrentVideo(null);
    setCurrentExerciseName(null);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <View style={styles.screenContainer}>
          <SafeAreaView style={styles.safeArea} edges={['top']}>
            {/* Drag Handle Indicator */}
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>

            {/* Header */}
            <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>{t('wodResult.title')}</Text>
                <Text style={styles.headerSubtitle}>{t('wodResult.subtitle')}</Text>
              </View>
            </Animated.View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {/* WOD Header Card - Editable */}
              <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.wodHeaderSection}>
                <EditableWodHeader
                  wodType={wodType as WodType}
                  timeCap={localTimeCap}
                  rounds={localRounds}
                  exerciseCount={wod.length}
                  onTimeCapChange={handleTimeCapChange}
                  onRoundsChange={handleRoundsChange}
                  testID="wod-header"
                />
              </Animated.View>

              {/* Edit hint */}
              <Animated.View entering={FadeInDown.duration(400).delay(150)} style={styles.editHint}>
                <MaterialCommunityIcons name="gesture-tap" size={18} color={Colors.primary.main} />
                <Text style={styles.editHintText}>{t('editWod.tapToEditHint')}</Text>
              </Animated.View>

              {/* Exercises Section */}
              <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.exercisesSection}>
                <View style={styles.sectionHeader}>
                  <MaterialCommunityIcons name="format-list-bulleted" size={20} color={Colors.primary.main} />
                  <Text style={styles.sectionTitle}>{t('wodResult.exercises')}</Text>
                </View>

                {Array.isArray(wod) && wod.map((ex, idx) => {
                  const family = getFamily(ex);
                  const familyConfig = EXERCISE_FAMILIES[family] || DEFAULT_FAMILY;
                  return (
                    <Animated.View
                      key={ex.name + idx}
                      entering={FadeInDown.duration(300).delay(250 + idx * 50)}
                      style={styles.exerciseCard}
                    >
                      {/* Left accent bar */}
                      <View style={[styles.exerciseAccent, { backgroundColor: familyConfig.backgroundColor }]} />

                      <View style={styles.exerciseContent}>
                        <View style={styles.exerciseHeader}>
                          <View style={[styles.exerciseIcon, { backgroundColor: familyConfig.backgroundColor + '20' }]}>
                            <MaterialCommunityIcons
                              name={familyConfig.icon as any}
                              size={16}
                              color={familyConfig.color}
                            />
                          </View>
                          <Text style={styles.exerciseName}>{ex.name}</Text>
                          {ex.demoUrl && (
                            <Pressable
                              onPress={() => openDemo(ex.demoUrl, ex.name)}
                              style={styles.demoButton}
                              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                              <MaterialCommunityIcons name="play-circle-outline" size={22} color={Colors.primary.main} />
                            </Pressable>
                          )}
                        </View>

                        <View style={styles.exerciseDetails}>
                          {ex.reps && (
                            <EditableValue
                              type="reps"
                              value={ex.reps}
                              label={t('wodResult.reps')}
                              onPress={() => handleEditExercise(idx, 'reps', ex.reps, ex)}
                              testID={`exercise-${idx}-reps`}
                            />
                          )}
                          {ex.weight && (
                            <EditableValue
                              type="weight"
                              value={ex.weight}
                              unit={ex.unit || 'kg'}
                              onPress={() => handleEditExercise(idx, 'weight', ex.weight, ex)}
                              testID={`exercise-${idx}-weight`}
                            />
                          )}
                          {ex.value && (
                            <EditableValue
                              type={ex.metric === 'cal' ? 'calories' : 'distance'}
                              value={ex.value}
                              unit={ex.metric || ''}
                              onPress={() => handleEditExercise(idx, 'value', ex.value, ex)}
                              testID={`exercise-${idx}-value`}
                            />
                          )}
                        </View>
                      </View>
                    </Animated.View>
                  );
                })}
              </Animated.View>

              {/* Action Buttons */}
              <Animated.View entering={FadeInDown.duration(400).delay(400)} style={styles.actionsSection}>
                <Button
                  title={t('wodResult.timeOn')}
                  onPress={handleStart}
                  variant="primary"
                  size="medium"
                  fullWidth
                  testID="start-workout-button"
                />

                {warmupData && warmupData.length > 0 && (
                  <View style={styles.warmupCardWrapper}>
                    <WarmupCard
                      duration={totalDuration}
                      onPress={handleWarmupOpen}
                      isOpen={isOpen}
                    />
                  </View>
                )}

                <Button
                  title={loading ? t('wodResult.generating') : t('wodResult.crankAnother')}
                  onPress={handleNewWod}
                  variant="secondary"
                  size="medium"
                  disabled={loading}
                  loading={loading}
                  fullWidth
                  testID="new-wod-button"
                />
              </Animated.View>

              <View style={{ height: Spacing.xxl }} />
            </ScrollView>

            {/* Video Modal */}
            <Modal visible={modalVisible} animationType="fade" transparent onRequestClose={closeDemo}>
              <View style={styles.modalOverlay}>
                <Pressable style={styles.modalBackdrop} onPress={closeDemo} />
                <View style={styles.modalContent}>
                  {currentExerciseName && (
                    <Text style={styles.modalTitle}>{currentExerciseName}</Text>
                  )}
                  <TouchableOpacity onPress={closeDemo} style={styles.modalCloseButton}>
                    <MaterialCommunityIcons name="close" size={24} color={Colors.text.secondary} />
                  </TouchableOpacity>
                  {currentVideo && (
                    <YoutubePlayer
                      height={220}
                      width={340}
                      videoId={extractYoutubeId(currentVideo) || ''}
                      play={true}
                      initialPlayerParams={{ controls: true }}
                    />
                  )}
                </View>
              </View>
            </Modal>

            {/* Edit Modal */}
            <NumericInputModal
              visible={editModalVisible}
              type={editingValueType}
              currentValue={editingCurrentValue}
              title={editingTitle}
              unit={editingUnit}
              onSave={handleSaveExerciseEdit}
              onCancel={handleCancelEdit}
              testID="edit-exercise-modal"
            />

            {/* Warmup Sheet */}
            {warmupData && warmupData.length > 0 && (
              <WarmupSheet
                ref={sheetRef}
                warmup={warmupData}
                onClose={closeSheet}
                onSheetChange={handleSheetChanges}
              />
            )}

            {/* Global Loader for this modal screen */}
            <GlobalLoader visible={loaderVisible} />
          </SafeAreaView>
        </View>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  safeArea: {
    flex: 1,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.text.muted,
  },
  header: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: 32,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  wodHeaderSection: {
    marginBottom: Spacing.md,
  },
  editHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  editHintText: {
    color: Colors.text.tertiary,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.body,
  },
  exercisesSection: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  exerciseCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  exerciseAccent: {
    width: 4,
  },
  exerciseContent: {
    flex: 1,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  exerciseIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.xs,
  },
  exerciseName: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  demoButton: {
    padding: Spacing.xs,
  },
  exerciseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    paddingLeft: 32,
  },
  actionsSection: {
    gap: Spacing.md,
  },
  warmupCardWrapper: {
    marginVertical: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalContent: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    ...Shadows.lg,
  },
  modalTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.h3,
    fontFamily: Typography.fonts.displaySemibold,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    padding: Spacing.xs,
    zIndex: 10,
  },
});

export default WodResultScreen;
