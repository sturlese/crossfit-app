import AsyncStorage from '@react-native-async-storage/async-storage';
import { ISoundService, SoundType } from './ISoundService';
import { createLogger } from '../logging';

const log = createLogger('Sound');

const SOUND_ENABLED_KEY = '@sound_enabled';

// Sound assets - loaded lazily
const getSoundAssets = () => ({
  countdown: require('../../assets/sounds/countdown.wav'),
  countdownFinal: require('../../assets/sounds/countdown_final.wav'),
  workoutComplete: require('../../assets/sounds/workout_complete.wav'),
  minuteWarning: require('../../assets/sounds/minute_warning.wav'),
  minuteChange: require('../../assets/sounds/minute_change.wav'),
  finalWarning: require('../../assets/sounds/final_warning.wav'),
});

// For dependency injection in tests
type AudioModule = {
  Sound: {
    createAsync: (source: any, options: any) => Promise<{ sound: any; status: any }>;
  };
  setAudioModeAsync: (options: any) => Promise<void>;
};

export class SoundService implements ISoundService {
  private sounds: Map<SoundType, any> = new Map();
  private soundEnabled: boolean = true;
  private initialized: boolean = false;
  private audioAvailable: boolean = false;
  private Audio: AudioModule | null = null;
  private audioLoader: () => Promise<AudioModule | null>;

  constructor(audioLoader?: () => Promise<AudioModule | null>) {
    // Allow injection for testing, default to dynamic import
    this.audioLoader = audioLoader || (async () => {
      try {
        const expoAv = await import('expo-av');
        return expoAv.Audio as AudioModule;
      } catch {
        return null;
      }
    });
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      const storedPreference = await AsyncStorage.getItem(SOUND_ENABLED_KEY);
      this.soundEnabled = storedPreference !== 'false';

      this.Audio = await this.audioLoader();
      if (!this.Audio) {
        log.warn('expo-av not available, sounds disabled. Run a new build to enable sounds.');
        this.audioAvailable = false;
        this.initialized = true;
        return;
      }
      this.audioAvailable = true;

      await this.Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      await this.preloadSounds();
      this.initialized = true;
    } catch (error) {
      log.warn('Failed to initialize:', error);
      this.initialized = true; // Mark as initialized to prevent retries
    }
  }

  private async preloadSounds(): Promise<void> {
    if (!this.audioAvailable || !this.Audio) return;

    const soundTypes: SoundType[] = [
      'countdown',
      'countdownFinal',
      'workoutComplete',
      'minuteWarning',
      'minuteChange',
      'finalWarning',
    ];
    const assets = getSoundAssets();

    for (const type of soundTypes) {
      try {
        const { sound } = await this.Audio.Sound.createAsync(assets[type], {
          shouldPlay: false,
          volume: 1.0,
        });
        this.sounds.set(type, sound);
      } catch (error) {
        log.warn(`Failed to load sound: ${type}`, error);
      }
    }
  }

  async play(soundType: SoundType): Promise<void> {
    if (!this.soundEnabled || !this.audioAvailable) {
      return;
    }

    const sound = this.sounds.get(soundType);
    if (!sound) {
      log.warn(`Sound not loaded: ${soundType}`);
      return;
    }

    try {
      // Reset to beginning and play
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch (error) {
      log.warn(`Failed to play sound: ${soundType}`, error);
    }
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  async setSoundEnabled(enabled: boolean): Promise<void> {
    this.soundEnabled = enabled;
    try {
      await AsyncStorage.setItem(SOUND_ENABLED_KEY, String(enabled));
    } catch (error) {
      log.warn('Failed to save sound preference:', error);
    }
  }

  async cleanup(): Promise<void> {
    for (const [type, sound] of this.sounds) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        log.warn(`Failed to unload sound: ${type}`, error);
      }
    }
    this.sounds.clear();
    this.initialized = false;
    this.audioAvailable = false;
  }
}

// Singleton instance
let soundServiceInstance: SoundService | null = null;

export function getSoundService(): SoundService {
  if (!soundServiceInstance) {
    soundServiceInstance = new SoundService();
  }
  return soundServiceInstance;
}

// For testing - allows resetting the singleton
export function resetSoundService(): void {
  soundServiceInstance = null;
}
