import { useRef, useCallback } from 'react';
import { useSounds } from './useSounds';
import { WodType } from '../types';
import { createLogger } from '../services/logging';

const log = createLogger('WorkoutSounds');

interface UseWorkoutSoundsProps {
  wodType: WodType;
  timeCap?: number;
  isRunning: boolean;
  isPaused: boolean;
}

interface UseWorkoutSoundsResult {
  /**
   * Call this on every time update to trigger appropriate sounds
   */
  handleTimeUpdate: (currentTime: number) => void;
  /**
   * Reset sound tracking (call when workout restarts)
   */
  resetSounds: () => void;
}

/**
 * Hook to handle workout sounds for EMOM and AMRAP
 *
 * EMOM (counts up from 0 to timeCap*60):
 * - minuteWarning: countdown 5-4-3-2-1 before each minute change (t%60 = 55,56,57,58,59)
 * - minuteChange: at each minute change (t%60 = 0 && t > 0)
 * - finalWarning: countdown 5-4-3-2-1 before end (different sound than minute warning)
 * - workoutComplete: at end
 *
 * AMRAP (counts down from timeCap*60 to 0):
 * - finalWarning: countdown when time = 5,4,3,2,1
 * - workoutComplete: when time = 0
 */
export function useWorkoutSounds({
  wodType,
  timeCap,
  isRunning,
  isPaused,
}: UseWorkoutSoundsProps): UseWorkoutSoundsResult {
  const { playSound } = useSounds();

  // Track which sounds have been played to avoid duplicates
  const playedSoundsRef = useRef<Set<string>>(new Set());
  const lastTimeRef = useRef<number | null>(null);

  const totalSeconds = (timeCap || 0) * 60;
  const isEMOM = wodType === 'EMOM';
  const isAMRAP = wodType === 'AMRAP';

  const resetSounds = useCallback(() => {
    playedSoundsRef.current.clear();
    lastTimeRef.current = null;
  }, []);

  const handleTimeUpdate = useCallback((currentTime: number) => {
    // Don't play sounds if not running or paused
    if (!isRunning || isPaused) {
      return;
    }

    // Avoid playing sounds for the same time twice
    if (lastTimeRef.current === currentTime) {
      return;
    }
    lastTimeRef.current = currentTime;

    // Generate unique key for this sound event
    const getSoundKey = (sound: string, time: number) => `${sound}-${time}`;

    // Helper to play sound only once
    const playSoundOnce = (sound: 'minuteWarning' | 'minuteChange' | 'finalWarning' | 'workoutComplete', time: number) => {
      const key = getSoundKey(sound, time);
      if (!playedSoundsRef.current.has(key)) {
        playedSoundsRef.current.add(key);
        log.debug(`Playing ${sound} at time=${time}`);
        playSound(sound);
      }
    };

    if (isEMOM && timeCap) {
      // EMOM: counts up from 0 to totalSeconds
      const secondsIntoMinute = currentTime % 60;
      const finalCountdownStart = totalSeconds - 5;

      // Check if we're in the final 5 seconds of the workout
      const isInFinalCountdown = currentTime >= finalCountdownStart && currentTime < totalSeconds;

      // Final countdown: 5-4-3-2-1 before end (takes priority over minute countdown)
      if (isInFinalCountdown) {
        playSoundOnce('finalWarning', currentTime);
        return;
      }

      // Workout complete
      if (currentTime >= totalSeconds) {
        playSoundOnce('workoutComplete', totalSeconds);
        return;
      }

      // Minute countdown: 5-4-3-2-1 before minute change (seconds 55, 56, 57, 58, 59)
      if (secondsIntoMinute >= 55 && secondsIntoMinute <= 59) {
        playSoundOnce('minuteWarning', currentTime);
        return;
      }

      // Minute change: at the start of each new minute (except first and last)
      if (secondsIntoMinute === 0 && currentTime > 0 && currentTime < totalSeconds) {
        playSoundOnce('minuteChange', currentTime);
        return;
      }
    }

    if (isAMRAP && timeCap) {
      // AMRAP: counts down from totalSeconds to 0

      // Final countdown: 5-4-3-2-1 before end
      if (currentTime >= 1 && currentTime <= 5) {
        playSoundOnce('finalWarning', currentTime);
        return;
      }

      // Workout complete
      if (currentTime === 0) {
        playSoundOnce('workoutComplete', currentTime);
        return;
      }
    }
  }, [isRunning, isPaused, isEMOM, isAMRAP, timeCap, totalSeconds, playSound, wodType]);

  return {
    handleTimeUpdate,
    resetSounds,
  };
}
