export type SoundType =
  | 'countdown'
  | 'countdownFinal'
  | 'workoutComplete'
  | 'minuteWarning'
  | 'minuteChange'
  | 'finalWarning';

export interface ISoundService {
  /**
   * Initialize the sound service and preload sounds
   */
  initialize(): Promise<void>;

  /**
   * Play a specific sound type
   */
  play(sound: SoundType): Promise<void>;

  /**
   * Check if sounds are enabled
   */
  isSoundEnabled(): boolean;

  /**
   * Enable or disable sounds
   */
  setSoundEnabled(enabled: boolean): Promise<void>;

  /**
   * Cleanup and unload all sounds
   */
  cleanup(): Promise<void>;
}
