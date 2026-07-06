import { useEffect, useRef, useCallback, useState } from 'react';
import { getSoundService } from '../services/sound/SoundService';
import { SoundType } from '../services/sound/ISoundService';

interface UseSoundsResult {
  playSound: (sound: SoundType) => Promise<void>;
  isSoundEnabled: boolean;
  toggleSound: () => Promise<void>;
  isInitialized: boolean;
}

export function useSounds(): UseSoundsResult {
  const soundService = useRef(getSoundService());
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      await soundService.current.initialize();
      setIsSoundEnabled(soundService.current.isSoundEnabled());
      setIsInitialized(true);
    };

    initialize();

    return () => {
      // Cleanup on unmount - but don't cleanup if it's a shared singleton
      // The singleton will be cleaned up when the app closes
    };
  }, []);

  const playSound = useCallback(async (sound: SoundType) => {
    await soundService.current.play(sound);
  }, []);

  const toggleSound = useCallback(async () => {
    const newValue = !soundService.current.isSoundEnabled();
    await soundService.current.setSoundEnabled(newValue);
    setIsSoundEnabled(newValue);
  }, []);

  return {
    playSound,
    isSoundEnabled,
    toggleSound,
    isInitialized,
  };
}
