import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EditableValue } from '../EditableValue';

describe('EditableValue', () => {
  const mockOnPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render value with label', () => {
      const { getByText } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
        />
      );

      expect(getByText('10 reps')).toBeTruthy();
    });

    it('should render value with unit', () => {
      const { getByText } = render(
        <EditableValue
          type="weight"
          value={60}
          unit="kg"
          onPress={mockOnPress}
        />
      );

      expect(getByText('60 kg')).toBeTruthy();
    });

    it('should render value only when no label or unit', () => {
      const { getByText } = render(
        <EditableValue
          type="reps"
          value={15}
          onPress={mockOnPress}
        />
      );

      expect(getByText('15')).toBeTruthy();
    });

    it('should use neutral gray color for reps', () => {
      const { getByText } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
        />
      );

      const textElement = getByText('10 reps');
      expect(textElement.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ color: '#A0A0B0' }),
        ])
      );
    });

    it('should use neutral gray color for weight', () => {
      const { getByText } = render(
        <EditableValue
          type="weight"
          value={60}
          unit="kg"
          onPress={mockOnPress}
        />
      );

      const textElement = getByText('60 kg');
      expect(textElement.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ color: '#A0A0B0' }),
        ])
      );
    });

    it('should use neutral gray color for calories', () => {
      const { getByText } = render(
        <EditableValue
          type="calories"
          value={20}
          unit="cal"
          onPress={mockOnPress}
        />
      );

      const textElement = getByText('20 cal');
      expect(textElement.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ color: '#A0A0B0' }),
        ])
      );
    });

    it('should use neutral gray color for distance', () => {
      const { getByText } = render(
        <EditableValue
          type="distance"
          value={400}
          unit="m"
          onPress={mockOnPress}
        />
      );

      const textElement = getByText('400 m');
      expect(textElement.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ color: '#A0A0B0' }),
        ])
      );
    });
  });

  describe('interactions', () => {
    it('should call onPress when pressed', () => {
      const { getByText } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
        />
      );

      fireEvent.press(getByText('10 reps'));
      expect(mockOnPress).toHaveBeenCalledTimes(1);
    });

    it('should not call onPress when disabled', () => {
      const { getByText } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
          disabled
        />
      );

      fireEvent.press(getByText('10 reps'));
      expect(mockOnPress).not.toHaveBeenCalled();
    });
  });

  describe('accessibility', () => {
    it('should have correct accessibility role', () => {
      const { getByRole } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
        />
      );

      expect(getByRole('button')).toBeTruthy();
    });

    it('should have correct accessibility label with label prop', () => {
      const { getByLabelText } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
        />
      );

      expect(getByLabelText('Edit reps: 10')).toBeTruthy();
    });

    it('should have correct accessibility label with unit prop', () => {
      const { getByLabelText } = render(
        <EditableValue
          type="weight"
          value={60}
          unit="kg"
          onPress={mockOnPress}
        />
      );

      expect(getByLabelText('Edit weight: 60 kg')).toBeTruthy();
    });
  });

  describe('testID', () => {
    it('should pass testID to component', () => {
      const { getByTestId } = render(
        <EditableValue
          type="reps"
          value={10}
          label="reps"
          onPress={mockOnPress}
          testID="editable-reps"
        />
      );

      expect(getByTestId('editable-reps')).toBeTruthy();
    });
  });
});
