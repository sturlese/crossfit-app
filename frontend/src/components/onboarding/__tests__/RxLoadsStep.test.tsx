import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { RxLoadsStep } from '../RxLoadsStep';

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => {
  const React = require('react');
  const MockIcon = (props: any) => React.createElement('Text', { testID: 'icon-material' }, props.name || '');
  MockIcon.displayName = 'MaterialCommunityIcons';
  return MockIcon;
});

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'onboarding.rxLoads.title': 'Which Rx loads do you prefer?',
        'onboarding.rxLoads.subtitle': 'This affects the suggested weights in your workouts',
        'onboarding.rxLoads.male': 'Male Rx',
        'onboarding.rxLoads.female': 'Female Rx',
        'onboarding.rxLoads.maleHint': 'Standard CrossFit prescribed weights for men',
        'onboarding.rxLoads.femaleHint': 'Standard CrossFit prescribed weights for women',
        'onboarding.rxLoads.infoText': 'Rx (prescribed) loads are the standard weights used in CrossFit competitions.',
      };
      return translations[key] || key;
    },
  }),
}));

describe('RxLoadsStep', () => {
  const mockOnSelectRx = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
      />
    );
    expect(getByText('Which Rx loads do you prefer?')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
      />
    );
    expect(getByText('This affects the suggested weights in your workouts')).toBeTruthy();
  });

  it('renders both rx options', () => {
    const { getByText } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
      />
    );

    expect(getByText('Male Rx')).toBeTruthy();
    expect(getByText('Female Rx')).toBeTruthy();
  });

  it('renders info text', () => {
    const { getByText } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
      />
    );

    expect(getByText('Rx (prescribed) loads are the standard weights used in CrossFit competitions.')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
        testID="rx-loads-step"
      />
    );
    expect(getByTestId('rx-loads-step')).toBeTruthy();
  });

  it('calls onSelectRx with M when male option is pressed', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
        testID="rx-step"
      />
    );

    const maleOption = getByTestId('option-male');
    fireEvent.press(maleOption);

    expect(mockOnSelectRx).toHaveBeenCalledWith('M');
  });

  it('calls onSelectRx with F when female option is pressed', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
        testID="rx-step"
      />
    );

    const femaleOption = getByTestId('option-female');
    fireEvent.press(femaleOption);

    expect(mockOnSelectRx).toHaveBeenCalledWith('F');
  });

  it('shows male option as selected when selectedRx is M', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx="M"
        onSelectRx={mockOnSelectRx}
        testID="rx-step"
      />
    );

    const maleOption = getByTestId('option-male');
    expect(maleOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows female option as selected when selectedRx is F', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx="F"
        onSelectRx={mockOnSelectRx}
        testID="rx-step"
      />
    );

    const femaleOption = getByTestId('option-female');
    expect(femaleOption.props.accessibilityState.selected).toBe(true);
  });

  it('has accessibility hints on options', () => {
    const { getByTestId } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
        testID="rx-step"
      />
    );

    const maleOption = getByTestId('option-male');
    expect(maleOption.props.accessibilityHint).toBe('Standard CrossFit prescribed weights for men');

    const femaleOption = getByTestId('option-female');
    expect(femaleOption.props.accessibilityHint).toBe('Standard CrossFit prescribed weights for women');
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <RxLoadsStep
        selectedRx={null}
        onSelectRx={mockOnSelectRx}
      />
    );
    expect(getByText('Which Rx loads do you prefer?')).toBeTruthy();
  });
});
