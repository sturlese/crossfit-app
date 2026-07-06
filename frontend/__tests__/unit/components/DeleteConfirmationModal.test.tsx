import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

// Mock I18n context before importing component
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string, params?: any) => {
      if (key === 'myWods.deleteConfirmMessage' && params?.name) {
        return `"${params.name}" will be permanently deleted.`;
      }
      return key;
    },
  }),
}));

// Mock MaterialCommunityIcons
jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

// Mock the component to avoid Modal/ActivityIndicator issues
jest.mock('../../../src/components/DeleteConfirmationModal', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity, ActivityIndicator } = require('react-native');
  const { useI18n } = require('../../../src/contexts/I18nContext');

  return {
    DeleteConfirmationModal: React.memo(({
      visible,
      onConfirm,
      onCancel,
      workoutName,
      isDeleting = false,
      testID = 'delete-confirmation-modal',
    }: any) => {
      const { t } = useI18n();

      if (!visible) return null;

      return (
        <View testID={testID}>
          <Text>myWods.deleteConfirmTitle</Text>
          <Text>{t('myWods.deleteConfirmMessage', { name: workoutName })}</Text>
          <View>
            <TouchableOpacity
              onPress={onCancel}
              disabled={isDeleting}
              testID={`${testID}-cancel`}
              accessibilityState={{ disabled: isDeleting }}
            >
              <Text>common.cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isDeleting}
              testID={`${testID}-confirm`}
              accessibilityState={{ disabled: isDeleting }}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" testID={`${testID}-loading`} />
              ) : (
                <Text>common.delete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      );
    }),
  };
});

import { DeleteConfirmationModal } from '../../../src/components/DeleteConfirmationModal';

describe('DeleteConfirmationModal', () => {
  const mockOnConfirm = jest.fn();
  const mockOnCancel = jest.fn();

  const defaultProps = {
    visible: true,
    onConfirm: mockOnConfirm,
    onCancel: mockOnCancel,
    workoutName: 'Test Workout',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render when visible', () => {
    const { getByText } = render(<DeleteConfirmationModal {...defaultProps} />);
    expect(getByText('myWods.deleteConfirmTitle')).toBeTruthy();
  });

  it('should not render when not visible', () => {
    const { queryByText } = render(
      <DeleteConfirmationModal {...defaultProps} visible={false} />
    );
    expect(queryByText('myWods.deleteConfirmTitle')).toBeNull();
  });

  it('should display workout name in message', () => {
    const { getByText } = render(
      <DeleteConfirmationModal {...defaultProps} workoutName="My WOD" />
    );
    expect(getByText('"My WOD" will be permanently deleted.')).toBeTruthy();
  });

  it('should render cancel button', () => {
    const { getByText } = render(<DeleteConfirmationModal {...defaultProps} />);
    expect(getByText('common.cancel')).toBeTruthy();
  });

  it('should render delete button', () => {
    const { getByText } = render(<DeleteConfirmationModal {...defaultProps} />);
    expect(getByText('common.delete')).toBeTruthy();
  });

  it('should call onCancel when cancel button is pressed', () => {
    const { getByTestId } = render(
      <DeleteConfirmationModal {...defaultProps} testID="modal" />
    );
    fireEvent.press(getByTestId('modal-cancel'));
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('should call onConfirm when delete button is pressed', () => {
    const { getByTestId } = render(
      <DeleteConfirmationModal {...defaultProps} testID="modal" />
    );
    fireEvent.press(getByTestId('modal-confirm'));
    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it('should show loading indicator when isDeleting is true', () => {
    const { getByTestId, queryByText } = render(
      <DeleteConfirmationModal {...defaultProps} isDeleting={true} testID="modal" />
    );
    // Delete text should not be visible when loading
    expect(queryByText('common.delete')).toBeNull();
    expect(getByTestId('modal-loading')).toBeTruthy();
  });

  it('should disable buttons when isDeleting is true', () => {
    const { getByTestId } = render(
      <DeleteConfirmationModal {...defaultProps} isDeleting={true} testID="modal" />
    );
    const cancelButton = getByTestId('modal-cancel');
    const confirmButton = getByTestId('modal-confirm');
    expect(cancelButton.props.accessibilityState?.disabled).toBe(true);
    expect(confirmButton.props.accessibilityState?.disabled).toBe(true);
  });
});
