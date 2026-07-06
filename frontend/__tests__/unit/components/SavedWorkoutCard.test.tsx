import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SavedWorkoutCard } from '../../../src/components/SavedWorkoutCard';
import { CustomWorkout, CustomWorkoutExercise } from '../../../src/types/customWorkout';

// Mock I18n context
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string, params?: any) => {
      if (key === 'myWods.daysAgo') return `${params?.count} days ago`;
      if (key === 'myWods.weeksAgo') return `${params?.count} weeks ago`;
      if (key === 'myWods.monthsAgo') return `${params?.count} months ago`;
      if (key === 'history.reps') return 'reps';
      if (key === 'history.rounds') return 'rounds';
      return key;
    },
  }),
}));

describe('SavedWorkoutCard', () => {
  const mockOnPress = jest.fn();
  const mockOnMenuPress = jest.fn();

  const createMockExercise = (overrides?: Partial<CustomWorkoutExercise>): CustomWorkoutExercise => ({
    id: 'exercise-1',
    workoutId: 'workout-1',
    exerciseName: 'Back Squat',
    exerciseTag: 'weightlifting',
    orderIndex: 0,
    reps: 10,
    weight: 60,
    unit: 'kg',
    value: null,
    metric: null,
    demoUrl: null,
    ...overrides,
  });

  const createMockWorkout = (overrides?: Partial<CustomWorkout>): CustomWorkout => ({
    id: 'workout-1',
    userId: 'user-1',
    name: 'Test Workout',
    wodType: 'AMRAP',
    timeCap: 15,
    rounds: null,
    exerciseCount: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    lastUsedAt: null,
    exercises: [
      createMockExercise(),
      createMockExercise({ id: 'exercise-2', exerciseName: 'Pull-ups', reps: 15, weight: null }),
    ],
    ...overrides,
  } as CustomWorkout);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render workout name', () => {
    const workout = createMockWorkout();
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('Test Workout')).toBeTruthy();
  });

  it('should render AMRAP type badge', () => {
    const workout = createMockWorkout();
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('AMRAP')).toBeTruthy();
  });

  it('should render EMOM type badge', () => {
    const workout = { ...createMockWorkout(), wodType: 'EMOM' } as CustomWorkout;
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('EMOM')).toBeTruthy();
  });

  it('should render FOR TIME type badge', () => {
    const workout = { ...createMockWorkout(), wodType: 'For Time' } as CustomWorkout;
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('FOR TIME')).toBeTruthy();
  });

  it('should render time cap for AMRAP workout', () => {
    const workout = createMockWorkout();
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('15 min')).toBeTruthy();
  });

  it('should render rounds for For Time workout', () => {
    const workout = { ...createMockWorkout(), wodType: 'For Time', rounds: 5 } as CustomWorkout;
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('5 workoutBuilder.rounds')).toBeTruthy();
  });

  it('should render exercise names', () => {
    const workout = createMockWorkout();
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('Back Squat')).toBeTruthy();
    expect(getByText('Pull-ups')).toBeTruthy();
  });

  it('should render exercise details with colors', () => {
    const workout = createMockWorkout({
      exercises: [
        createMockExercise({ reps: 10, weight: 60, unit: 'kg' }),
      ],
    });
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('60 kg')).toBeTruthy();
    expect(getByText('10 reps')).toBeTruthy();
  });

  it('should render metric exercises (calories/distance)', () => {
    const workout = createMockWorkout({
      exercises: [
        createMockExercise({
          exerciseName: 'Rowing',
          exerciseTag: 'monostructural',
          reps: null,
          weight: null,
          value: 20,
          metric: 'cal',
        }),
      ],
    });
    const { getByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getByText('Rowing')).toBeTruthy();
    expect(getByText('20 cal')).toBeTruthy();
  });

  it('should call onPress when card is pressed', () => {
    const workout = createMockWorkout();
    const { getByTestId } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
        testID="workout-card"
      />
    );

    fireEvent.press(getByTestId('workout-card'));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  it('should call onMenuPress when menu button is pressed', () => {
    const workout = createMockWorkout();
    const { getByTestId } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
        testID="workout-card"
      />
    );

    fireEvent.press(getByTestId('workout-card-menu'));
    expect(mockOnMenuPress).toHaveBeenCalledTimes(1);
  });

  it('should show unnamed workout fallback when name is null', () => {
    const workout = createMockWorkout({ name: null });
    const { getAllByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    expect(getAllByText('myWods.unnamedWorkout').length).toBeGreaterThan(0);
  });

  it('should render rounds text for For Time workouts', () => {
    const workout = createMockWorkout({
      wodType: 'For Time',
      rounds: 3,
      timeCap: null,
    });
    const { getAllByText } = render(
      <SavedWorkoutCard
        workout={workout}
        onPress={mockOnPress}
        onMenuPress={mockOnMenuPress}
      />
    );

    // Should appear in header and in exercise list
    expect(getAllByText(/3.*rounds|rounds.*3/i).length).toBeGreaterThan(0);
  });
});
