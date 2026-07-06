import React from 'react';
import { render, act } from '@testing-library/react-native';
import { Timer } from '../Timer';

// Mock AppState
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.useFakeTimers();

describe('Timer Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('renders without crashing (returns null)', () => {
    const { toJSON } = render(
      <Timer type="AMRAP" isRunning={false} isPaused={false} />
    );
    // Timer returns null, so toJSON should be null
    expect(toJSON()).toBeNull();
  });

  it('calls onTimeUpdate when running (For Time - counts up)', () => {
    const onTimeUpdate = jest.fn();
    render(
      <Timer
        type="For Time"
        isRunning={true}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    // Advance timer by 3 seconds
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    // onTimeUpdate should have been called (uses setTimeout internally)
    expect(onTimeUpdate).toHaveBeenCalled();
  });

  it('does not update time when not running', () => {
    const onTimeUpdate = jest.fn();
    render(
      <Timer
        type="For Time"
        isRunning={false}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(onTimeUpdate).not.toHaveBeenCalled();
  });

  it('does not update time when paused', () => {
    const onTimeUpdate = jest.fn();
    render(
      <Timer
        type="For Time"
        isRunning={true}
        isPaused={true}
        onTimeUpdate={onTimeUpdate}
      />
    );

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(onTimeUpdate).not.toHaveBeenCalled();
  });

  it('stops calling onTimeUpdate when isRunning changes to false', () => {
    const onTimeUpdate = jest.fn();
    const { rerender } = render(
      <Timer
        type="For Time"
        isRunning={true}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    // Run for 2 seconds
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    const callsBeforeStop = onTimeUpdate.mock.calls.length;

    // Stop the timer
    rerender(
      <Timer
        type="For Time"
        isRunning={false}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    // Clear any pending timers from the rerender
    act(() => {
      jest.advanceTimersByTime(0);
    });

    const callsAfterStop = onTimeUpdate.mock.calls.length;

    // Now advance more time - should not increase calls
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    // Should not have more calls after stopping (allowing for at most 1 extra call from cleanup)
    expect(onTimeUpdate.mock.calls.length).toBeLessThanOrEqual(callsAfterStop);
  });

  it('handles AMRAP type with timeCap (starts counting down)', () => {
    const onTimeUpdate = jest.fn();
    render(
      <Timer
        type="AMRAP"
        timeCap={1} // 1 minute = 60 seconds, starts at 60 and counts down
        isRunning={true}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    // Advance by 2 seconds
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    // Should have been called with decreasing values (59, 58...)
    expect(onTimeUpdate).toHaveBeenCalled();
    // First call should be 59 (60 - 1)
    expect(onTimeUpdate.mock.calls[0][0]).toBe(59);
  });

  it('handles EMOM type with timeCap', () => {
    const onTimeUpdate = jest.fn();
    render(
      <Timer
        type="EMOM"
        timeCap={1}
        isRunning={true}
        isPaused={false}
        onTimeUpdate={onTimeUpdate}
      />
    );

    // Advance by 2 seconds
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    // Should have been called with increasing values
    expect(onTimeUpdate).toHaveBeenCalled();
    expect(onTimeUpdate.mock.calls[0][0]).toBe(1);
  });
});
