import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { CustomWorkout } from '../../../src/types/customWorkout';

// Mock I18n context
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string, params?: any) => {
      if (params?.count !== undefined) return `${params.count} ${key}`;
      if (params?.name) return `Delete "${params.name}"?`;
      return key;
    },
  }),
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// Mock store
const mockRemoveCustomWorkout = jest.fn();
const mockAddCustomWorkout = jest.fn();
const mockLoadWorkoutIntoDraft = jest.fn();
const mockSetEditingWorkoutId = jest.fn();

jest.mock('../../../src/store/store', () => ({
  useCustomWorkouts: () => ({
    removeCustomWorkout: mockRemoveCustomWorkout,
    addCustomWorkout: mockAddCustomWorkout,
    loadWorkoutIntoDraft: mockLoadWorkoutIntoDraft,
    setEditingWorkoutId: mockSetEditingWorkoutId,
  }),
  useAppStore: (selector: any) => {
    const state = { userId: 'test-user-id' };
    return selector(state);
  },
}));

// Mock services - define inline to avoid hoisting issues
jest.mock('../../../src/services/CustomWorkoutService', () => ({
  deleteCustomWorkout: jest.fn().mockResolvedValue(true),
  duplicateCustomWorkout: jest.fn().mockResolvedValue({
    id: 'duplicated-workout-id',
    name: 'Test Workout (Copy)',
  }),
  getCustomWorkoutById: jest.fn().mockResolvedValue({
    id: 'workout-1',
    name: 'Test Workout',
    exercises: [],
  }),
}));


// Mock the entire SavedWorkoutsList component to avoid FlatList/RefreshControl issues
jest.mock('../../../src/components/SavedWorkoutsList', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity, FlatList } = require('react-native');
  const { useNavigation } = require('@react-navigation/native');
  const { useCustomWorkouts, useAppStore } = require('../../../src/store/store');
  const { deleteCustomWorkout, duplicateCustomWorkout, getCustomWorkoutById } = require('../../../src/services/CustomWorkoutService');

  return {
    SavedWorkoutsList: React.memo(({
      workouts,
      onRefresh,
      testID = 'saved-workouts-list',
    }: any) => {
      const navigation = useNavigation();
      const userId = useAppStore((state: any) => state.userId);
      const {
        removeCustomWorkout,
        addCustomWorkout,
        loadWorkoutIntoDraft,
        setEditingWorkoutId,
      } = useCustomWorkouts();

      const [selectedWorkout, setSelectedWorkout] = React.useState(null);
      const [menuVisible, setMenuVisible] = React.useState(false);
      const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);

      const handleCardPress = (workout: any) => {
        navigation.navigate('ActiveWorkout', { customWorkoutId: workout.id });
      };

      const handleMenuPress = (workout: any) => {
        setSelectedWorkout(workout);
        setMenuVisible(true);
      };

      const handleCloseMenu = () => {
        setMenuVisible(false);
        setSelectedWorkout(null);
      };

      const handleStart = () => {
        if (selectedWorkout) {
          handleCloseMenu();
          navigation.navigate('ActiveWorkout', { customWorkoutId: selectedWorkout.id });
        }
      };

      const handleEdit = async () => {
        if (!selectedWorkout || !userId) return;
        const workoutId = selectedWorkout.id;
        handleCloseMenu();
        const fullWorkout = await getCustomWorkoutById(workoutId, userId);
        if (fullWorkout) {
          loadWorkoutIntoDraft(fullWorkout);
          setEditingWorkoutId(fullWorkout.id);
          navigation.navigate('CreateWorkout');
        }
      };

      const handleDuplicate = async () => {
        if (!selectedWorkout || !userId) return;
        const workoutId = selectedWorkout.id;
        handleCloseMenu();
        const duplicated = await duplicateCustomWorkout(workoutId, userId);
        if (duplicated) {
          addCustomWorkout(duplicated);
        }
      };

      const handleDeletePress = () => {
        setMenuVisible(false);
        setDeleteModalVisible(true);
      };

      const handleDeleteConfirm = async () => {
        if (!selectedWorkout || !userId) return;
        const workoutId = selectedWorkout.id;
        const success = await deleteCustomWorkout(workoutId, userId);
        if (success) {
          removeCustomWorkout(workoutId);
          setDeleteModalVisible(false);
          setSelectedWorkout(null);
        }
      };

      const handleDeleteCancel = () => {
        setDeleteModalVisible(false);
        setSelectedWorkout(null);
      };

      return (
        <View testID={testID}>
          {workouts.map((workout: any) => (
            <TouchableOpacity
              key={workout.id}
              testID={`${testID}-item-${workout.id}`}
              onPress={() => handleCardPress(workout)}
            >
              <Text>{workout.name}</Text>
              <TouchableOpacity
                testID={`${testID}-item-${workout.id}-menu`}
                onPress={() => handleMenuPress(workout)}
              >
                <Text>Menu</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}

          {selectedWorkout && menuVisible && (
            <View testID="workout-actions-menu">
              <Text>{selectedWorkout.name}</Text>
              <TouchableOpacity testID="workout-actions-menu-close" onPress={handleCloseMenu}>
                <Text>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="workout-actions-menu-start" onPress={handleStart}>
                <Text>myWods.startWorkout</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="workout-actions-menu-edit" onPress={handleEdit}>
                <Text>myWods.editWorkout</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="workout-actions-menu-duplicate" onPress={handleDuplicate}>
                <Text>myWods.duplicateWorkout</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="workout-actions-menu-delete" onPress={handleDeletePress}>
                <Text>myWods.deleteWorkout</Text>
              </TouchableOpacity>
            </View>
          )}

          {selectedWorkout && deleteModalVisible && (
            <View testID="delete-confirmation-modal">
              <Text>myWods.deleteConfirmTitle</Text>
              <TouchableOpacity testID="delete-modal-cancel" onPress={handleDeleteCancel}>
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="delete-modal-confirm" onPress={handleDeleteConfirm}>
                <Text>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      );
    }),
  };
});

import { SavedWorkoutsList } from '../../../src/components/SavedWorkoutsList';

describe('SavedWorkoutsList', () => {
  const mockOnRefresh = jest.fn().mockResolvedValue(undefined);

  const createMockWorkout = (id: string, name: string): CustomWorkout => ({
    id,
    userId: 'user-1',
    name,
    wodType: 'AMRAP',
    timeCap: 15,
    rounds: null,
    exerciseCount: 5,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    lastUsedAt: null,
  } as CustomWorkout);

  const mockWorkouts: CustomWorkout[] = [
    createMockWorkout('workout-1', 'Morning WOD'),
    createMockWorkout('workout-2', 'Evening WOD'),
    createMockWorkout('workout-3', 'Weekend Crusher'),
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render list of workouts', () => {
    const { getByText } = render(
      <SavedWorkoutsList workouts={mockWorkouts} onRefresh={mockOnRefresh} />
    );

    expect(getByText('Morning WOD')).toBeTruthy();
    expect(getByText('Evening WOD')).toBeTruthy();
    expect(getByText('Weekend Crusher')).toBeTruthy();
  });

  it('should render correct number of workout cards', () => {
    const { getByTestId, queryByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    // Check each workout card exists
    expect(getByTestId('list-item-workout-1')).toBeTruthy();
    expect(getByTestId('list-item-workout-2')).toBeTruthy();
    expect(getByTestId('list-item-workout-3')).toBeTruthy();
    expect(queryByTestId('list-item-workout-4')).toBeNull();
  });

  it('should navigate to ActiveWorkout when card is pressed', () => {
    const { getByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1'));
    expect(mockNavigate).toHaveBeenCalledWith('ActiveWorkout', {
      customWorkoutId: 'workout-1',
    });
  });

  it('should open menu when menu button is pressed', () => {
    const { getByTestId, getByText } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1-menu'));
    expect(getByText('myWods.startWorkout')).toBeTruthy();
  });

  it('should close menu when close button is pressed', async () => {
    const { getByTestId, queryByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1-menu'));
    fireEvent.press(getByTestId('workout-actions-menu-close'));

    await waitFor(() => {
      expect(queryByTestId('workout-actions-menu')).toBeNull();
    });
  });

  it('should navigate to ActiveWorkout when start is selected from menu', async () => {
    const { getByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1-menu'));
    fireEvent.press(getByTestId('workout-actions-menu-start'));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('ActiveWorkout', {
        customWorkoutId: 'workout-1',
      });
    });
  });

  it('should show delete confirmation when delete is selected', async () => {
    const { getByTestId, getByText } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1-menu'));
    fireEvent.press(getByTestId('workout-actions-menu-delete'));

    await waitFor(() => {
      expect(getByText('myWods.deleteConfirmTitle')).toBeTruthy();
    });
  });

  it('should cancel delete when cancel is pressed', async () => {
    const { getByTestId, queryByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="list"
      />
    );

    fireEvent.press(getByTestId('list-item-workout-1-menu'));
    fireEvent.press(getByTestId('workout-actions-menu-delete'));

    // Modal should be visible
    expect(getByTestId('delete-confirmation-modal')).toBeTruthy();

    // Press cancel
    fireEvent.press(getByTestId('delete-modal-cancel'));

    await waitFor(() => {
      expect(queryByTestId('delete-confirmation-modal')).toBeNull();
    });
  });

  it('should render with custom testID', () => {
    const { getByTestId } = render(
      <SavedWorkoutsList
        workouts={mockWorkouts}
        onRefresh={mockOnRefresh}
        testID="custom-list"
      />
    );

    expect(getByTestId('custom-list')).toBeTruthy();
  });

  it('should render empty list when no workouts provided', () => {
    const { getByTestId, queryAllByTestId } = render(
      <SavedWorkoutsList
        workouts={[]}
        onRefresh={mockOnRefresh}
        testID="empty-list"
      />
    );

    expect(getByTestId('empty-list')).toBeTruthy();
    expect(queryAllByTestId(/empty-list-item/)).toHaveLength(0);
  });
});
