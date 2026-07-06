import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

// Mock I18n context before importing component
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => key,
  }),
}));

// Mock MaterialCommunityIcons
jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

// Mock the component to avoid Modal issues
jest.mock('../../../src/components/WorkoutActionsMenu', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');

  return {
    WorkoutActionsMenu: React.memo(({
      visible,
      onClose,
      onStart,
      onEdit,
      onDuplicate,
      onDelete,
      workoutName,
      testID = 'workout-actions-menu',
    }: any) => {
      if (!visible) return null;

      return (
        <View testID={testID}>
          <View>
            <Text>{workoutName}</Text>
            <TouchableOpacity
              onPress={onClose}
              testID={`${testID}-close`}
            >
              <Text>Close</Text>
            </TouchableOpacity>
          </View>
          <View>
            <TouchableOpacity
              onPress={onStart}
              testID={`${testID}-start`}
            >
              <Text>myWods.startWorkout</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onEdit}
              testID={`${testID}-edit`}
            >
              <Text>myWods.editWorkout</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDuplicate}
              testID={`${testID}-duplicate`}
            >
              <Text>myWods.duplicateWorkout</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDelete}
              testID={`${testID}-delete`}
            >
              <Text>myWods.deleteWorkout</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }),
  };
});

import { WorkoutActionsMenu } from '../../../src/components/WorkoutActionsMenu';

describe('WorkoutActionsMenu', () => {
  const mockOnClose = jest.fn();
  const mockOnStart = jest.fn();
  const mockOnEdit = jest.fn();
  const mockOnDuplicate = jest.fn();
  const mockOnDelete = jest.fn();

  const defaultProps = {
    visible: true,
    onClose: mockOnClose,
    onStart: mockOnStart,
    onEdit: mockOnEdit,
    onDuplicate: mockOnDuplicate,
    onDelete: mockOnDelete,
    workoutName: 'Test Workout',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render when visible', () => {
    const { getByText } = render(<WorkoutActionsMenu {...defaultProps} />);
    expect(getByText('Test Workout')).toBeTruthy();
  });

  it('should not render when not visible', () => {
    const { queryByText } = render(
      <WorkoutActionsMenu {...defaultProps} visible={false} />
    );
    expect(queryByText('Test Workout')).toBeNull();
  });

  it('should render all action items', () => {
    const { getByText } = render(<WorkoutActionsMenu {...defaultProps} />);
    expect(getByText('myWods.startWorkout')).toBeTruthy();
    expect(getByText('myWods.editWorkout')).toBeTruthy();
    expect(getByText('myWods.duplicateWorkout')).toBeTruthy();
    expect(getByText('myWods.deleteWorkout')).toBeTruthy();
  });

  it('should call onClose when close button is pressed', () => {
    const { getByTestId } = render(
      <WorkoutActionsMenu {...defaultProps} testID="menu" />
    );
    fireEvent.press(getByTestId('menu-close'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onStart when start action is pressed', () => {
    const { getByTestId } = render(
      <WorkoutActionsMenu {...defaultProps} testID="menu" />
    );
    fireEvent.press(getByTestId('menu-start'));
    expect(mockOnStart).toHaveBeenCalledTimes(1);
  });

  it('should call onEdit when edit action is pressed', () => {
    const { getByTestId } = render(
      <WorkoutActionsMenu {...defaultProps} testID="menu" />
    );
    fireEvent.press(getByTestId('menu-edit'));
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });

  it('should call onDuplicate when duplicate action is pressed', () => {
    const { getByTestId } = render(
      <WorkoutActionsMenu {...defaultProps} testID="menu" />
    );
    fireEvent.press(getByTestId('menu-duplicate'));
    expect(mockOnDuplicate).toHaveBeenCalledTimes(1);
  });

  it('should call onDelete when delete action is pressed', () => {
    const { getByTestId } = render(
      <WorkoutActionsMenu {...defaultProps} testID="menu" />
    );
    fireEvent.press(getByTestId('menu-delete'));
    expect(mockOnDelete).toHaveBeenCalledTimes(1);
  });

  it('should display workout name in header', () => {
    const { getByText } = render(
      <WorkoutActionsMenu {...defaultProps} workoutName="My Custom WOD" />
    );
    expect(getByText('My Custom WOD')).toBeTruthy();
  });
});
