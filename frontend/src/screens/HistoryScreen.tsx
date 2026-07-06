import React, { useState, useEffect, memo, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SavedWod } from '../types';
import { HistoryViewMode } from '../types/calendar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { supabase } from '../services/supabase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { getWorkoutHistory } from '../services/database';
import { useI18n } from '../contexts/I18nContext';
import { useExercises } from '../store/store';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
} from '../styles/designSystem';
import { WorkoutCalendar, ViewToggle } from '../components/history';
import { useAnalytics } from '../hooks/useAnalytics';
import { HISTORY_EVENTS } from '../services/analytics/AnalyticsEvents';
import { createLogger } from '../services/logging';

const log = createLogger('History');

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

export const HistoryScreen: React.FC = React.memo(() => {
  const navigation = useNavigation();
  const { t } = useI18n();
  const { exerciseCatalog } = useExercises();
  const analytics = useAnalytics();
  const [workouts, setWorkouts] = useState<SavedWod[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<HistoryViewMode>('calendar');

  // Create a lookup map from exercise name to tag
  const exerciseTagLookup = useMemo(() => {
    const lookup: Record<string, string> = {};
    exerciseCatalog.forEach((exercise) => {
      lookup[exercise.name.toLowerCase()] = exercise.tag;
    });
    return lookup;
  }, [exerciseCatalog]);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return;
      }

      // Load all workouts (no limit) for calendar view
      const loadedWorkouts = await getWorkoutHistory(user.id);
      setWorkouts(loadedWorkouts);

      analytics.track(HISTORY_EVENTS.HISTORY_VIEWED, {
        total_workouts: loadedWorkouts.length,
        view_mode: viewMode,
      });
    } catch (e) {
      log.error('Error loading workouts', e);
      Alert.alert('Error', 'Failed to load workout history');
    } finally {
      setLoading(false);
    }
  }, [analytics, viewMode]);

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [loadWorkouts])
  );

  const formatDate = useCallback((dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const ITEM_HEIGHT = 160;

  const keyExtractor = useCallback((item: any) => item.id, []);

  const getItemLayout = useCallback((data: any, index: number) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  }), []);

  const renderWorkoutItem = useCallback(({ item, index }: { item: any; index: number }) => (
    <WorkoutItem item={item} t={t} formatDate={formatDate} formatTime={formatTime} index={index} exerciseTagLookup={exerciseTagLookup} />
  ), [t, formatDate, formatTime, exerciseTagLookup]);

  // Handle day press in calendar
  const handleDayPress = useCallback((date: Date, dayWorkouts: SavedWod[]) => {
    analytics.track(HISTORY_EVENTS.CALENDAR_DAY_SELECTED, {
      date: date.toISOString().split('T')[0],
      workouts_on_day: dayWorkouts.length,
      has_workouts: dayWorkouts.length > 0,
    });
  }, [analytics]);

  // Handle view mode change
  const handleViewModeChange = useCallback((mode: HistoryViewMode) => {
    analytics.track(HISTORY_EVENTS.HISTORY_VIEW_MODE_CHANGED, {
      old_mode: viewMode,
      new_mode: mode,
    });
    setViewMode(mode);
  }, [analytics, viewMode]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <View style={styles.container}>
          <SafeAreaView style={styles.safeArea} edges={['top']}>
            {/* Header with title and view toggle */}
            <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
              <View style={styles.headerTop}>
                <View>
                  <Text style={styles.title}>{t('history.title')}</Text>
                  <Text style={styles.subtitle}>{t('history.subtitle')}</Text>
                </View>
                <ViewToggle
                  view={viewMode}
                  onViewChange={handleViewModeChange}
                  testID="history-view-toggle"
                />
              </View>
            </Animated.View>

            {/* Content area */}
            {loading ? (
              <View style={styles.emptyContainer}>
                <ActivityIndicator size="large" color={Colors.primary.main} />
                <Text style={styles.emptyText}>{t('history.loading')}</Text>
              </View>
            ) : workouts.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons
                  name="history"
                  size={64}
                  color={Colors.text.tertiary}
                  style={{ marginBottom: Spacing.md }}
                />
                <Text style={styles.emptyTitle}>{t('history.noWorkouts')}</Text>
                <Text style={styles.emptySubtitle}>Complete a workout to see it here</Text>
              </View>
            ) : viewMode === 'calendar' ? (
              // Calendar view
              <WorkoutCalendar
                workouts={workouts}
                onDayPress={handleDayPress}
                testID="history-calendar"
              />
            ) : (
              // List view
              <FlatList
                data={workouts}
                renderItem={renderWorkoutItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                contentContainerStyle={styles.listContainer}
                refreshing={loading}
                onRefresh={loadWorkouts}
                initialNumToRender={6}
                maxToRenderPerBatch={4}
                windowSize={5}
                removeClippedSubviews={true}
                updateCellsBatchingPeriod={50}
                showsVerticalScrollIndicator={false}
              />
            )}
          </SafeAreaView>
        </View>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
});

// Memoized WorkoutItem
const WorkoutItem = memo(({ item, t, formatDate, formatTime, index, exerciseTagLookup }: {
  item: any;
  t: (key: string) => string;
  formatDate: (date: string) => string;
  formatTime: (seconds: number) => string;
  index: number;
  exerciseTagLookup: Record<string, string>;
}) => {
  const formattedDate = useMemo(() =>
    formatDate(item.completedAt || item.createdAt),
    [item.completedAt, item.createdAt, formatDate]
  );

  const formattedTime = useMemo(() => {
    if (item.completedTime) {
      return formatTime(item.completedTime);
    } else if (item.rounds) {
      return `${item.rounds} ${t('history.rounds')}`;
    }
    return '';
  }, [item.completedTime, item.rounds, formatTime, t]);

  return (
    <Animated.View entering={FadeInDown.duration(300).delay(index * 50)}>
      <Pressable style={styles.workoutCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.workoutDate}>{formattedDate}</Text>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>{item.wodType}</Text>
            </View>
          </View>
          <Text style={styles.workoutTime}>{formattedTime}</Text>
        </View>

        <View style={styles.exercisesList}>
          {item.exercises.map((exercise: any, idx: number) => (
            <ExerciseItem
              key={exercise.name + idx}
              exercise={exercise}
              t={t}
              exerciseTagLookup={exerciseTagLookup}
            />
          ))}
          {item.wodType === 'For Time' && item.rounds && (
            <Text style={styles.roundsText}>
              {item.rounds} {t('history.rounds')}
            </Text>
          )}
        </View>

        {item.comment && (
          <View style={styles.commentContainer}>
            <MaterialCommunityIcons
              name="message-text-outline"
              size={14}
              color={Colors.text.tertiary}
              style={{ marginRight: Spacing.xs }}
            />
            <Text style={styles.commentText}>{item.comment}</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
});

// Memoized ExerciseItem
const ExerciseItem = React.memo<{
  exercise: any;
  t: (key: string) => string;
  exerciseTagLookup: Record<string, string>;
}>(({ exercise, t, exerciseTagLookup }) => {
  // Use stored tag if available (new workouts), fallback to lookup (old workouts)
  const tag = exercise.tag || exerciseTagLookup[exercise.name.toLowerCase()];
  const nameColor = getExerciseNameColor(tag);

  return (
    <View style={styles.exerciseItem}>
      <Text style={[styles.exerciseName, { color: nameColor }]}>{exercise.name}</Text>
    <View style={styles.exerciseDetails}>
      {exercise.metric && (
        <View style={styles.detailPill}>
          <Text style={styles.detailText}>
            {String(exercise.value)}{exercise.metric ? ` ${exercise.metric}` : ''}
          </Text>
        </View>
      )}
      {exercise.weight && (
        <View style={styles.detailPill}>
          <Text style={styles.detailText}>
            {exercise.weight}{exercise.unit ? ` ${exercise.unit}` : ''}
          </Text>
        </View>
      )}
      {exercise.reps && (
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

HistoryScreen.displayName = 'HistoryScreen';
WorkoutItem.displayName = 'WorkoutItem';
ExerciseItem.displayName = 'ExerciseItem';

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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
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
  listContainer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  workoutCard: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  workoutDate: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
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
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  workoutTime: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.mono,
    fontWeight: Typography.weights.bold,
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
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyMedium,
    marginTop: Spacing.xs,
  },
  commentContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.state.border,
  },
  commentText: {
    color: Colors.text.tertiary,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.body,
    fontStyle: 'italic',
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    color: Colors.text.tertiary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    textAlign: 'center',
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.md,
  },
});
