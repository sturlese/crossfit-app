import { renderHook, act } from '@testing-library/react-native';

// Create mock functions
const mockPlaySound = jest.fn().mockResolvedValue(undefined);

// Mock the useSounds hook
jest.mock('../../../src/hooks/useSounds', () => ({
  useSounds: () => ({
    playSound: mockPlaySound,
    isSoundEnabled: true,
    toggleSound: jest.fn(),
    isInitialized: true,
  }),
}));

import { useWorkoutSounds } from '../../../src/hooks/useWorkoutSounds';

describe('useWorkoutSounds', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('EMOM minute countdown (5-4-3-2-1)', () => {
    const emomProps = {
      wodType: 'EMOM' as const,
      timeCap: 10, // 10 minutes = 600 seconds
      isRunning: true,
      isPaused: false,
    };

    it('should play minuteWarning at second 55 (5s before minute 2)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(55);
      });

      expect(mockPlaySound).toHaveBeenCalledWith('minuteWarning');
      expect(mockPlaySound).toHaveBeenCalledTimes(1);
    });

    it('should play minuteWarning at seconds 55, 56, 57, 58, 59 (countdown)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(56);
        result.current.handleTimeUpdate(57);
        result.current.handleTimeUpdate(58);
        result.current.handleTimeUpdate(59);
      });

      expect(mockPlaySound).toHaveBeenCalledTimes(5);
      expect(mockPlaySound).toHaveBeenNthCalledWith(1, 'minuteWarning');
      expect(mockPlaySound).toHaveBeenNthCalledWith(2, 'minuteWarning');
      expect(mockPlaySound).toHaveBeenNthCalledWith(3, 'minuteWarning');
      expect(mockPlaySound).toHaveBeenNthCalledWith(4, 'minuteWarning');
      expect(mockPlaySound).toHaveBeenNthCalledWith(5, 'minuteWarning');
    });

    it('should play minuteChange at 60 seconds (start of minute 2)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(60);
      });

      expect(mockPlaySound).toHaveBeenCalledWith('minuteChange');
      expect(mockPlaySound).toHaveBeenCalledTimes(1);
    });

    it('should play full countdown sequence before minute 2', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));
      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        for (let t = 55; t <= 60; t++) {
          result.current.handleTimeUpdate(t);
        }
      });

      expect(soundsPlayed).toEqual([
        'minuteWarning', // t=55
        'minuteWarning', // t=56
        'minuteWarning', // t=57
        'minuteWarning', // t=58
        'minuteWarning', // t=59
        'minuteChange',  // t=60
      ]);
    });

    it('should play countdown before minute 3 (115-120)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));
      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        for (let t = 115; t <= 120; t++) {
          result.current.handleTimeUpdate(t);
        }
      });

      expect(soundsPlayed).toEqual([
        'minuteWarning', // t=115
        'minuteWarning', // t=116
        'minuteWarning', // t=117
        'minuteWarning', // t=118
        'minuteWarning', // t=119
        'minuteChange',  // t=120
      ]);
    });

    it('should NOT play minuteChange at 0 (start of workout)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(0);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play sounds when paused', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        ...emomProps,
        isPaused: true,
      }));

      act(() => {
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(60);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play sounds when not running', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        ...emomProps,
        isRunning: false,
      }));

      act(() => {
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(60);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play same sound twice for same time', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(55);
      });

      expect(mockPlaySound).toHaveBeenCalledTimes(1);
    });

    it('should reset played sounds tracking', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(55);
      });

      expect(mockPlaySound).toHaveBeenCalledTimes(1);

      act(() => {
        result.current.resetSounds();
      });

      act(() => {
        result.current.handleTimeUpdate(55);
      });

      expect(mockPlaySound).toHaveBeenCalledTimes(2);
    });
  });

  describe('EMOM final countdown', () => {
    const emomProps = {
      wodType: 'EMOM' as const,
      timeCap: 10, // 10 minutes = 600 seconds
      isRunning: true,
      isPaused: false,
    };

    it('should play finalWarning countdown (595-599) and workoutComplete (600)', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));
      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        for (let t = 595; t <= 600; t++) {
          result.current.handleTimeUpdate(t);
        }
      });

      expect(soundsPlayed).toEqual([
        'finalWarning',    // t=595
        'finalWarning',    // t=596
        'finalWarning',    // t=597
        'finalWarning',    // t=598
        'finalWarning',    // t=599
        'workoutComplete', // t=600
      ]);
    });

    it('should play finalWarning instead of minuteWarning in last 5 seconds', () => {
      // With 10 min (600s), final countdown starts at 595
      // 595 % 60 = 55, which is also minuteWarning time
      // finalWarning should take priority
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(595);
      });

      expect(mockPlaySound).toHaveBeenCalledWith('finalWarning');
      expect(mockPlaySound).not.toHaveBeenCalledWith('minuteWarning');
    });

    it('should NOT play minuteChange at end time', () => {
      const { result } = renderHook(() => useWorkoutSounds(emomProps));

      act(() => {
        result.current.handleTimeUpdate(600);
      });

      // Should only play workoutComplete, not minuteChange
      expect(mockPlaySound).toHaveBeenCalledWith('workoutComplete');
      expect(mockPlaySound).not.toHaveBeenCalledWith('minuteChange');
    });
  });

  describe('AMRAP sounds', () => {
    const amrapProps = {
      wodType: 'AMRAP' as const,
      timeCap: 10, // 10 minutes = 600 seconds (counts down)
      isRunning: true,
      isPaused: false,
    };

    it('should play finalWarning countdown (5-4-3-2-1) and workoutComplete (0)', () => {
      const { result } = renderHook(() => useWorkoutSounds(amrapProps));
      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        // AMRAP counts down, so 5, 4, 3, 2, 1, 0
        result.current.handleTimeUpdate(5);
        result.current.handleTimeUpdate(4);
        result.current.handleTimeUpdate(3);
        result.current.handleTimeUpdate(2);
        result.current.handleTimeUpdate(1);
        result.current.handleTimeUpdate(0);
      });

      expect(soundsPlayed).toEqual([
        'finalWarning',    // t=5
        'finalWarning',    // t=4
        'finalWarning',    // t=3
        'finalWarning',    // t=2
        'finalWarning',    // t=1
        'workoutComplete', // t=0
      ]);
    });

    it('should NOT play minuteWarning for AMRAP', () => {
      const { result } = renderHook(() => useWorkoutSounds(amrapProps));

      // In AMRAP counting down, 55 is not a special time
      act(() => {
        result.current.handleTimeUpdate(55);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play minuteChange for AMRAP', () => {
      const { result } = renderHook(() => useWorkoutSounds(amrapProps));

      act(() => {
        result.current.handleTimeUpdate(60);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play sounds when paused', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        ...amrapProps,
        isPaused: true,
      }));

      act(() => {
        result.current.handleTimeUpdate(5);
        result.current.handleTimeUpdate(0);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should NOT play sounds when not running', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        ...amrapProps,
        isRunning: false,
      }));

      act(() => {
        result.current.handleTimeUpdate(5);
        result.current.handleTimeUpdate(0);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });
  });

  describe('For Time (no sounds)', () => {
    const forTimeProps = {
      wodType: 'For Time' as const,
      timeCap: undefined,
      isRunning: true,
      isPaused: false,
    };

    it('should NOT play any sounds for For Time', () => {
      const { result } = renderHook(() => useWorkoutSounds(forTimeProps));

      act(() => {
        result.current.handleTimeUpdate(0);
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(60);
        result.current.handleTimeUpdate(595);
        result.current.handleTimeUpdate(600);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });
  });

  describe('edge cases', () => {
    it('should handle EMOM with no timeCap gracefully', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        wodType: 'EMOM',
        timeCap: undefined,
        isRunning: true,
        isPaused: false,
      }));

      act(() => {
        result.current.handleTimeUpdate(55);
        result.current.handleTimeUpdate(60);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should handle AMRAP with no timeCap gracefully', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        wodType: 'AMRAP',
        timeCap: undefined,
        isRunning: true,
        isPaused: false,
      }));

      act(() => {
        result.current.handleTimeUpdate(5);
        result.current.handleTimeUpdate(0);
      });

      expect(mockPlaySound).not.toHaveBeenCalled();
    });

    it('should play correct sequence for full 3-minute EMOM workout simulation', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        wodType: 'EMOM',
        timeCap: 3, // 3 minutes = 180 seconds
        isRunning: true,
        isPaused: false,
      }));

      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        // Simulate time progression from 0 to 180
        for (let t = 0; t <= 180; t++) {
          result.current.handleTimeUpdate(t);
        }
      });

      // Expected sequence:
      // t=55-59: minuteWarning (5 times)
      // t=60: minuteChange
      // t=115-119: minuteWarning (5 times)
      // t=120: minuteChange
      // t=175-179: finalWarning (5 times) - NOT minuteWarning because it's final countdown
      // t=180: workoutComplete
      expect(soundsPlayed).toEqual([
        'minuteWarning',  // t=55
        'minuteWarning',  // t=56
        'minuteWarning',  // t=57
        'minuteWarning',  // t=58
        'minuteWarning',  // t=59
        'minuteChange',   // t=60
        'minuteWarning',  // t=115
        'minuteWarning',  // t=116
        'minuteWarning',  // t=117
        'minuteWarning',  // t=118
        'minuteWarning',  // t=119
        'minuteChange',   // t=120
        'finalWarning',   // t=175
        'finalWarning',   // t=176
        'finalWarning',   // t=177
        'finalWarning',   // t=178
        'finalWarning',   // t=179
        'workoutComplete' // t=180
      ]);
    });

    it('should handle short 1-minute EMOM (no minute change, just final)', () => {
      const { result } = renderHook(() => useWorkoutSounds({
        wodType: 'EMOM',
        timeCap: 1, // 1 minute = 60 seconds
        isRunning: true,
        isPaused: false,
      }));

      const soundsPlayed: string[] = [];
      mockPlaySound.mockImplementation((sound: string) => {
        soundsPlayed.push(sound);
        return Promise.resolve();
      });

      act(() => {
        for (let t = 0; t <= 60; t++) {
          result.current.handleTimeUpdate(t);
        }
      });

      // For 1-minute EMOM, final countdown starts at 55 (60-5)
      // So 55-59 are final countdown, not minute countdown
      expect(soundsPlayed).toEqual([
        'finalWarning',   // t=55
        'finalWarning',   // t=56
        'finalWarning',   // t=57
        'finalWarning',   // t=58
        'finalWarning',   // t=59
        'workoutComplete' // t=60
      ]);
    });
  });
});
