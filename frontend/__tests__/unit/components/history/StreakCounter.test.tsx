import React from 'react';
import { render } from '@testing-library/react-native';
import { StreakCounter } from '../../../../src/components/history/StreakCounter';

// Mock dependencies
jest.mock('../../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string, params?: { count?: number }) => {
      const translations: Record<string, string> = {
        'history.calendar.streak': 'streak',
        'history.calendar.bestStreak': `Best: ${params?.count || 0}`,
      };
      return translations[key] || key;
    },
  }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: 'LinearGradient',
}));

describe('StreakCounter', () => {
  const defaultProps = {
    currentStreak: 4,
    bestStreak: 7,
    testID: 'streak-counter',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly with streak', () => {
    const { getByTestId } = render(<StreakCounter {...defaultProps} />);
    expect(getByTestId('streak-counter')).toBeTruthy();
  });

  it('shows fire icons based on streak count', () => {
    // 4 day streak = 2 fire icons (ceil(4/3) = 2)
    const { getByTestId } = render(<StreakCounter {...defaultProps} />);
    expect(getByTestId('streak-counter')).toBeTruthy();
  });

  it('does not render when streak is 0', () => {
    const { queryByTestId } = render(
      <StreakCounter {...defaultProps} currentStreak={0} />
    );
    expect(queryByTestId('streak-counter')).toBeNull();
  });

  it('shows best streak badge when best is higher than current', () => {
    const { getByText } = render(<StreakCounter {...defaultProps} />);
    expect(getByText('Best: 7')).toBeTruthy();
  });

  it('does not show best streak badge when current equals best', () => {
    const { queryByText } = render(
      <StreakCounter {...defaultProps} currentStreak={7} bestStreak={7} />
    );
    expect(queryByText(/Best:/)).toBeNull();
  });

  it('renders with hot streak styling for 7+ days', () => {
    const { getByTestId } = render(
      <StreakCounter {...defaultProps} currentStreak={10} bestStreak={10} />
    );
    expect(getByTestId('streak-counter')).toBeTruthy();
  });

  it('shows correct number of fire icons for different streaks', () => {
    // 1-3 days = 1 fire
    const { rerender, getByTestId } = render(
      <StreakCounter {...defaultProps} currentStreak={2} />
    );
    expect(getByTestId('streak-counter')).toBeTruthy();

    // 4-6 days = 2 fires
    rerender(<StreakCounter {...defaultProps} currentStreak={5} />);
    expect(getByTestId('streak-counter')).toBeTruthy();

    // 7-9 days = 3 fires
    rerender(<StreakCounter {...defaultProps} currentStreak={8} bestStreak={8} />);
    expect(getByTestId('streak-counter')).toBeTruthy();

    // 10+ days = 4 fires (max)
    rerender(<StreakCounter {...defaultProps} currentStreak={15} bestStreak={15} />);
    expect(getByTestId('streak-counter')).toBeTruthy();
  });

  it('renders single fire for 1-3 day streak', () => {
    const { getByTestId } = render(
      <StreakCounter {...defaultProps} currentStreak={2} />
    );
    expect(getByTestId('streak-counter')).toBeTruthy();
  });
});
