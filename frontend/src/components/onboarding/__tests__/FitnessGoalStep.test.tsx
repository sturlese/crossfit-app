import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { FitnessGoalStep } from '../FitnessGoalStep';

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
        'onboarding.fitnessGoal.title': "What's your main fitness goal?",
        'onboarding.fitnessGoal.subtitle': 'This helps us personalize your workout recommendations',
        'onboarding.fitnessGoal.endurance': 'Build Endurance',
        'onboarding.fitnessGoal.enduranceDesc': 'Improve cardiovascular capacity and stamina',
        'onboarding.fitnessGoal.strength': 'Gain Strength',
        'onboarding.fitnessGoal.strengthDesc': 'Build muscle and increase lifting capacity',
        'onboarding.fitnessGoal.fatLoss': 'Burn Fat',
        'onboarding.fitnessGoal.fatLossDesc': 'High intensity workouts to maximize calorie burn',
        'onboarding.fitnessGoal.maintenance': 'Stay Fit',
        'onboarding.fitnessGoal.maintenanceDesc': 'Maintain current fitness with balanced workouts',
      };
      return translations[key] || key;
    },
  }),
}));

describe('FitnessGoalStep', () => {
  const mockOnSelectGoal = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
      />
    );
    expect(getByText("What's your main fitness goal?")).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
      />
    );
    expect(getByText('This helps us personalize your workout recommendations')).toBeTruthy();
  });

  it('renders all four fitness goal options', () => {
    const { getByText } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
      />
    );

    expect(getByText('Build Endurance')).toBeTruthy();
    expect(getByText('Gain Strength')).toBeTruthy();
    expect(getByText('Burn Fat')).toBeTruthy();
    expect(getByText('Stay Fit')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-goal-step"
      />
    );
    expect(getByTestId('fitness-goal-step')).toBeTruthy();
  });

  it('calls onSelectGoal with endurance when endurance option is pressed', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const enduranceOption = getByTestId('option-endurance');
    fireEvent.press(enduranceOption);

    expect(mockOnSelectGoal).toHaveBeenCalledWith('endurance');
  });

  it('calls onSelectGoal with strength when strength option is pressed', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const strengthOption = getByTestId('option-strength');
    fireEvent.press(strengthOption);

    expect(mockOnSelectGoal).toHaveBeenCalledWith('strength');
  });

  it('calls onSelectGoal with fat_loss when fat loss option is pressed', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const fatLossOption = getByTestId('option-fat_loss');
    fireEvent.press(fatLossOption);

    expect(mockOnSelectGoal).toHaveBeenCalledWith('fat_loss');
  });

  it('calls onSelectGoal with maintenance when maintenance option is pressed', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const maintenanceOption = getByTestId('option-maintenance');
    fireEvent.press(maintenanceOption);

    expect(mockOnSelectGoal).toHaveBeenCalledWith('maintenance');
  });

  it('shows endurance option as selected when selectedGoal is endurance', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal="endurance"
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const enduranceOption = getByTestId('option-endurance');
    expect(enduranceOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows strength option as selected when selectedGoal is strength', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal="strength"
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const strengthOption = getByTestId('option-strength');
    expect(strengthOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows fat_loss option as selected when selectedGoal is fat_loss', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal="fat_loss"
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const fatLossOption = getByTestId('option-fat_loss');
    expect(fatLossOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows maintenance option as selected when selectedGoal is maintenance', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal="maintenance"
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const maintenanceOption = getByTestId('option-maintenance');
    expect(maintenanceOption.props.accessibilityState.selected).toBe(true);
  });

  it('has accessibility hints on options', () => {
    const { getByTestId } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
        testID="fitness-step"
      />
    );

    const enduranceOption = getByTestId('option-endurance');
    expect(enduranceOption.props.accessibilityHint).toBe('Improve cardiovascular capacity and stamina');
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <FitnessGoalStep
        selectedGoal={null}
        onSelectGoal={mockOnSelectGoal}
      />
    );
    expect(getByText("What's your main fitness goal?")).toBeTruthy();
  });
});
