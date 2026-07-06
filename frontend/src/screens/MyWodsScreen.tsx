import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useI18n } from '../contexts/I18nContext';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  Animation,
} from '../styles/designSystem';
import { useCustomWorkouts } from '../store/store';
import { EmptyWodsList } from '../components/EmptyWodsList';
import { SavedWorkoutsList } from '../components/SavedWorkoutsList';
import { getCustomWorkouts } from '../services/CustomWorkoutService';
import { supabase } from '../services/supabase';
import { RootStackParamList } from '../navigation/AppNavigator';
import { createLogger } from '../services/logging';

const log = createLogger('MyWods');

type MyWodsNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const MyWodsScreen: React.FC = React.memo(() => {
  const { t } = useI18n();
  const navigation = useNavigation<MyWodsNavigationProp>();
  const {
    customWorkouts,
    customWorkoutsLoading,
    customWorkoutsError,
    setCustomWorkouts,
    setCustomWorkoutsLoading,
    setCustomWorkoutsError,
    clearDraft,
  } = useCustomWorkouts();

  // FAB animation
  const fabScale = useSharedValue(1);

  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const handleFabPressIn = () => {
    fabScale.value = withSpring(0.9, Animation.spring.stiff);
  };

  const handleFabPressOut = () => {
    fabScale.value = withSpring(1, Animation.spring.smooth);
  };

  const loadCustomWorkouts = useCallback(async () => {
    try {
      setCustomWorkoutsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setCustomWorkoutsError('User not authenticated');
        return;
      }

      const workouts = await getCustomWorkouts(user.id);
      setCustomWorkouts(workouts);
    } catch (error) {
      log.error('Error loading custom workouts', error);
      setCustomWorkoutsError('Failed to load workouts');
    } finally {
      setCustomWorkoutsLoading(false);
    }
  }, [setCustomWorkouts, setCustomWorkoutsLoading, setCustomWorkoutsError]);

  useFocusEffect(
    useCallback(() => {
      loadCustomWorkouts();
    }, [loadCustomWorkouts])
  );

  const handleCreateWorkout = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearDraft();
    navigation.navigate('CreateWorkout');
  }, [clearDraft, navigation]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
          <Text style={styles.title}>{t('myWods.title')}</Text>
          <Text style={styles.subtitle}>{t('myWods.subtitle')}</Text>
        </Animated.View>

        {customWorkoutsLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Colors.primary.main} />
            <Text style={styles.loadingText}>{t('myWods.loading')}</Text>
          </View>
        ) : customWorkoutsError ? (
          <View style={styles.centerContainer}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={48}
              color={Colors.semantic.error}
              style={{ marginBottom: Spacing.md }}
            />
            <Text style={styles.errorText}>{t('myWods.loadError')}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={loadCustomWorkouts}
              accessibilityRole="button"
              accessibilityLabel={t('common.retry')}
            >
              <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
            </Pressable>
          </View>
        ) : customWorkouts.length === 0 ? (
          <EmptyWodsList onCreatePress={handleCreateWorkout} />
        ) : (
          <>
            <SavedWorkoutsList
              workouts={customWorkouts}
              onRefresh={loadCustomWorkouts}
              testID="my-wods-list"
            />
            <AnimatedPressable
              style={[styles.fab, fabAnimatedStyle]}
              onPress={handleCreateWorkout}
              onPressIn={handleFabPressIn}
              onPressOut={handleFabPressOut}
              accessibilityRole="button"
              accessibilityLabel={t('myWods.createNew')}
              testID="create-workout-fab"
            >
              <MaterialCommunityIcons
                name="plus"
                size={28}
                color={Colors.text.inverse}
              />
            </AnimatedPressable>
          </>
        )}
      </SafeAreaView>
    </View>
  );
});

MyWodsScreen.displayName = 'MyWodsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 32,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.xs,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  loadingText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.md,
  },
  errorText: {
    color: Colors.semantic.error,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyMedium,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
  },
  retryButtonText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.glow.primary,
  },
});
