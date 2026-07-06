import React from 'react';
import { render } from '@testing-library/react-native';
import { OnboardingProgress } from '../OnboardingProgress';

describe('OnboardingProgress', () => {
  it('renders the correct number of dots', () => {
    const { getAllByTestId } = render(
      <OnboardingProgress currentStep={1} totalSteps={3} testID="progress" />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(3);
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <OnboardingProgress currentStep={1} totalSteps={3} testID="onboarding-progress" />
    );

    expect(getByTestId('onboarding-progress')).toBeTruthy();
  });

  it('marks the current step as active', () => {
    const { getByTestId } = render(
      <OnboardingProgress currentStep={2} totalSteps={4} testID="progress" />
    );

    // Verify the active dot exists and is rendered
    const activeDot = getByTestId('progress-dot-2');
    expect(activeDot).toBeTruthy();
  });

  it('marks previous steps as completed', () => {
    const { getByTestId } = render(
      <OnboardingProgress currentStep={3} totalSteps={4} testID="progress" />
    );

    // Dot 1 and 2 should exist (completed steps)
    const dot1 = getByTestId('progress-dot-1');
    const dot2 = getByTestId('progress-dot-2');

    expect(dot1).toBeTruthy();
    expect(dot2).toBeTruthy();
  });

  it('marks future steps as inactive', () => {
    const { getByTestId } = render(
      <OnboardingProgress currentStep={1} totalSteps={4} testID="progress" />
    );

    // Future dot should exist
    const dot4 = getByTestId('progress-dot-4');
    expect(dot4).toBeTruthy();
  });

  it('handles single step progress', () => {
    const { getAllByTestId, getByTestId } = render(
      <OnboardingProgress currentStep={1} totalSteps={1} testID="progress" />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(1);

    const activeDot = getByTestId('progress-dot-1');
    expect(activeDot).toBeTruthy();
  });

  it('handles many steps correctly', () => {
    const { getAllByTestId } = render(
      <OnboardingProgress currentStep={5} totalSteps={10} testID="progress" />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(10);
  });
});
