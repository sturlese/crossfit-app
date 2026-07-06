import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Spacing } from './design-system';
import { CustomWorkout } from '../types/customWorkout';
import { SavedWorkoutCard } from './SavedWorkoutCard';
import { WorkoutActionsMenu } from './WorkoutActionsMenu';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import { useI18n } from '../contexts/I18nContext';
import { useCustomWorkouts } from '../store/store';
import { useAuth } from '../hooks/auth/useAuth';
import {
  deleteCustomWorkout,
  duplicateCustomWorkout,
  getCustomWorkoutById,
} from '../services/CustomWorkoutService';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAnalytics } from '../hooks/useAnalytics';
import { CUSTOM_WORKOUT_EVENTS } from '../services/analytics/AnalyticsEvents';
import { createLogger } from '../services/logging';

const log = createLogger('SavedWorkouts');

interface SavedWorkoutsListProps {
  workouts: CustomWorkout[];
  onRefresh: () => Promise<void>;
  testID?: string;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const SavedWorkoutsList: React.FC<SavedWorkoutsListProps> = React.memo(({
  workouts,
  onRefresh,
  testID = 'saved-workouts-list',
}) => {
  const { t } = useI18n();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const userId = user?.id;
  const {
    removeCustomWorkout,
    addCustomWorkout,
    loadWorkoutIntoDraft,
    setEditingWorkoutId,
  } = useCustomWorkouts();
  const analytics = useAnalytics();

  const [selectedWorkout, setSelectedWorkout] = useState<CustomWorkout | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }, [onRefresh]);

  const handleCardPress = useCallback((workout: CustomWorkout) => {
    // Open menu instead of starting directly
    setSelectedWorkout(workout);
    setMenuVisible(true);
  }, []);

  const handleMenuPress = useCallback((workout: CustomWorkout) => {
    setSelectedWorkout(workout);
    setMenuVisible(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuVisible(false);
    setSelectedWorkout(null);
  }, []);

  const handleStart = useCallback(() => {
    if (selectedWorkout) {
      analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_STARTED, {
        workout_id: selectedWorkout.id,
        workout_name: selectedWorkout.name,
        wod_type: selectedWorkout.wodType,
        exercise_count: selectedWorkout.exerciseCount,
      });
      handleCloseMenu();
      navigation.navigate('ActiveWorkout', {
        customWorkoutId: selectedWorkout.id,
      });
    }
  }, [selectedWorkout, navigation, handleCloseMenu, analytics]);

  const handleEdit = useCallback(async () => {
    if (!selectedWorkout || !userId) return;

    handleCloseMenu();

    // Load full workout with exercises
    const fullWorkout = await getCustomWorkoutById(selectedWorkout.id, userId);
    if (fullWorkout) {
      loadWorkoutIntoDraft(fullWorkout);
      setEditingWorkoutId(fullWorkout.id);
      navigation.navigate('CreateWorkout');
    }
  }, [selectedWorkout, userId, loadWorkoutIntoDraft, setEditingWorkoutId, navigation, handleCloseMenu]);

  const handleDuplicate = useCallback(async () => {
    if (!selectedWorkout || !userId) return;

    handleCloseMenu();

    try {
      const duplicated = await duplicateCustomWorkout(selectedWorkout.id, userId);
      if (duplicated) {
        analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_DUPLICATED, {
          original_workout_id: selectedWorkout.id,
          new_workout_id: duplicated.id,
          wod_type: duplicated.wodType,
        });
        addCustomWorkout(duplicated);
      } else {
        Alert.alert(t('common.error'), t('myWods.duplicateError'));
      }
    } catch (error) {
      log.error('Error duplicating workout', error);
      Alert.alert(t('common.error'), t('myWods.duplicateError'));
    }
  }, [selectedWorkout, userId, addCustomWorkout, t, handleCloseMenu, analytics]);

  const handleDeletePress = useCallback(() => {
    setMenuVisible(false);
    setDeleteModalVisible(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedWorkout || !userId) return;

    setIsDeleting(true);
    try {
      const success = await deleteCustomWorkout(selectedWorkout.id, userId);
      if (success) {
        analytics.track(CUSTOM_WORKOUT_EVENTS.CUSTOM_WORKOUT_DELETED, {
          workout_id: selectedWorkout.id,
          workout_name: selectedWorkout.name,
          wod_type: selectedWorkout.wodType,
        });
        removeCustomWorkout(selectedWorkout.id);
        setDeleteModalVisible(false);
        setSelectedWorkout(null);
      } else {
        Alert.alert(t('common.error'), t('myWods.deleteError'));
      }
    } catch (error) {
      log.error('Error deleting workout', error);
      Alert.alert(t('common.error'), t('myWods.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  }, [selectedWorkout, userId, removeCustomWorkout, t, analytics]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalVisible(false);
    setSelectedWorkout(null);
  }, []);

  const renderItem = useCallback(({ item }: { item: CustomWorkout }) => (
    <SavedWorkoutCard
      workout={item}
      onPress={() => handleCardPress(item)}
      onMenuPress={() => handleMenuPress(item)}
      testID={`${testID}-item-${item.id}`}
    />
  ), [handleCardPress, handleMenuPress, testID]);

  const keyExtractor = useCallback((item: CustomWorkout) => item.id, []);

  return (
    <View style={styles.container} testID={testID}>
      <FlatList
        data={workouts}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary.main}
            colors={[Colors.primary.main]}
          />
        }
      />

      {selectedWorkout && (
        <>
          <WorkoutActionsMenu
            visible={menuVisible}
            onClose={handleCloseMenu}
            onStart={handleStart}
            onEdit={handleEdit}
            onDuplicate={handleDuplicate}
            onDelete={handleDeletePress}
            workoutName={selectedWorkout.name}
          />

          <DeleteConfirmationModal
            visible={deleteModalVisible}
            onConfirm={handleDeleteConfirm}
            onCancel={handleDeleteCancel}
            workoutName={selectedWorkout.name}
            isDeleting={isDeleting}
          />
        </>
      )}
    </View>
  );
});

SavedWorkoutsList.displayName = 'SavedWorkoutsList';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: Spacing.md,
  },
});
