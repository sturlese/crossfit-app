import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { FeatureTourStep } from '../FeatureTourStep';

// Mock @expo/vector-icons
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
        'onboarding.featureTour.title': 'What you can do',
        'onboarding.featureTour.subtitle': 'Three powerful tools at your fingertips',
        'onboarding.featureTour.swipeHint': 'Swipe to explore',
        'onboarding.featureTour.generator.title': 'Generate WODs',
        'onboarding.featureTour.generator.description': 'Get AI-powered workouts tailored to your level.',
        'onboarding.featureTour.myWods.title': 'Create Your Own',
        'onboarding.featureTour.myWods.description': 'Build custom workouts exactly how you want them.',
        'onboarding.featureTour.history.title': 'Track Progress',
        'onboarding.featureTour.history.description': 'Review your completed workouts and see your consistency.',
      };
      return translations[key] || key;
    },
  }),
}));

describe('FeatureTourStep', () => {
  it('renders title correctly', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('What you can do')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('Three powerful tools at your fingertips')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(<FeatureTourStep testID="feature-tour" />);
    expect(getByTestId('feature-tour')).toBeTruthy();
  });

  it('renders feature carousel', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    expect(getByTestId('feature-carousel')).toBeTruthy();
  });

  it('renders all three feature cards', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    expect(getByTestId('feature-card-generator')).toBeTruthy();
    expect(getByTestId('feature-card-myWods')).toBeTruthy();
    expect(getByTestId('feature-card-history')).toBeTruthy();
  });

  it('renders navigation dots', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    expect(getByTestId('feature-dots')).toBeTruthy();
    expect(getByTestId('feature-dot-0')).toBeTruthy();
    expect(getByTestId('feature-dot-1')).toBeTruthy();
    expect(getByTestId('feature-dot-2')).toBeTruthy();
  });

  it('renders swipe hint', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('Swipe to explore')).toBeTruthy();
  });

  it('renders generator card with correct content', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('Generate WODs')).toBeTruthy();
    expect(getByText('Get AI-powered workouts tailored to your level.')).toBeTruthy();
  });

  it('renders my wods card with correct content', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('Create Your Own')).toBeTruthy();
    expect(getByText('Build custom workouts exactly how you want them.')).toBeTruthy();
  });

  it('renders history card with correct content', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('Track Progress')).toBeTruthy();
    expect(getByText('Review your completed workouts and see your consistency.')).toBeTruthy();
  });

  it('dots have correct accessibility role', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    const dot = getByTestId('feature-dot-0');
    expect(dot.props.accessibilityRole).toBe('button');
  });

  it('first dot is selected by default', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    const dot = getByTestId('feature-dot-0');
    expect(dot.props.accessibilityState.selected).toBe(true);
  });

  it('feature cards have accessibility labels', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    const generatorCard = getByTestId('feature-card-generator');
    expect(generatorCard.props.accessibilityLabel).toBeTruthy();
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(<FeatureTourStep />);
    expect(getByText('What you can do')).toBeTruthy();
  });

  it('dots can be pressed', () => {
    const { getByTestId } = render(<FeatureTourStep />);
    const dot = getByTestId('feature-dot-1');
    // Should not throw when pressed
    fireEvent.press(dot);
    expect(dot).toBeTruthy();
  });
});
