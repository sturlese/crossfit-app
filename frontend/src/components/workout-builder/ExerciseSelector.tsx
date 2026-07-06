import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../design-system';
import { useExerciseCatalog } from '../../hooks/useExerciseCatalog';
import { useSettings } from '../../contexts/SettingsContext';
import { ExerciseCatalogEntry } from '../../repositories/interfaces/IExerciseRepository';
import { CreateCustomWorkoutExerciseInput, ExerciseTag, WeightUnit } from '../../types/customWorkout';
import { ExerciseCategoryTabs } from './ExerciseCategoryTabs';
import { ExerciseList } from './ExerciseList';
import { ExerciseConfigModal } from './ExerciseConfigModal';
import { WorkoutPreview } from './WorkoutPreview';

interface ExerciseSelectorProps {
  selectedExercises: CreateCustomWorkoutExerciseInput[];
  onAddExercise: (exercise: CreateCustomWorkoutExerciseInput) => void;
  onRemoveExercise: (index: number) => void;
  onReorderExercises: (fromIndex: number, toIndex: number) => void;
  onUpdateExercise?: (index: number, exercise: CreateCustomWorkoutExerciseInput) => void;
  testID?: string;
}

export const ExerciseSelector: React.FC<ExerciseSelectorProps> = React.memo(({
  selectedExercises,
  onAddExercise,
  onRemoveExercise,
  onReorderExercises,
  onUpdateExercise,
  testID = 'exercise-selector',
}) => {
  const { settings } = useSettings();
  const userWeightUnit: WeightUnit = (settings?.unitsWeight as WeightUnit) || 'kg';

  const {
    filteredExercises,
    categoryCounts,
    selectedCategory,
    searchTerm,
    setSelectedCategory,
    setSearchTerm,
    isLoading,
  } = useExerciseCatalog();

  // Modal state
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseCatalogEntry | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingConfig, setEditingConfig] = useState<Partial<CreateCustomWorkoutExerciseInput> | undefined>(undefined);

  // Preview state
  const [previewExpanded, setPreviewExpanded] = useState(true);

  // Get IDs of already selected exercises (for visual feedback)
  const selectedExerciseNames = selectedExercises.map(ex => ex.exerciseName);

  const handleExercisePress = useCallback((exercise: ExerciseCatalogEntry) => {
    setSelectedExercise(exercise);
    setEditingIndex(null);
    setEditingConfig(undefined);
    setConfigModalVisible(true);
  }, []);

  const handleEditExercise = useCallback((index: number) => {
    const exercise = selectedExercises[index];
    // Find the catalog entry for this exercise
    const catalogEntry = filteredExercises.find(ex => ex.name === exercise.exerciseName);
    if (catalogEntry) {
      setSelectedExercise(catalogEntry);
      setEditingIndex(index);
      setEditingConfig(exercise);
      setConfigModalVisible(true);
    }
  }, [selectedExercises, filteredExercises]);

  const handleSaveExercise = useCallback((config: CreateCustomWorkoutExerciseInput) => {
    if (editingIndex !== null && onUpdateExercise) {
      // Update existing exercise
      onUpdateExercise(editingIndex, {
        ...config,
        orderIndex: editingIndex,
      });
    } else {
      // Add new exercise
      onAddExercise({
        ...config,
        orderIndex: selectedExercises.length,
      });
    }
    setConfigModalVisible(false);
    setSelectedExercise(null);
    setEditingIndex(null);
    setEditingConfig(undefined);
  }, [editingIndex, onUpdateExercise, onAddExercise, selectedExercises.length]);

  const handleCancelConfig = useCallback(() => {
    setConfigModalVisible(false);
    setSelectedExercise(null);
    setEditingIndex(null);
    setEditingConfig(undefined);
  }, []);

  const handleCategorySelect = useCallback((category: ExerciseTag | null) => {
    setSelectedCategory(category);
  }, [setSelectedCategory]);

  const handleSearchChange = useCallback((term: string) => {
    setSearchTerm(term);
  }, [setSearchTerm]);

  const togglePreviewExpanded = useCallback(() => {
    setPreviewExpanded(prev => !prev);
  }, []);

  return (
    <View style={styles.container} testID={testID}>
      {/* Category tabs */}
      <ExerciseCategoryTabs
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
        categoryCounts={categoryCounts}
      />

      {/* Exercise list with search */}
      <ExerciseList
        exercises={filteredExercises}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onExercisePress={handleExercisePress}
        selectedExerciseIds={[]} // We don't highlight already selected, just show them in preview
        isLoading={isLoading}
      />

      {/* Workout preview */}
      <WorkoutPreview
        exercises={selectedExercises}
        onRemoveExercise={onRemoveExercise}
        onReorderExercise={onReorderExercises}
        onEditExercise={onUpdateExercise ? handleEditExercise : undefined}
        expanded={previewExpanded}
        onToggleExpanded={togglePreviewExpanded}
      />

      {/* Configuration modal */}
      <ExerciseConfigModal
        visible={configModalVisible}
        exercise={selectedExercise}
        initialConfig={editingConfig}
        userWeightUnit={userWeightUnit}
        onSave={handleSaveExercise}
        onCancel={handleCancelConfig}
      />
    </View>
  );
});

ExerciseSelector.displayName = 'ExerciseSelector';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
});
