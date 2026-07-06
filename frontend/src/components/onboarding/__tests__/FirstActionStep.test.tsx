import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { FirstActionStep, FirstAction } from '../FirstActionStep';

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
        'onboarding.firstAction.title': 'What would you like to do first?',
        'onboarding.firstAction.subtitle': 'Choose how you want to start your journey',
        'onboarding.firstAction.hint': 'You can always change your mind later',
        'onboarding.firstAction.generate.title': 'Generate a WOD',
        'onboarding.firstAction.generate.description': 'Let AI create a workout for you',
        'onboarding.firstAction.create.title': 'Create My Own',
        'onboarding.firstAction.create.description': 'Build a custom workout from scratch',
        'onboarding.firstAction.explore.title': 'Just Explore',
        'onboarding.firstAction.explore.description': 'Look around and get familiar',
      };
      return translations[key] || key;
    },
  }),
}));

describe('FirstActionStep', () => {
  const mockOnSelectAction = jest.fn();

  beforeEach(() => {
    mockOnSelectAction.mockClear();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('What would you like to do first?')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('Choose how you want to start your journey')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} testID="first-action" />
    );
    expect(getByTestId('first-action')).toBeTruthy();
  });

  it('renders hint text', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('You can always change your mind later')).toBeTruthy();
  });

  it('renders all three action options', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByTestId('action-generate')).toBeTruthy();
    expect(getByTestId('action-create')).toBeTruthy();
    expect(getByTestId('action-explore')).toBeTruthy();
  });

  it('renders generate option with correct content', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('Generate a WOD')).toBeTruthy();
    expect(getByText('Let AI create a workout for you')).toBeTruthy();
  });

  it('renders create option with correct content', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('Create My Own')).toBeTruthy();
    expect(getByText('Build a custom workout from scratch')).toBeTruthy();
  });

  it('renders explore option with correct content', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('Just Explore')).toBeTruthy();
    expect(getByText('Look around and get familiar')).toBeTruthy();
  });

  it('calls onSelectAction when generate option is pressed', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    fireEvent.press(getByTestId('action-generate'));
    expect(mockOnSelectAction).toHaveBeenCalledWith('generate');
  });

  it('calls onSelectAction when create option is pressed', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    fireEvent.press(getByTestId('action-create'));
    expect(mockOnSelectAction).toHaveBeenCalledWith('create');
  });

  it('calls onSelectAction when explore option is pressed', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    fireEvent.press(getByTestId('action-explore'));
    expect(mockOnSelectAction).toHaveBeenCalledWith('explore');
  });

  it('shows generate option as selected when selectedAction is generate', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction="generate" onSelectAction={mockOnSelectAction} />
    );
    const generateOption = getByTestId('action-generate');
    expect(generateOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows create option as selected when selectedAction is create', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction="create" onSelectAction={mockOnSelectAction} />
    );
    const createOption = getByTestId('action-create');
    expect(createOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows explore option as selected when selectedAction is explore', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction="explore" onSelectAction={mockOnSelectAction} />
    );
    const exploreOption = getByTestId('action-explore');
    expect(exploreOption.props.accessibilityState.selected).toBe(true);
  });

  it('options have correct accessibility role', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    const generateOption = getByTestId('action-generate');
    expect(generateOption.props.accessibilityRole).toBe('radio');
  });

  it('options have accessibility labels', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    const generateOption = getByTestId('action-generate');
    expect(generateOption.props.accessibilityLabel).toBeTruthy();
  });

  it('unselected options have accessibilityState.selected as false', () => {
    const { getByTestId } = render(
      <FirstActionStep selectedAction="generate" onSelectAction={mockOnSelectAction} />
    );
    const createOption = getByTestId('action-create');
    const exploreOption = getByTestId('action-explore');
    expect(createOption.props.accessibilityState.selected).toBe(false);
    expect(exploreOption.props.accessibilityState.selected).toBe(false);
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <FirstActionStep selectedAction={null} onSelectAction={mockOnSelectAction} />
    );
    expect(getByText('What would you like to do first?')).toBeTruthy();
  });
});
