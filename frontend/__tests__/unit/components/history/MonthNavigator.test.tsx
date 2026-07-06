import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { MonthNavigator } from '../../../../src/components/history/MonthNavigator';

// Mock dependencies
jest.mock('../../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'history.calendar.today': 'Today',
        'history.calendar.months.january': 'January',
        'history.calendar.months.february': 'February',
        'history.calendar.months.march': 'March',
        'history.calendar.months.april': 'April',
        'history.calendar.months.may': 'May',
        'history.calendar.months.june': 'June',
        'history.calendar.months.july': 'July',
        'history.calendar.months.august': 'August',
        'history.calendar.months.september': 'September',
        'history.calendar.months.october': 'October',
        'history.calendar.months.november': 'November',
        'history.calendar.months.december': 'December',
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

describe('MonthNavigator', () => {
  const defaultProps = {
    currentMonth: new Date(2024, 0, 15), // January 15, 2024
    onMonthChange: jest.fn(),
    testID: 'month-navigator',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock current date to be February 2024 for testing
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2024, 1, 15)); // February 15, 2024
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly with current month', () => {
    const { getByTestId, getByText } = render(
      <MonthNavigator {...defaultProps} />
    );

    expect(getByTestId('month-navigator')).toBeTruthy();
    expect(getByText('January')).toBeTruthy();
  });

  it('navigates to previous month when left button pressed', () => {
    const onMonthChange = jest.fn();
    const { getByTestId } = render(
      <MonthNavigator {...defaultProps} onMonthChange={onMonthChange} />
    );

    fireEvent.press(getByTestId('month-navigator-prev'));

    expect(onMonthChange).toHaveBeenCalled();
    const calledWith = onMonthChange.mock.calls[0][0];
    expect(calledWith.getMonth()).toBe(11); // December
    expect(calledWith.getFullYear()).toBe(2023);
  });

  it('navigates to next month when right button pressed', () => {
    const onMonthChange = jest.fn();
    const { getByTestId } = render(
      <MonthNavigator {...defaultProps} onMonthChange={onMonthChange} />
    );

    fireEvent.press(getByTestId('month-navigator-next'));

    expect(onMonthChange).toHaveBeenCalled();
    const calledWith = onMonthChange.mock.calls[0][0];
    expect(calledWith.getMonth()).toBe(1); // February
  });

  it('disables next button when viewing current month', () => {
    const onMonthChange = jest.fn();
    // Set current month to February 2024 (same as mocked system time)
    const { getByTestId } = render(
      <MonthNavigator
        {...defaultProps}
        currentMonth={new Date(2024, 1, 15)}
        onMonthChange={onMonthChange}
      />
    );

    fireEvent.press(getByTestId('month-navigator-next'));

    // Should not call onMonthChange since we're at current month
    expect(onMonthChange).not.toHaveBeenCalled();
  });

  it('shows year when not current year', () => {
    jest.setSystemTime(new Date(2025, 0, 15)); // January 2025
    const { getByText } = render(
      <MonthNavigator {...defaultProps} currentMonth={new Date(2024, 0, 15)} />
    );

    expect(getByText(/2024/)).toBeTruthy();
  });

  it('shows Today badge when viewing current month', () => {
    const { getByText } = render(
      <MonthNavigator
        {...defaultProps}
        currentMonth={new Date(2024, 1, 15)} // February 2024 (same as mocked time)
      />
    );

    expect(getByText('Today')).toBeTruthy();
  });
});
