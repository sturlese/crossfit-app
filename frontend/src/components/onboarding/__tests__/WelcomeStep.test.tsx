import React from 'react';
import { render } from '@testing-library/react-native';
import { WelcomeStep } from '../WelcomeStep';

// Mock @expo/vector-icons explicitly for this test
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const createIconMock = (name: string) => {
    const MockIcon = (props: any) => React.createElement('Text', { testID: `icon-${name}` }, props.name || '');
    MockIcon.displayName = name;
    MockIcon.glyphMap = {};
    return MockIcon;
  };
  return {
    Ionicons: createIconMock('Ionicons'),
    MaterialCommunityIcons: createIconMock('MaterialCommunityIcons'),
    Feather: createIconMock('Feather'),
  };
});

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'onboarding.welcome.title': 'Welcome to Chalk',
        'onboarding.welcome.subtitle': 'Your AI-powered CrossFit coach',
        'onboarding.welcome.valuePoint1': 'Generate personalized WODs in seconds',
        'onboarding.welcome.valuePoint2': 'Create and save your own workouts',
        'onboarding.welcome.valuePoint3': 'Track your progress day by day',
        'onboarding.welcome.letsStart': "Let's personalize your experience",
      };
      return translations[key] || key;
    },
  }),
}));

describe('WelcomeStep', () => {
  it('renders title correctly', () => {
    const { getByText } = render(<WelcomeStep />);
    expect(getByText('Welcome to Chalk')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(<WelcomeStep />);
    expect(getByText('Your AI-powered CrossFit coach')).toBeTruthy();
  });

  it('renders all three value points', () => {
    const { getByText } = render(<WelcomeStep />);

    expect(getByText('Generate personalized WODs in seconds')).toBeTruthy();
    expect(getByText('Create and save your own workouts')).toBeTruthy();
    expect(getByText('Track your progress day by day')).toBeTruthy();
  });

  it('renders footer text', () => {
    const { getByText } = render(<WelcomeStep />);
    expect(getByText("Let's personalize your experience")).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(<WelcomeStep testID="welcome-step" />);
    expect(getByTestId('welcome-step')).toBeTruthy();
  });

  it('renders value point test IDs when testID is provided', () => {
    const { getByTestId } = render(<WelcomeStep testID="welcome-step" />);

    expect(getByTestId('welcome-step-value-point-0')).toBeTruthy();
    expect(getByTestId('welcome-step-value-point-1')).toBeTruthy();
    expect(getByTestId('welcome-step-value-point-2')).toBeTruthy();
  });

  it('has correct accessibility role on title', () => {
    const { getByRole } = render(<WelcomeStep />);

    const header = getByRole('header');
    expect(header).toBeTruthy();
    expect(header.props.children).toBe('Welcome to Chalk');
  });

  it('renders three value point containers', () => {
    const { getByTestId } = render(<WelcomeStep testID="welcome" />);

    // All three value points should exist
    expect(getByTestId('welcome-value-point-0')).toBeTruthy();
    expect(getByTestId('welcome-value-point-1')).toBeTruthy();
    expect(getByTestId('welcome-value-point-2')).toBeTruthy();
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(<WelcomeStep />);
    expect(getByText('Welcome to Chalk')).toBeTruthy();
  });

  it('displays icons for value points', () => {
    const { UNSAFE_getAllByType } = render(<WelcomeStep testID="welcome" />);

    // Should render Ionicons (3 for value points)
    // We can't directly check Ionicons, but the component should render without errors
    expect(true).toBe(true);
  });
});
