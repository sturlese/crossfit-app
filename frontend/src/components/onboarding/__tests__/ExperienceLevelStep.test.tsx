import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ExperienceLevelStep } from '../ExperienceLevelStep';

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
        'onboarding.experienceLevel.title': "What's your CrossFit experience?",
        'onboarding.experienceLevel.subtitle': 'This helps us tailor workout complexity to your level',
        'onboarding.experienceLevel.beginner': 'Beginner',
        'onboarding.experienceLevel.beginnerDesc': 'New to CrossFit or functional training',
        'onboarding.experienceLevel.intermediate': 'Intermediate',
        'onboarding.experienceLevel.intermediateDesc': 'Familiar with most movements and techniques',
        'onboarding.experienceLevel.advanced': 'Advanced',
        'onboarding.experienceLevel.advancedDesc': 'Experienced with complex movements and high intensity',
      };
      return translations[key] || key;
    },
  }),
}));

describe('ExperienceLevelStep', () => {
  const mockOnSelectLevel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
      />
    );
    expect(getByText("What's your CrossFit experience?")).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
      />
    );
    expect(getByText('This helps us tailor workout complexity to your level')).toBeTruthy();
  });

  it('renders all three experience level options', () => {
    const { getByText } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
      />
    );

    expect(getByText('Beginner')).toBeTruthy();
    expect(getByText('Intermediate')).toBeTruthy();
    expect(getByText('Advanced')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
        testID="experience-level-step"
      />
    );
    expect(getByTestId('experience-level-step')).toBeTruthy();
  });

  it('calls onSelectLevel with beginner when beginner option is pressed', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const beginnerOption = getByTestId('option-beginner');
    fireEvent.press(beginnerOption);

    expect(mockOnSelectLevel).toHaveBeenCalledWith('beginner');
  });

  it('calls onSelectLevel with intermediate when intermediate option is pressed', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const intermediateOption = getByTestId('option-intermediate');
    fireEvent.press(intermediateOption);

    expect(mockOnSelectLevel).toHaveBeenCalledWith('intermediate');
  });

  it('calls onSelectLevel with advanced when advanced option is pressed', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const advancedOption = getByTestId('option-advanced');
    fireEvent.press(advancedOption);

    expect(mockOnSelectLevel).toHaveBeenCalledWith('advanced');
  });

  it('shows beginner option as selected when selectedLevel is beginner', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel="beginner"
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const beginnerOption = getByTestId('option-beginner');
    expect(beginnerOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows intermediate option as selected when selectedLevel is intermediate', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel="intermediate"
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const intermediateOption = getByTestId('option-intermediate');
    expect(intermediateOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows advanced option as selected when selectedLevel is advanced', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel="advanced"
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const advancedOption = getByTestId('option-advanced');
    expect(advancedOption.props.accessibilityState.selected).toBe(true);
  });

  it('has accessibility hints on options', () => {
    const { getByTestId } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
        testID="experience-step"
      />
    );

    const beginnerOption = getByTestId('option-beginner');
    expect(beginnerOption.props.accessibilityHint).toBe('New to CrossFit or functional training');
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <ExperienceLevelStep
        selectedLevel={null}
        onSelectLevel={mockOnSelectLevel}
      />
    );
    expect(getByText("What's your CrossFit experience?")).toBeTruthy();
  });
});
