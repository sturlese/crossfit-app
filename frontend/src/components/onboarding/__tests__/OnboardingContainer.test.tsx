import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { OnboardingContainer } from '../OnboardingContainer';

describe('OnboardingContainer', () => {
  const defaultProps = {
    currentStep: 1,
    totalSteps: 3,
    onContinue: jest.fn(),
    continueLabel: 'Continue',
    children: <Text>Step Content</Text>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders children correctly', () => {
    const { getByText } = render(<OnboardingContainer {...defaultProps} />);

    expect(getByText('Step Content')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <OnboardingContainer {...defaultProps} testID="onboarding-container" />
    );

    expect(getByTestId('onboarding-container')).toBeTruthy();
  });

  it('renders progress indicator', () => {
    const { getByTestId } = render(<OnboardingContainer {...defaultProps} />);

    expect(getByTestId('onboarding-progress')).toBeTruthy();
  });

  it('renders continue button area', () => {
    const { getByTestId } = render(<OnboardingContainer {...defaultProps} />);

    const buttonArea = getByTestId('onboarding-continue-button');
    expect(buttonArea).toBeTruthy();
  });

  it('renders continue button with correct label', () => {
    const { getByText } = render(<OnboardingContainer {...defaultProps} />);

    expect(getByText('Continue')).toBeTruthy();
  });

  it('calls onContinue when continue button is pressed', () => {
    const onContinue = jest.fn();
    const { getByText } = render(
      <OnboardingContainer {...defaultProps} onContinue={onContinue} />
    );

    fireEvent.press(getByText('Continue'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('passes correct totalSteps to progress indicator', () => {
    const { getAllByTestId } = render(
      <OnboardingContainer {...defaultProps} totalSteps={5} />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(5);
  });

  it('passes correct currentStep to progress indicator', () => {
    const { getByTestId } = render(
      <OnboardingContainer {...defaultProps} currentStep={2} totalSteps={4} />
    );

    // Verify the active dot exists at the correct position
    const activeDot = getByTestId('progress-dot-2');
    expect(activeDot).toBeTruthy();
  });

  it('renders different continue labels', () => {
    const { getByText, rerender } = render(
      <OnboardingContainer {...defaultProps} continueLabel="Next" />
    );

    expect(getByText('Next')).toBeTruthy();

    rerender(<OnboardingContainer {...defaultProps} continueLabel="Finish" />);
    expect(getByText('Finish')).toBeTruthy();
  });

  it('renders with different children content', () => {
    const { getByText } = render(
      <OnboardingContainer {...defaultProps}>
        <Text>Custom Content</Text>
      </OnboardingContainer>
    );

    expect(getByText('Custom Content')).toBeTruthy();
  });

  it('renders complex children correctly', () => {
    const { getByTestId } = render(
      <OnboardingContainer {...defaultProps}>
        <Text testID="text-1">First</Text>
        <Text testID="text-2">Second</Text>
      </OnboardingContainer>
    );

    expect(getByTestId('text-1')).toBeTruthy();
    expect(getByTestId('text-2')).toBeTruthy();
  });

  it('handles first step correctly', () => {
    const { getAllByTestId, getByTestId } = render(
      <OnboardingContainer {...defaultProps} currentStep={1} totalSteps={3} />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(3);

    // First dot should exist
    const firstDot = getByTestId('progress-dot-1');
    expect(firstDot).toBeTruthy();
  });

  it('handles last step correctly', () => {
    const { getByText } = render(
      <OnboardingContainer
        {...defaultProps}
        currentStep={3}
        totalSteps={3}
        continueLabel="Finish"
      />
    );

    expect(getByText('Finish')).toBeTruthy();
  });
});
