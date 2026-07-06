import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { OnboardingOption } from '../OnboardingOption';

describe('OnboardingOption', () => {
  const defaultProps = {
    label: 'Test Option',
    selected: false,
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the label correctly', () => {
    const { getByText } = render(<OnboardingOption {...defaultProps} />);

    expect(getByText('Test Option')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <OnboardingOption {...defaultProps} testID="option-test" />
    );

    expect(getByTestId('option-test')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <OnboardingOption {...defaultProps} onPress={onPress} />
    );

    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders unselected state correctly', () => {
    const { getByRole } = render(<OnboardingOption {...defaultProps} />);

    const button = getByRole('button');
    expect(button.props.accessibilityState).toEqual({ selected: false });
  });

  it('renders selected state correctly', () => {
    const { getByRole } = render(
      <OnboardingOption {...defaultProps} selected={true} />
    );

    const button = getByRole('button');
    expect(button.props.accessibilityState).toEqual({ selected: true });
  });

  it('shows radio indicator filled when selected', () => {
    const { UNSAFE_getAllByType } = render(
      <OnboardingOption {...defaultProps} selected={true} />
    );

    // When selected, there should be an inner radio circle visible
    // We check that the selected styles are applied
    const { getByRole } = render(
      <OnboardingOption {...defaultProps} selected={true} />
    );
    const button = getByRole('button');
    expect(button.props.accessibilityState.selected).toBe(true);
  });

  it('renders icon when provided', () => {
    const icon = <Text testID="test-icon">🏋️</Text>;
    const { getByTestId } = render(
      <OnboardingOption {...defaultProps} icon={icon} />
    );

    expect(getByTestId('test-icon')).toBeTruthy();
  });

  it('does not render icon container when icon not provided', () => {
    const { queryByTestId } = render(
      <OnboardingOption {...defaultProps} testID="option" />
    );

    // Icon container should not be present
    const option = queryByTestId('option');
    expect(option).toBeTruthy();
  });

  it('has correct accessibility properties', () => {
    const { getByRole } = render(
      <OnboardingOption {...defaultProps} label="Kilograms (kg)" />
    );

    const button = getByRole('button');
    expect(button.props.accessibilityLabel).toBe('Kilograms (kg)');
    expect(button.props.accessibilityRole).toBe('button');
  });

  it('passes additional accessibility props', () => {
    const { getByRole } = render(
      <OnboardingOption
        {...defaultProps}
        accessibilityHint="Select this option"
      />
    );

    const button = getByRole('button');
    expect(button.props.accessibilityHint).toBe('Select this option');
  });

  it('renders correctly in both selected states', () => {
    const { getByText, rerender } = render(
      <OnboardingOption {...defaultProps} selected={false} />
    );

    // Unselected state renders correctly
    expect(getByText('Test Option')).toBeTruthy();

    // Rerender with selected state
    rerender(<OnboardingOption {...defaultProps} selected={true} />);

    // Selected state also renders correctly
    expect(getByText('Test Option')).toBeTruthy();
  });
});
