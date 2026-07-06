import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WarmupStep } from '../WarmupStep';
import { WarmupStep as WarmupStepType } from '../../types/wod';
import { Colors } from '../design-system';

const mockStep: WarmupStepType = {
  name: 'Jumping Jacks',
  duration: '60 seconds',
  type: 'general',
  description: 'Cardiovascular exercise to warm up the body'
};

const mockStepWithReps: WarmupStepType = {
  name: 'Push-ups',
  reps: '10 reps',
  type: 'specific',
  description: 'Upper body strengthening'
};

describe('WarmupStep', () => {
  const defaultProps = {
    step: mockStep,
    index: 0,
    isOpen: false,
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when collapsed', () => {
    const { getByText, queryByText } = render(<WarmupStep {...defaultProps} />);
    
    expect(getByText('1.')).toBeTruthy();
    expect(getByText('Jumping Jacks')).toBeTruthy();
    expect(getByText('60 seconds')).toBeTruthy();
    expect(queryByText('Cardiovascular exercise to warm up the body')).toBeNull();
  });

  it('renders correctly when expanded', () => {
    const { getByText } = render(
      <WarmupStep {...defaultProps} isOpen={true} />
    );
    
    expect(getByText('1.')).toBeTruthy();
    expect(getByText('Jumping Jacks')).toBeTruthy();
    expect(getByText('60 seconds')).toBeTruthy();
    expect(getByText('Cardiovascular exercise to warm up the body')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <WarmupStep {...defaultProps} onPress={onPress} />
    );
    
    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('displays correct colors for duration vs reps', () => {
    // Test duration (white for all values)
    const { getByText, rerender } = render(<WarmupStep {...defaultProps} />);
    const durationText = getByText('60 seconds');
    // Style can be an array or object, so we flatten and check
    const durationStyle = Array.isArray(durationText.props.style)
      ? durationText.props.style.flat()
      : [durationText.props.style];
    const hasDurationColor = durationStyle.some(s => s && s.color === Colors.text.primary);
    expect(hasDurationColor).toBe(true);

    // Test reps (white for all values)
    rerender(<WarmupStep {...defaultProps} step={mockStepWithReps} />);
    const repsText = getByText('10 reps');
    const repsStyle = Array.isArray(repsText.props.style)
      ? repsText.props.style.flat()
      : [repsText.props.style];
    const hasRepsColor = repsStyle.some(s => s && s.color === Colors.text.primary);
    expect(hasRepsColor).toBe(true);
  });

  it('displays correct index', () => {
    const { getByText } = render(
      <WarmupStep {...defaultProps} index={4} />
    );
    
    expect(getByText('5.')).toBeTruthy();
  });

  it('has correct accessibility properties', () => {
    const { getByRole } = render(<WarmupStep {...defaultProps} />);
    const button = getByRole('button');
    
    expect(button.props.accessibilityState).toEqual({ expanded: false });
    expect(button.props.accessibilityHint).toBe('Expand description');
  });

  it('has correct accessibility properties when expanded', () => {
    const { getByRole } = render(<WarmupStep {...defaultProps} isOpen={true} />);
    const button = getByRole('button');
    
    expect(button.props.accessibilityState).toEqual({ expanded: true });
    expect(button.props.accessibilityHint).toBe('Collapse description');
  });
});