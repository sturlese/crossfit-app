import React, { useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { ExerciseCatalogEntry } from '../../repositories/interfaces/IExerciseRepository';
import { getCategoryInfo } from '../../services/ExerciseCatalogService';
import { useI18n } from '../../contexts/I18nContext';
import { ExerciseTag } from '../../types/customWorkout';

interface ExerciseListProps {
  exercises: ExerciseCatalogEntry[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onExercisePress: (exercise: ExerciseCatalogEntry) => void;
  selectedExerciseIds?: number[];
  isLoading?: boolean;
  testID?: string;
}

interface ExerciseItemProps {
  exercise: ExerciseCatalogEntry;
  onPress: () => void;
  isSelected: boolean;
}

const ExerciseItem: React.FC<ExerciseItemProps> = React.memo(({
  exercise,
  onPress,
  isSelected,
}) => {
  const categoryInfo = getCategoryInfo(exercise.tag as ExerciseTag);

  return (
    <TouchableOpacity
      style={[styles.exerciseItem, isSelected && styles.exerciseItemSelected]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${exercise.name}, ${categoryInfo.label}`}
      accessibilityHint={isSelected ? undefined : "Double tap to add to workout"}
    >
      {/* Square icon matching WodResultScreen style */}
      <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color }]}>
        <MaterialCommunityIcons
          name={categoryInfo.icon as any}
          size={20}
          color={Colors.text.primary}
        />
      </View>
      <View style={styles.exerciseContent}>
        <Text style={styles.exerciseName} numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text style={[styles.categoryLabel, { color: categoryInfo.color }]}>
          {categoryInfo.label}
        </Text>
      </View>
      {isSelected ? (
        <View style={styles.selectedBadge}>
          <MaterialCommunityIcons
            name="check"
            size={16}
            color={Colors.text.primary}
          />
        </View>
      ) : (
        <MaterialCommunityIcons
          name="plus-circle-outline"
          size={24}
          color={Colors.primary.main}
        />
      )}
    </TouchableOpacity>
  );
});

ExerciseItem.displayName = 'ExerciseItem';

export const ExerciseList: React.FC<ExerciseListProps> = React.memo(({
  exercises,
  searchTerm,
  onSearchChange,
  onExercisePress,
  selectedExerciseIds = [],
  isLoading = false,
  testID = 'exercise-list',
}) => {
  const { t } = useI18n();

  const renderExercise = useCallback(({ item }: { item: ExerciseCatalogEntry }) => {
    const isSelected = selectedExerciseIds.includes(item.exercise_id);
    return (
      <ExerciseItem
        exercise={item}
        onPress={() => onExercisePress(item)}
        isSelected={isSelected}
      />
    );
  }, [onExercisePress, selectedExerciseIds]);

  const keyExtractor = useCallback((item: ExerciseCatalogEntry) => {
    return item.exercise_id.toString();
  }, []);

  const ListEmptyComponent = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={Colors.primary.main} />
          <Text style={styles.emptyText}>{t('exerciseSelector.loading')}</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <MaterialCommunityIcons
          name="magnify-close"
          size={48}
          color={Colors.text.secondary}
        />
        <Text style={styles.emptyText}>{t('exerciseSelector.noResults')}</Text>
        <Text style={styles.emptySubtext}>{t('exerciseSelector.tryDifferentSearch')}</Text>
      </View>
    );
  }, [isLoading, t]);

  return (
    <View style={styles.container} testID={testID}>
      {/* Search bar */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.text.secondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder={t('exerciseSelector.searchPlaceholder')}
          placeholderTextColor={Colors.text.disabled}
          value={searchTerm}
          onChangeText={onSearchChange}
          testID={`${testID}-search`}
          accessibilityLabel={t('exerciseSelector.searchPlaceholder')}
        />
        {searchTerm.length > 0 && (
          <TouchableOpacity
            onPress={() => onSearchChange('')}
            style={styles.clearButton}
            testID={`${testID}-clear-search`}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={18}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Exercise count */}
      <View style={styles.countContainer}>
        <Text style={styles.countText}>
          {exercises.length} {t('exerciseSelector.exercisesFound')}
        </Text>
      </View>

      {/* Exercise list */}
      <FlatList
        data={exercises}
        renderItem={renderExercise}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={ListEmptyComponent}
        testID={`${testID}-flatlist`}
      />
    </View>
  );
});

ExerciseList.displayName = 'ExerciseList';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  searchIcon: {
    marginRight: Spacing.xs,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: Colors.text.primary,
    fontSize: Typography.sizes.md,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  countContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  countText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
    flexGrow: 1,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
    padding: Spacing.sm,
  },
  exerciseItemSelected: {
    backgroundColor: Colors.background.tertiary,
    borderWidth: 1,
    borderColor: Colors.primary.main,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseName: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginBottom: 2,
  },
  categoryLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.state.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xxl,
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    color: Colors.text.disabled,
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
});
