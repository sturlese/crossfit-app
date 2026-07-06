import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  Pressable,
  Keyboard,
  BackHandler,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { WodType, WodExercise } from '../types';
import { Timer } from '../components/Timer';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { supabase } from '../services/supabase';
import { saveWorkout } from '../services/database';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  Animation,
} from '../styles/designSystem';
import { useAnalytics } from '../hooks/useAnalytics';
import { useSounds } from '../hooks/useSounds';
import { useWorkoutSounds } from '../hooks/useWorkoutSounds';
import { getCustomWorkoutById, markWorkoutAsUsed, mapCustomWorkoutToWod } from '../services/CustomWorkoutService';
import { createLogger } from '../services/logging';

const log = createLogger('ActiveWorkout');

const WOD_TYPE_LABELS: Record<string, string> = {
  AMRAP: 'AMRAP',
  EMOM: 'EMOM',
  'For Time': 'For Time',
};

const WOD_TYPE_ICONS: Record<string, string> = {
  AMRAP: 'repeat-variant',
  EMOM: 'timer-outline',
  'For Time': 'fire',
};

// Exercise family config matching WodResultScreen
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

const getFamily = (ex: any) => {
  if (ex.tag) {
    if (ex.tag === 'weightlifting') return 'Weightlifting';
    if (ex.tag === 'gymnastics') return 'Gymnastics';
    if (ex.tag === 'monostructural') return 'Monostructural';
    return ex.tag.charAt(0).toUpperCase() + ex.tag.slice(1);
  }
  return 'Weightlifting';
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ActiveWorkoutScreen = React.memo(() => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { t } = useI18n();
  const analytics = useAnalytics();
  const params = route.params as any;
  const { customWorkoutId } = params;

  const [workoutData, setWorkoutData] = useState<{
    wodType: WodType;
    exercises: WodExercise[];
    timeCap?: number;
    rounds?: number;
    wodId: string;
    createdAt: string;
    warmup?: any;
    source: 'generated' | 'custom';
    customWorkoutId?: string;
    name?: string;
  } | null>(
    params.wodType ? {
      wodType: params.wodType,
      exercises: params.exercises,
      timeCap: params.timeCap,
      rounds: params.rounds,
      wodId: params.wodId,
      createdAt: params.createdAt,
      warmup: params.warmup,
      source: 'generated',
    } : null
  );
  const [loadingCustomWorkout, setLoadingCustomWorkout] = useState(!!customWorkoutId && !params.wodType);

  const { playSound } = useSounds();

  const wodType = workoutData?.wodType;
  const exercises = workoutData?.exercises || [];
  const timeCap = workoutData?.timeCap;
  const rounds = workoutData?.rounds;
  const wodId = workoutData?.wodId || '';
  const createdAt = workoutData?.createdAt || '';
  const warmup = workoutData?.warmup;

  const initialTime = useMemo(() =>
    wodType === 'AMRAP' && timeCap ? timeCap * 60 : 0,
    [wodType, timeCap]
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [currentMinute, setCurrentMinute] = useState(1);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [finishDisabled, setFinishDisabled] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showCountdown, setShowCountdown] = useState(!loadingCustomWorkout);
  const [countdown, setCountdown] = useState(5);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [workoutComment, setWorkoutComment] = useState('');

  // Animation values
  const timerPulse = useSharedValue(1);
  const timerGlow = useSharedValue(0.3);
  const countdownScale = useSharedValue(1);

  useEffect(() => {
    if (!customWorkoutId || workoutData) return;

    const loadCustomWorkout = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          Alert.alert('Error', t('common.error'));
          navigation.goBack();
          return;
        }

        const customWorkout = await getCustomWorkoutById(customWorkoutId, user.id);
        if (!customWorkout) {
          Alert.alert('Error', t('myWods.workoutNotFound'));
          navigation.goBack();
          return;
        }

        await markWorkoutAsUsed(customWorkoutId, user.id);

        const mappedWod = mapCustomWorkoutToWod(customWorkout);
        // Use the exercises directly from mappedWod - they're already WodExercise type
        const mappedExercises: WodExercise[] = mappedWod.exercises;

        setWorkoutData({
          wodType: customWorkout.wodType,
          exercises: mappedExercises,
          timeCap: customWorkout.timeCap || undefined,
          rounds: customWorkout.rounds || undefined,
          wodId: customWorkout.id,
          createdAt: new Date().toISOString(),
          source: 'custom',
          customWorkoutId: customWorkout.id,
          name: customWorkout.name || undefined,
        });

        if (customWorkout.wodType === 'AMRAP' && customWorkout.timeCap) {
          setCurrentTime(customWorkout.timeCap * 60);
        }

        setLoadingCustomWorkout(false);
        setShowCountdown(true);
      } catch (error) {
        log.error('Error loading custom workout', error);
        Alert.alert('Error', t('common.error'));
        navigation.goBack();
      }
    };

    loadCustomWorkout();
  }, [customWorkoutId, workoutData, navigation, t]);

  const modalOpenTime = useRef<number>(0);

  const { handleTimeUpdate: handleWorkoutSoundUpdate, resetSounds } = useWorkoutSounds({
    wodType,
    timeCap,
    isRunning,
    isPaused,
  });

  // Timer pulse animation
  useEffect(() => {
    if (isRunning && !isPaused) {
      timerPulse.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      timerGlow.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      timerPulse.value = withTiming(1, { duration: 200 });
      timerGlow.value = withTiming(0.3, { duration: 200 });
    }
  }, [isRunning, isPaused]);

  const timerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: timerPulse.value }],
  }));

  const timerGlowStyle = useAnimatedStyle(() => ({
    opacity: timerGlow.value,
  }));

  useEffect(() => {
    if (showCountdown) {
      setIsRunning(false);
      setIsPaused(false);
      setFinished(false);
      setCountdown(5);

      playSound('countdown');

      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            playSound('countdownFinal');
            setShowCountdown(false);
            setIsRunning(true);
            setIsPaused(false);
            setFinished(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return 0;
          }
          playSound('countdown');
          countdownScale.value = withSequence(
            withSpring(1.2, Animation.spring.stiff),
            withSpring(1, Animation.spring.smooth)
          );
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [showCountdown, playSound]);

  const countdownAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countdownScale.value }],
  }));

  const handleStart = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
    setFinished(false);
    if (wodType === 'AMRAP' && timeCap) {
      setCurrentTime(timeCap * 60);
    } else {
      setCurrentTime(0);
    }

    analytics.track('Workout Started', {
      wod_id: wodId,
      wod_type: wodType,
      exercise_count: exercises.length,
      estimated_duration: timeCap || rounds,
      created_at: createdAt,
    });
  }, [wodType, timeCap, analytics, wodId, exercises.length, createdAt, rounds]);

  const handlePause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const wasPaused = isPaused;
    setIsPaused((prev) => !prev);

    analytics.track(wasPaused ? 'Workout Resumed' : 'Workout Paused', {
      wod_id: wodId,
      elapsed_time: wodType === 'AMRAP' ?
        ((timeCap || 0) * 60 - currentTime) :
        currentTime,
    });
  }, [isPaused, analytics, wodId, wodType, timeCap, currentTime]);

  const handleFinish = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsRunning(false);
    modalOpenTime.current = Date.now();
    setShowFinishModal(true);
    setFinished(true);
  }, []);

  const handleSaveWorkout = useCallback(async (comment?: string) => {
    try {
      setLoading(true);
      setFinishDisabled(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'No authenticated user');
        setFinishDisabled(false);
        return;
      }
      setIsRunning(false);
      setIsPaused(false);
      setFinished(true);
      const completedWod = {
        id: wodId,
        wodType: wodType!,
        exercises: exercises,
        timeCap: timeCap,
        rounds: rounds,
        warmup: warmup || null,
        createdAt: createdAt,
        completedAt: new Date().toISOString(),
        completedTime: (wodType === 'AMRAP' || wodType === 'EMOM') ? (timeCap ? timeCap * 60 : 0) : currentTime,
        source: workoutData?.source || 'generated',
        customWorkoutId: workoutData?.customWorkoutId,
      };

      const success = await saveWorkout(user.id, completedWod, comment?.trim() || undefined);
      if (!success) {
        Alert.alert('Error', 'Could not save workout');
        setFinishDisabled(false);
        return;
      }

      const finalTime = (wodType === 'AMRAP' || wodType === 'EMOM') ?
        (timeCap ? timeCap * 60 : 0) :
        currentTime;

      analytics.track('Workout Completed', {
        wod_id: wodId,
        wod_type: wodType,
        completion_time: finalTime,
        rounds_completed: rounds || 1,
        exercise_count: exercises.length,
        has_comment: !!comment?.trim(),
        created_at: createdAt,
      });

      setShowFinishModal(false);
      navigation.navigate('Main', { screen: 'History' });
    } catch (error) {
      log.error('Error saving completed WOD', error);
      Alert.alert('Error', 'Could not save workout');
      setFinishDisabled(false);
    } finally {
      setLoading(false);
    }
  }, [wodId, wodType, exercises, timeCap, rounds, createdAt, currentTime, navigation, analytics, workoutData]);

  const trackAbandonmentWithContext = useCallback((reason: string, additionalContext?: any) => {
    const elapsedTime = wodType === 'AMRAP' ?
      ((timeCap || 0) * 60 - currentTime) :
      currentTime;

    const completionPercentage = wodType === 'AMRAP' ?
      (elapsedTime / ((timeCap || 1) * 60)) * 100 :
      Math.min((elapsedTime / ((timeCap || rounds || 1) * 60)) * 100, 100);

    analytics.track('Workout Abandoned', {
      wod_id: wodId,
      wod_type: wodType,
      elapsed_time: elapsedTime,
      completion_percentage: Math.round(completionPercentage),
      exercise_count: exercises.length,
      was_running: isRunning,
      was_paused: isPaused,
      abandonment_reason: reason,
      ...additionalContext,
    });
  }, [analytics, wodId, wodType, timeCap, currentTime, rounds, exercises.length, isRunning, isPaused]);

  const handleDiscardWorkout = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    trackAbandonmentWithContext('user_discard_button');
    setShowFinishModal(false);
    navigation.navigate('Main', { screen: 'Generator' });
  }, [navigation, trackAbandonmentWithContext]);

  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
    setCurrentMinute(Math.floor(time / 60) + 1);
    handleWorkoutSoundUpdate(time);

    if ((wodType === 'AMRAP' && time === 0) || (wodType === 'EMOM' && timeCap && time >= timeCap * 60)) {
      handleFinish();
    }
  }, [wodType, timeCap, handleFinish, handleWorkoutSoundUpdate]);

  useEffect(() => {
    const handleHardwareBackPress = () => {
      if (isRunning || isPaused) {
        Alert.alert(
          t('activeWorkout.confirmExit'),
          t('activeWorkout.confirmExitMessage'),
          [
            { text: t('common.cancel'), style: 'cancel' },
            {
              text: t('common.confirm'),
              style: 'destructive',
              onPress: () => {
                trackAbandonmentWithContext('hardware_back_button');
                navigation.navigate('Main', { screen: 'Generator' });
              }
            }
          ]
        );
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleHardwareBackPress);

    const unsubscribeBeforeRemove = navigation.addListener('beforeRemove', (e) => {
      const event = e as typeof e & { preventDefault: () => void };
      if (isRunning || isPaused) {
        event.preventDefault();
        trackAbandonmentWithContext('navigation_event', {
          navigation_action: e.data?.action?.type || 'unknown',
        });
        navigation.dispatch(e.data.action);
      }
    });

    return () => {
      backHandler.remove();
      unsubscribeBeforeRemove();
    };
  }, [isRunning, isPaused, navigation, trackAbandonmentWithContext, t]);

  // Check if time is in warning zone (last 30 seconds for AMRAP)
  const isWarningTime = wodType === 'AMRAP' && currentTime <= 30 && currentTime > 0;

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Countdown Screen */}
        {showCountdown ? (
          <View style={styles.countdownScreen}>
            <Text style={styles.countdownLabel}>{t('activeWorkout.workoutWillStartIn')}</Text>
            <Animated.Text style={[styles.countdownNumber, countdownAnimatedStyle]}>
              {countdown}
            </Animated.Text>
            <View style={styles.wodTypeBadge}>
              <MaterialCommunityIcons
                name={WOD_TYPE_ICONS[wodType || 'AMRAP'] as any}
                size={20}
                color={Colors.primary.main}
              />
              <Text style={styles.wodTypeBadgeText}>{WOD_TYPE_LABELS[wodType || 'AMRAP']}</Text>
            </View>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* WOD Type Badge */}
            <Animated.View entering={FadeIn.duration(300)} style={styles.headerBadgeContainer}>
              <View style={styles.wodTypeBadge}>
                <MaterialCommunityIcons
                  name={WOD_TYPE_ICONS[wodType || 'AMRAP'] as any}
                  size={18}
                  color={Colors.primary.main}
                />
                <Text style={styles.wodTypeBadgeText}>{WOD_TYPE_LABELS[wodType || 'AMRAP']}</Text>
              </View>
            </Animated.View>

            {/* Timer Hero Section */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(100)}
              style={styles.timerSection}
            >
              <View style={styles.timerContainer}>
                {/* Glow effect */}
                <Animated.View style={[styles.timerGlow, timerGlowStyle]} />

                <Animated.View style={[styles.timerContent, timerAnimatedStyle]}>
                  <MaterialCommunityIcons
                    name="timer-outline"
                    size={28}
                    color={isWarningTime ? Colors.semantic.warning : Colors.primary.main}
                    style={styles.timerIcon}
                  />
                  <Text style={[
                    styles.timerText,
                    isWarningTime && styles.timerTextWarning
                  ]}>
                    {formatTime(currentTime)}
                  </Text>
                  <Text style={styles.timerSubtext}>
                    {wodType === 'EMOM' && timeCap
                      ? `${isRunning ? Math.floor(currentTime / 60) + 1 : 0} ${t('activeWorkout.ofMinutes')} ${timeCap} ${t('activeWorkout.minutes')}`
                      : wodType === 'For Time'
                        ? t('activeWorkout.elapsedTime')
                        : t('activeWorkout.timeRemaining')}
                  </Text>
                </Animated.View>
              </View>
            </Animated.View>

            {/* Hidden Timer Logic */}
            <Timer
              type={wodType}
              timeCap={timeCap}
              onTimeUpdate={handleTimeUpdate}
              isRunning={isRunning && !isPaused && !finished}
              isPaused={isPaused}
            />

            {/* Exercise List */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(200)}
              style={styles.exercisesSection}
            >
              <Text style={styles.sectionTitle}>{workoutData?.name || 'WOD'}</Text>
              {exercises.map((exercise, idx) => {
                const family = getFamily(exercise);
                const familyConfig = EXERCISE_FAMILIES[family as keyof typeof EXERCISE_FAMILIES] || DEFAULT_FAMILY;
                return (
                  <Animated.View
                    key={`${exercise.name}-${idx}`}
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
                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                      </View>

                      <View style={styles.exerciseDetails}>
                        {exercise.metric && exercise.value ? (
                          <Text style={styles.detailText}>
                            {exercise.value} {exercise.metric}
                          </Text>
                        ) : exercise.reps ? (
                          <Text style={styles.detailText}>
                            {exercise.reps} reps
                          </Text>
                        ) : null}
                        {exercise.weight && (
                          <Text style={styles.detailText}>
                            {exercise.weight} {exercise.unit || 'kg'}
                          </Text>
                        )}
                      </View>
                    </View>
                  </Animated.View>
                );
              })}
            </Animated.View>

            {/* Control Buttons */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(400)}
              style={styles.controlsSection}
            >
              <AnimatedPressable
                style={[styles.pauseButton, isPaused && styles.pauseButtonActive]}
                onPress={handlePause}
                disabled={finished}
              >
                <MaterialCommunityIcons
                  name={isPaused ? 'play' : 'pause'}
                  size={22}
                  color={isPaused ? Colors.text.inverse : Colors.text.secondary}
                />
                <Text style={[styles.pauseButtonText, isPaused && styles.pauseButtonTextActive]}>
                  {isPaused ? t('activeWorkout.resume') : t('activeWorkout.pause')}
                </Text>
              </AnimatedPressable>

              <AnimatedPressable
                style={styles.finishButton}
                onPress={handleFinish}
                disabled={finishDisabled}
              >
                <MaterialCommunityIcons name="stop" size={22} color={Colors.text.primary} />
                <Text style={styles.finishButtonText}>{t('activeWorkout.finish')}</Text>
              </AnimatedPressable>
            </Animated.View>
          </ScrollView>
        )}

        {/* Finish Modal */}
        <Modal
          visible={showFinishModal}
          transparent
          animationType="fade"
          onRequestClose={() => {
            trackAbandonmentWithContext('modal_dismissed', {
              modal_open_duration: Date.now() - (modalOpenTime.current || Date.now()),
            });
            setShowFinishModal(false);
          }}
        >
          <Pressable style={styles.modalOverlay} onPress={() => Keyboard.dismiss()}>
            <Pressable style={styles.modalContent}>
              <MaterialCommunityIcons
                name="check-circle"
                size={48}
                color={Colors.primary.main}
                style={styles.modalIcon}
              />
              <Text style={styles.modalTitle}>{t('activeWorkout.finishWorkout')}</Text>
              <Text style={styles.modalText}>{t('activeWorkout.saveWorkoutQuestion')}</Text>

              <TextInput
                style={styles.commentInput}
                placeholder={t('activeWorkout.commentPlaceholder')}
                placeholderTextColor={Colors.text.tertiary}
                value={workoutComment}
                onChangeText={setWorkoutComment}
                multiline
                numberOfLines={2}
                maxLength={75}
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
                blurOnSubmit={true}
              />

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonDiscard]}
                  onPress={handleDiscardWorkout}
                >
                  <Text style={styles.modalButtonTextDiscard}>{t('activeWorkout.discard')}</Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonSave]}
                  onPress={() => handleSaveWorkout(workoutComment)}
                  disabled={loading}
                >
                  <Text style={styles.modalButtonTextSave}>
                    {loading ? t('activeWorkout.saving') : t('activeWorkout.save')}
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </View>
  );
});

ActiveWorkoutScreen.displayName = 'ActiveWorkoutScreen';

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  countdownScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownLabel: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.h2,
    fontFamily: Typography.fonts.bodyMedium,
    marginBottom: Spacing.lg,
  },
  countdownNumber: {
    color: Colors.text.primary,
    fontSize: 120,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
  },
  headerBadgeContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  wodTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary.main + '15',
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary.main,
    gap: Spacing.xs,
  },
  wodTypeBadgeText: {
    color: Colors.primary.main,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0.5,
  },
  timerSection: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  timerContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerGlow: {
    position: 'absolute',
    width: 280,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.primary.main,
    ...Shadows.glow.primary,
  },
  timerContent: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.state.border,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xxl + Spacing.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  timerIcon: {
    marginBottom: Spacing.sm,
  },
  timerText: {
    color: Colors.text.primary,
    fontSize: 72,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
    letterSpacing: 4,
  },
  timerTextWarning: {
    color: Colors.semantic.warning,
  },
  timerSubtext: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.sm,
  },
  exercisesSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.h3,
    fontFamily: Typography.fonts.displaySemibold,
    fontWeight: Typography.weights.semibold,
    textAlign: 'center',
    marginBottom: Spacing.lg,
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
  exerciseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingLeft: 32,
  },
  detailText: {
    color: Colors.metric.default,
    fontSize: Typography.sizes.md - 1,
    marginRight: Spacing.sm,
  },
  controlsSection: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: Colors.background.surface,
    borderWidth: 1,
    borderColor: Colors.state.border,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  pauseButtonActive: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  pauseButtonText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  pauseButtonTextActive: {
    color: Colors.text.inverse,  // Dark text on yellow background
  },
  finishButton: {
    flex: 1,
    backgroundColor: Colors.semantic.error,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  finishButtonText: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    ...Shadows.lg,
  },
  modalIcon: {
    marginBottom: Spacing.md,
  },
  modalTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.h2,
    fontFamily: Typography.fonts.displaySemibold,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  modalText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  commentInput: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
    padding: Spacing.md,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    textAlignVertical: 'top',
    height: 80,
    width: '100%',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonDiscard: {
    backgroundColor: Colors.background.surface,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  modalButtonSave: {
    backgroundColor: Colors.primary.main,
  },
  modalButtonTextDiscard: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  modalButtonTextSave: {
    color: Colors.text.inverse,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
});
