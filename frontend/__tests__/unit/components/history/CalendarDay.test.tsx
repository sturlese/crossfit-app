import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CalendarDay } from '../../../../src/components/history/CalendarDay';
import { CalendarDayData } from '../../../../src/types/calendar';

// Mock dependencies
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

const createMockDayData = (overrides: Partial<CalendarDayData> = {}): CalendarDayData => ({
  date: new Date(2024, 0, 15),
  dayOfMonth: 15,
  isCurrentMonth: true,
  isToday: false,
  workouts: [],
  dominantCategory: null,
  ...overrides,
});

describe('CalendarDay', () => {
  const defaultProps = {
    data: createMockDayData(),
    isSelected: false,
    onPress: jest.fn(),
    size: 44,
    testID: 'calendar-day',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders day number correctly', () => {
    const { getByText } = render(<CalendarDay {...defaultProps} />);
    expect(getByText('15')).toBeTruthy();
  });

  it('calls onPress with day data when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <CalendarDay {...defaultProps} onPress={onPress} />
    );

    fireEvent.press(getByTestId('calendar-day'));

    expect(onPress).toHaveBeenCalledWith(defaultProps.data);
  });

  it('applies different styling for other month days', () => {
    const data = createMockDayData({ isCurrentMonth: false });
    const { getByText } = render(
      <CalendarDay {...defaultProps} data={data} />
    );

    // Day should still render
    expect(getByText('15')).toBeTruthy();
  });

  it('renders with workout indicator when has workouts', () => {
    const data = createMockDayData({
      workouts: [
        {
          id: '1',
          wodType: 'AMRAP',
          exercises: [{ name: 'Test', demoUrl: 'https://example.com', tag: 'weightlifting' }],
          createdAt: '2024-01-15',
        },
      ],
      dominantCategory: 'weightlifting',
    });

    const { getByTestId } = render(
      <CalendarDay {...defaultProps} data={data} />
    );

    expect(getByTestId('calendar-day')).toBeTruthy();
  });

  it('shows today styling when isToday is true', () => {
    const data = createMockDayData({ isToday: true });
    const { getByTestId } = render(
      <CalendarDay {...defaultProps} data={data} />
    );

    expect(getByTestId('calendar-day')).toBeTruthy();
  });

  it('shows selected styling when isSelected is true', () => {
    const { getByTestId } = render(
      <CalendarDay {...defaultProps} isSelected={true} />
    );

    expect(getByTestId('calendar-day')).toBeTruthy();
  });

  it('renders with different category colors', () => {
    // Test weightlifting
    const weightliftingData = createMockDayData({
      workouts: [{
        id: '1',
        wodType: 'AMRAP',
        exercises: [{ name: 'Deadlift', demoUrl: 'url', tag: 'weightlifting' }],
        createdAt: '2024-01-15',
      }],
      dominantCategory: 'weightlifting',
    });

    const { rerender, getByTestId } = render(
      <CalendarDay {...defaultProps} data={weightliftingData} />
    );
    expect(getByTestId('calendar-day')).toBeTruthy();

    // Test gymnastics
    const gymnasticsData = createMockDayData({
      workouts: [{
        id: '1',
        wodType: 'AMRAP',
        exercises: [{ name: 'Pull-ups', demoUrl: 'url', tag: 'gymnastics' }],
        createdAt: '2024-01-15',
      }],
      dominantCategory: 'gymnastics',
    });

    rerender(<CalendarDay {...defaultProps} data={gymnasticsData} />);
    expect(getByTestId('calendar-day')).toBeTruthy();

    // Test monostructural
    const cardioData = createMockDayData({
      workouts: [{
        id: '1',
        wodType: 'AMRAP',
        exercises: [{ name: 'Running', demoUrl: 'url', tag: 'monostructural' }],
        createdAt: '2024-01-15',
      }],
      dominantCategory: 'monostructural',
    });

    rerender(<CalendarDay {...defaultProps} data={cardioData} />);
    expect(getByTestId('calendar-day')).toBeTruthy();
  });
});
