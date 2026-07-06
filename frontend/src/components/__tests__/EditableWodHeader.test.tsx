import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { View, Text, TouchableOpacity } from 'react-native';
import { EditableWodHeader } from '../EditableWodHeader';

// Mock the NumericInputModal to avoid Modal rendering issues in tests
jest.mock('../NumericInputModal', () => {
  const { View, Text, TouchableOpacity } = jest.requireActual('react-native');
  return {
    NumericInputModal: ({ visible, title, onSave, onCancel, testID }: any) => {
      if (!visible) return null;
      return (
        <View testID={testID}>
          <Text>{title}</Text>
          <TouchableOpacity testID={`${testID}-save`} onPress={() => onSave(10)}>
            <Text>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity testID={`${testID}-cancel`} onPress={onCancel}>
            <Text>Cancel</Text>
          </TouchableOpacity>
        </View>
      );
    },
  };
});

// Mock the I18nContext
jest.mock('../../contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'editWod.editTimeCap': 'Edit Time',
        'editWod.editRounds': 'Edit Rounds',
        'editWod.minutes': 'min',
        'editWod.rounds': 'rounds',
        'editWod.validValues': 'Valid',
        'common.cancel': 'Cancel',
        'common.save': 'Save',
      };
      return translations[key] || key;
    },
    currentLanguage: 'en',
  }),
}));

describe('EditableWodHeader', () => {
  const mockOnTimeCapChange = jest.fn();
  const mockOnRoundsChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render AMRAP header with timeCap', () => {
      const { getByText, getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      expect(getByText('AMRAP')).toBeTruthy();
      expect(getByText('15 min')).toBeTruthy();
      expect(getByTestId('editable-wod-header')).toBeTruthy();
    });

    it('should render EMOM header with timeCap', () => {
      const { getByText } = render(
        <EditableWodHeader
          wodType="EMOM"
          timeCap={12}
          exerciseCount={3}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      expect(getByText('EMOM')).toBeTruthy();
      expect(getByText('12 min')).toBeTruthy();
    });

    it('should render For Time header with rounds', () => {
      const { getByText } = render(
        <EditableWodHeader
          wodType="For Time"
          rounds={5}
          exerciseCount={4}
          onRoundsChange={mockOnRoundsChange}
        />
      );

      expect(getByText('For Time')).toBeTruthy();
      expect(getByText('5 rounds')).toBeTruthy();
    });

    it('should not render value section when timeCap/rounds is undefined', () => {
      const { queryByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      expect(queryByTestId('editable-wod-header-value')).toBeNull();
    });

    it('should use custom testID', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
          testID="custom-header"
        />
      );

      expect(getByTestId('custom-header')).toBeTruthy();
    });
  });

  describe('interactions', () => {
    it('should open modal when value is pressed for AMRAP', () => {
      const { getByTestId, getByText } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      fireEvent.press(valueButton);

      // Modal should show with Edit Time title
      expect(getByText('Edit Time')).toBeTruthy();
    });

    it('should open modal when value is pressed for For Time', () => {
      const { getByTestId, getByText } = render(
        <EditableWodHeader
          wodType="For Time"
          rounds={5}
          exerciseCount={4}
          onRoundsChange={mockOnRoundsChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      fireEvent.press(valueButton);

      // Modal should show with Edit Rounds title
      expect(getByText('Edit Rounds')).toBeTruthy();
    });

    it('should not open modal when disabled', () => {
      const { getByTestId, queryByText } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
          disabled
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      fireEvent.press(valueButton);

      // Modal should not appear
      expect(queryByText('Edit Time')).toBeNull();
    });

    it('should call onTimeCapChange when modal save is pressed', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      // Open modal
      fireEvent.press(getByTestId('editable-wod-header-value'));

      // Press save
      fireEvent.press(getByTestId('editable-wod-header-modal-save'));

      expect(mockOnTimeCapChange).toHaveBeenCalledWith(10);
    });

    it('should call onRoundsChange when modal save is pressed for For Time', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="For Time"
          rounds={5}
          exerciseCount={4}
          onRoundsChange={mockOnRoundsChange}
        />
      );

      // Open modal
      fireEvent.press(getByTestId('editable-wod-header-value'));

      // Press save
      fireEvent.press(getByTestId('editable-wod-header-modal-save'));

      expect(mockOnRoundsChange).toHaveBeenCalledWith(10);
    });

    it('should close modal when cancel is pressed', () => {
      const { getByTestId, queryByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      // Open modal
      fireEvent.press(getByTestId('editable-wod-header-value'));

      // Modal should be visible
      expect(getByTestId('editable-wod-header-modal')).toBeTruthy();

      // Press cancel
      fireEvent.press(getByTestId('editable-wod-header-modal-cancel'));

      // Modal should be closed
      expect(queryByTestId('editable-wod-header-modal')).toBeNull();
    });
  });

  describe('accessibility', () => {
    it('should have correct accessibility role for AMRAP', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      expect(valueButton.props.accessibilityRole).toBe('button');
    });

    it('should have correct accessibility label for AMRAP', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      expect(valueButton.props.accessibilityLabel).toBe('Edit Time: 15 min');
    });

    it('should have correct accessibility label for For Time', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="For Time"
          rounds={5}
          exerciseCount={4}
          onRoundsChange={mockOnRoundsChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      expect(valueButton.props.accessibilityLabel).toBe('Edit Rounds: 5 rounds');
    });

    it('should have accessibility hint when not disabled', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      expect(valueButton.props.accessibilityHint).toBe('Double tap to edit');
    });

    it('should not have accessibility hint when disabled', () => {
      const { getByTestId } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
          disabled
        />
      );

      const valueButton = getByTestId('editable-wod-header-value');
      expect(valueButton.props.accessibilityHint).toBeUndefined();
    });
  });

  describe('WOD type display', () => {
    it('should display AMRAP label', () => {
      const { getByText } = render(
        <EditableWodHeader
          wodType="AMRAP"
          timeCap={15}
          exerciseCount={4}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      expect(getByText('AMRAP')).toBeTruthy();
    });

    it('should display EMOM label', () => {
      const { getByText } = render(
        <EditableWodHeader
          wodType="EMOM"
          timeCap={12}
          exerciseCount={3}
          onTimeCapChange={mockOnTimeCapChange}
        />
      );

      expect(getByText('EMOM')).toBeTruthy();
    });

    it('should display For Time label', () => {
      const { getByText } = render(
        <EditableWodHeader
          wodType="For Time"
          rounds={5}
          exerciseCount={4}
          onRoundsChange={mockOnRoundsChange}
        />
      );

      expect(getByText('For Time')).toBeTruthy();
    });
  });
});
