import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { CreateCustomWorkoutExerciseInput, ExerciseTag } from '../../types/customWorkout';
import { getCategoryInfo } from '../../services/ExerciseCatalogService';
import { useI18n } from '../../contexts/I18nContext';

interface WorkoutPreviewProps {
  exercises: CreateCustomWorkoutExerciseInput[];
  onRemoveExercise: (index: number) => void;
  onReorderExercise?: (fromIndex: number, toIndex: number) => void;
  onEditExercise?: (index: number) => void;
  expanded?: boolean;
  onToggleExpanded?: () => void;
  testID?: string;
}

interface ExercisePreviewItemProps {
  exercise: CreateCustomWorkoutExerciseInput;
  onRemove: () => void;
  onEdit?: () => void;
  drag: () => void;
  isActive: boolean;
}

const ExercisePreviewItem: React.FC<ExercisePreviewItemProps> = React.memo(({
  exercise,
  onRemove,
  onEdit,
  drag,
  isActive,
}) => {
  const categoryInfo = getCategoryInfo(exercise.exerciseTag);

  const formatExerciseDetails = () => {
    const parts: string[] = [];

    if (exercise.reps) {
      parts.push(`${exercise.reps} reps`);
    }

    if (exercise.weight) {
      parts.push(`${exercise.weight} ${exercise.unit || 'kg'}`);
    }

    if (exercise.value && exercise.metric) {
      parts.push(`${exercise.value} ${exercise.metric}`);
    }

    return parts.join(' @ ');
  };

  return (
    <ScaleDecorator>
      <TouchableOpacity
        onLongPress={drag}
        disabled={isActive}
        style={[styles.exerciseItem, isActive && styles.exerciseItemActive]}
      >
        {/* Drag handle */}
        <View style={styles.dragHandle}>
          <MaterialCommunityIcons
            name="drag"
            size={18}
            color={Colors.text.disabled}
          />
        </View>

        {/* Square category icon matching WodResultScreen style */}
        <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color }]}>
          <MaterialCommunityIcons
            name={categoryInfo.icon as any}
            size={18}
            color={Colors.text.primary}
          />
        </View>

        {/* Exercise info */}
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName} numberOfLines={1}>
            {exercise.exerciseName}
          </Text>
          <Text style={styles.exerciseDetails} numberOfLines={1}>
            {formatExerciseDetails()}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              style={styles.actionButton}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Edit exercise"
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={16}
                color={Colors.text.secondary}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={onRemove}
            style={styles.actionButton}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Remove exercise"
          >
            <MaterialCommunityIcons
              name="close"
              size={18}
              color={Colors.semantic.error}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </ScaleDecorator>
  );
});

ExercisePreviewItem.displayName = 'ExercisePreviewItem';

export const WorkoutPreview: React.FC<WorkoutPreviewProps> = React.memo(({
  exercises,
  onRemoveExercise,
  onReorderExercise,
  onEditExercise,
  expanded = true,
  onToggleExpanded,
  testID = 'workout-preview',
}) => {
  const { t } = useI18n();

  const handleDragEnd = useCallback(({ data, from, to }: { data: CreateCustomWorkoutExerciseInput[], from: number, to: number }) => {
    if (onReorderExercise && from !== to) {
      onReorderExercise(from, to);
    }
  }, [onReorderExercise]);

  const renderItem = useCallback(({ item, getIndex, drag, isActive }: RenderItemParams<CreateCustomWorkoutExerciseInput>) => {
    const index = getIndex() ?? 0;
    return (
      <ExercisePreviewItem
        exercise={item}
        onRemove={() => onRemoveExercise(index)}
        onEdit={onEditExercise ? () => onEditExercise(index) : undefined}
        drag={drag}
        isActive={isActive}
      />
    );
  }, [onRemoveExercise, onEditExercise]);

  const keyExtractor = useCallback((item: CreateCustomWorkoutExerciseInput, index: number) => {
    return `${item.exerciseName}-${index}`;
  }, []);

  if (exercises.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} testID={testID}>
      {/* Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={onToggleExpanded}
        disabled={!onToggleExpanded}
        testID={`${testID}-header`}
      >
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons
            name="clipboard-list-outline"
            size={18}
            color={Colors.primary.main}
          />
          <Text style={styles.headerTitle}>{t('exerciseSelector.yourWorkout')}</Text>
          <View style={styles.countBadge} testID={`${testID}-count`}>
            <Text style={styles.countText}>{exercises.length}</Text>
          </View>
        </View>
        {onToggleExpanded && (
          <MaterialCommunityIcons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={Colors.text.secondary}
          />
        )}
      </TouchableOpacity>

      {/* Exercise list */}
      {expanded && (
        <DraggableFlatList
          data={exercises}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          onDragEnd={handleDragEnd}
          containerStyle={styles.listContainer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
});

WorkoutPreview.displayName = 'WorkoutPreview';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: Colors.background.tertiary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  countBadge: {
    backgroundColor: Colors.primary.main,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginLeft: Spacing.xs,
  },
  countText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
  },
  listContainer: {
    maxHeight: 180,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  exerciseItemActive: {
    backgroundColor: Colors.background.secondary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  dragHandle: {
    paddingRight: Spacing.xs,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  exerciseInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  exerciseName: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  exerciseDetails: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionButton: {
    padding: 4,
  },
});
