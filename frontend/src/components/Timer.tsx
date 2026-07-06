import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { WodType } from '../types';

interface TimerProps {
  type: WodType;
  timeCap?: number;
  onTimeUpdate?: (time: number) => void;
  isRunning: boolean;
  isPaused: boolean;
}

export const Timer: React.FC<TimerProps> = React.memo(({
  type,
  timeCap,
  onTimeUpdate,
  isRunning,
  isPaused,
}) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const appStateSubscriptionRef = useRef<any>(null);
  
  // Memoize computed values
  const { isAMRAP, isEMOM, isForTime, totalSeconds, initialTime } = useMemo(() => {
    const computedIsAMRAP = type === 'AMRAP';
    const computedIsEMOM = type === 'EMOM';
    const computedIsForTime = type === 'For Time';
    const computedTotalSeconds = (timeCap || 0) * 60;
    const computedInitialTime = computedIsAMRAP && timeCap ? computedTotalSeconds : 0;
    
    return {
      isAMRAP: computedIsAMRAP,
      isEMOM: computedIsEMOM,
      isForTime: computedIsForTime,
      totalSeconds: computedTotalSeconds,
      initialTime: computedInitialTime
    };
  }, [type, timeCap]);

  const [, setTime] = useState(initialTime);
  const [lastBackgroundTime, setLastBackgroundTime] = useState<number | null>(null);

  // Memoize callback functions
  const handleTimeUpdate = useCallback((newTime: number) => {
    if (onTimeUpdate) {
      setTimeout(() => onTimeUpdate(newTime), 0);
    }
  }, [onTimeUpdate]);

  // Only reset the time if the type or the timeCap changes
  useEffect(() => {
    setTime(initialTime);
  }, [initialTime]);

  // Handle changes in the app state
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active' && lastBackgroundTime && isRunning && !isPaused) {
        const currentTime = Date.now();
        const timeInBackground = Math.floor((currentTime - lastBackgroundTime) / 1000);
        
        if (timeInBackground > 0) {
          setTime((prevTime) => {
            let newTime: number;
            if (isAMRAP) {
              newTime = Math.max(prevTime - timeInBackground, 0);
            } else {
              newTime = prevTime + timeInBackground;
              if (isEMOM && timeCap && newTime >= totalSeconds) {
                newTime = totalSeconds;
              }
            }
            handleTimeUpdate(newTime);
            return newTime;
          });
        }
        setLastBackgroundTime(null);
      } else if (nextAppState === 'background') {
        setLastBackgroundTime(Date.now());
      }
    };

    appStateSubscriptionRef.current = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (appStateSubscriptionRef.current) {
        appStateSubscriptionRef.current.remove();
        appStateSubscriptionRef.current = null;
      }
    };
  }, [isRunning, isPaused, isAMRAP, isEMOM, timeCap, totalSeconds, handleTimeUpdate, lastBackgroundTime]);

  // Normal timer when the app is active
  useEffect(() => {
    const clearCurrentInterval = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    clearCurrentInterval();

    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          let newTime: number;
          if (isAMRAP && timeCap) {
            newTime = Math.max(prevTime - 1, 0);
            if (newTime === 0) {
              clearCurrentInterval();
            }
          } else if (isEMOM && timeCap) {
            newTime = prevTime + 1;
            if (newTime >= totalSeconds) {
              clearCurrentInterval();
              newTime = totalSeconds;
            }
          } else {
            newTime = prevTime + 1;
          }
          handleTimeUpdate(newTime);
          return newTime;
        });
      }, 1000);
    }

    return clearCurrentInterval;
  }, [isRunning, isPaused, isAMRAP, isEMOM, timeCap, totalSeconds, handleTimeUpdate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (appStateSubscriptionRef.current) {
        appStateSubscriptionRef.current.remove();
      }
    };
  }, []);

  // Don't render anything visual
  return null;
});

Timer.displayName = 'Timer'; 