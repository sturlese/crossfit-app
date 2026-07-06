import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WarmupCard } from '../WarmupCard';

// Mock the i18n context
jest.mock('../../contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: { [key: string]: string } = {
        'workout.warmup': 'Warm-up',
        'workout.warmup.open': 'Show warm-up exercises',
        'workout.warmup.close': 'Hide warm-up exercises',
      };
      return translations[key] || key;
    }
  })
}));

describe('WarmupCard', () => {
  const defaultProps = {
    duration: '10 min',
    onPress: jest.fn(),
    isOpen: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with title', () => {
    const { getByText } = render(<WarmupCard {...defaultProps} />);

    expect(getByText('Warm-up')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPressMock = jest.fn();
    const { getByRole } = render(
      <WarmupCard {...defaultProps} onPress={onPressMock} />
    );

    const button = getByRole('button');
    fireEvent.press(button);

    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('has correct accessibility properties when closed', () => {
    const { getByRole } = render(<WarmupCard {...defaultProps} isOpen={false} />);

    const button = getByRole('button');
    expect(button.props.accessibilityLabel).toBe('Warm-up 10 min');
    expect(button.props.accessibilityHint).toBe('Show warm-up exercises');
    expect(button.props.accessibilityState).toEqual({ expanded: false });
  });

  it('has correct accessibility properties when open', () => {
    const { getByRole } = render(<WarmupCard {...defaultProps} isOpen={true} />);

    const button = getByRole('button');
    expect(button.props.accessibilityHint).toBe('Hide warm-up exercises');
    expect(button.props.accessibilityState).toEqual({ expanded: true });
  });

  it('handles press events without crashing', () => {
    const onPressMock = jest.fn();
    const { getByRole } = render(
      <WarmupCard {...defaultProps} onPress={onPressMock} />
    );

    const button = getByRole('button');

    // Press the button - should not crash
    fireEvent.press(button);

    // Verify onPress was called
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
