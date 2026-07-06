import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ViewToggle } from '../../../../src/components/history/ViewToggle';

// Mock dependencies
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

describe('ViewToggle', () => {
  const defaultProps = {
    view: 'calendar' as const,
    onViewChange: jest.fn(),
    testID: 'view-toggle',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with calendar view', () => {
    const { getByTestId } = render(
      <ViewToggle {...defaultProps} />
    );

    expect(getByTestId('view-toggle')).toBeTruthy();
    expect(getByTestId('view-toggle-calendar')).toBeTruthy();
    expect(getByTestId('view-toggle-list')).toBeTruthy();
  });

  it('renders correctly with list view', () => {
    const { getByTestId } = render(
      <ViewToggle {...defaultProps} view="list" />
    );

    expect(getByTestId('view-toggle')).toBeTruthy();
  });

  it('calls onViewChange when switching to list view', () => {
    const onViewChange = jest.fn();
    const { getByTestId } = render(
      <ViewToggle {...defaultProps} onViewChange={onViewChange} />
    );

    fireEvent.press(getByTestId('view-toggle-list'));

    expect(onViewChange).toHaveBeenCalledWith('list');
  });

  it('calls onViewChange when switching to calendar view', () => {
    const onViewChange = jest.fn();
    const { getByTestId } = render(
      <ViewToggle {...defaultProps} view="list" onViewChange={onViewChange} />
    );

    fireEvent.press(getByTestId('view-toggle-calendar'));

    expect(onViewChange).toHaveBeenCalledWith('calendar');
  });

  it('does not call onViewChange when pressing already selected view', () => {
    const onViewChange = jest.fn();
    const { getByTestId } = render(
      <ViewToggle {...defaultProps} onViewChange={onViewChange} />
    );

    fireEvent.press(getByTestId('view-toggle-calendar'));

    expect(onViewChange).not.toHaveBeenCalled();
  });
});
