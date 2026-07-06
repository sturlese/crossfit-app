import { SoundService, resetSoundService } from '../../../src/services/sound/SoundService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock sound assets
jest.mock('../../../src/assets/sounds/countdown.wav', () => 'countdown.wav', { virtual: true });
jest.mock('../../../src/assets/sounds/countdown_final.wav', () => 'countdown_final.wav', { virtual: true });
jest.mock('../../../src/assets/sounds/workout_complete.wav', () => 'workout_complete.wav', { virtual: true });
jest.mock('../../../src/assets/sounds/minute_warning.wav', () => 'minute_warning.wav', { virtual: true });
jest.mock('../../../src/assets/sounds/minute_change.wav', () => 'minute_change.wav', { virtual: true });
jest.mock('../../../src/assets/sounds/final_warning.wav', () => 'final_warning.wav', { virtual: true });

describe('SoundService', () => {
  // Mock sound functions
  const mockSetPositionAsync = jest.fn().mockResolvedValue(undefined);
  const mockPlayAsync = jest.fn().mockResolvedValue(undefined);
  const mockUnloadAsync = jest.fn().mockResolvedValue(undefined);
  const mockSetAudioModeAsync = jest.fn().mockResolvedValue(undefined);
  const mockCreateAsync = jest.fn();

  // Create mock audio module
  const createMockAudioModule = () => ({
    Sound: {
      createAsync: mockCreateAsync,
    },
    setAudioModeAsync: mockSetAudioModeAsync,
  });

  // Audio loader for injection
  const mockAudioLoader = jest.fn();

  let soundService: SoundService;

  beforeEach(() => {
    jest.clearAllMocks();
    resetSoundService();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    // Setup default mock behavior
    mockCreateAsync.mockResolvedValue({
      sound: {
        setPositionAsync: mockSetPositionAsync,
        playAsync: mockPlayAsync,
        unloadAsync: mockUnloadAsync,
      },
      status: { isLoaded: true },
    });

    mockAudioLoader.mockResolvedValue(createMockAudioModule());

    // Create service with injected audio loader
    soundService = new SoundService(mockAudioLoader);
  });

  describe('initialize', () => {
    it('should initialize successfully', async () => {
      await soundService.initialize();

      expect(mockSetAudioModeAsync).toHaveBeenCalledWith({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
    });

    it('should preload all sounds', async () => {
      await soundService.initialize();

      // Should create 6 sounds (countdown, countdownFinal, workoutComplete, minuteWarning, minuteChange, finalWarning)
      expect(mockCreateAsync).toHaveBeenCalledTimes(6);
    });

    it('should not reinitialize if already initialized', async () => {
      await soundService.initialize();
      await soundService.initialize();

      // Should only call setAudioModeAsync once
      expect(mockSetAudioModeAsync).toHaveBeenCalledTimes(1);
    });

    it('should load sound preference from AsyncStorage', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('false');

      await soundService.initialize();

      expect(soundService.isSoundEnabled()).toBe(false);
    });

    it('should default to sound enabled if no stored preference', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      await soundService.initialize();

      expect(soundService.isSoundEnabled()).toBe(true);
    });

    it('should handle audio module not available gracefully', async () => {
      mockAudioLoader.mockResolvedValue(null);
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      await soundService.initialize();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Sound]',
        'expo-av not available, sounds disabled. Run a new build to enable sounds.'
      );
      consoleSpy.mockRestore();
    });
  });

  describe('play', () => {
    beforeEach(async () => {
      await soundService.initialize();
    });

    it('should play countdown sound', async () => {
      await soundService.play('countdown');

      expect(mockSetPositionAsync).toHaveBeenCalledWith(0);
      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should not play sound when disabled', async () => {
      await soundService.setSoundEnabled(false);
      mockPlayAsync.mockClear();

      await soundService.play('countdown');

      expect(mockPlayAsync).not.toHaveBeenCalled();
    });

    it('should play countdownFinal sound', async () => {
      await soundService.play('countdownFinal');

      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should play workoutComplete sound', async () => {
      await soundService.play('workoutComplete');

      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should play minuteWarning sound', async () => {
      await soundService.play('minuteWarning');

      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should play minuteChange sound', async () => {
      await soundService.play('minuteChange');

      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should play finalWarning sound', async () => {
      await soundService.play('finalWarning');

      expect(mockPlayAsync).toHaveBeenCalled();
    });

    it('should not play when audio is not available', async () => {
      mockAudioLoader.mockResolvedValue(null);
      soundService = new SoundService(mockAudioLoader);
      await soundService.initialize();
      mockPlayAsync.mockClear();

      await soundService.play('countdown');

      expect(mockPlayAsync).not.toHaveBeenCalled();
    });
  });

  describe('setSoundEnabled', () => {
    it('should update sound enabled state', async () => {
      await soundService.setSoundEnabled(false);

      expect(soundService.isSoundEnabled()).toBe(false);
    });

    it('should persist preference to AsyncStorage', async () => {
      await soundService.setSoundEnabled(false);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@sound_enabled', 'false');
    });

    it('should allow enabling sounds', async () => {
      await soundService.setSoundEnabled(false);
      await soundService.setSoundEnabled(true);

      expect(soundService.isSoundEnabled()).toBe(true);
      expect(AsyncStorage.setItem).toHaveBeenLastCalledWith('@sound_enabled', 'true');
    });
  });

  describe('isSoundEnabled', () => {
    it('should return true by default', () => {
      expect(soundService.isSoundEnabled()).toBe(true);
    });

    it('should return false after disabling', async () => {
      await soundService.setSoundEnabled(false);

      expect(soundService.isSoundEnabled()).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should unload all sounds', async () => {
      await soundService.initialize();

      await soundService.cleanup();

      // Should have attempted to unload sounds
      expect(mockUnloadAsync).toHaveBeenCalled();
    });

    it('should allow reinitialization after cleanup', async () => {
      await soundService.initialize();
      await soundService.cleanup();

      jest.clearAllMocks();
      mockAudioLoader.mockResolvedValue(createMockAudioModule());
      await soundService.initialize();

      expect(mockSetAudioModeAsync).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should handle audio mode initialization failure gracefully', async () => {
      mockSetAudioModeAsync.mockRejectedValueOnce(new Error('Audio mode failed'));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      await soundService.initialize();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Sound]',
        'Failed to initialize:',
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it('should handle sound creation failure gracefully', async () => {
      mockCreateAsync.mockRejectedValueOnce(new Error('Sound creation failed'));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      await soundService.initialize();

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should handle play failure gracefully', async () => {
      await soundService.initialize();
      mockPlayAsync.mockRejectedValueOnce(new Error('Play failed'));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      await soundService.play('countdown');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Sound]',
        'Failed to play sound: countdown',
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it('should warn when playing unloaded sound', async () => {
      await soundService.initialize();
      // Clear sounds map to simulate unloaded state
      mockCreateAsync.mockResolvedValue({ sound: null, status: { isLoaded: false } });
      await soundService.cleanup();
      mockAudioLoader.mockResolvedValue(createMockAudioModule());
      mockCreateAsync.mockResolvedValue({ sound: null, status: { isLoaded: false } });

      const newService = new SoundService(mockAudioLoader);
      await newService.initialize();

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      await newService.play('countdown');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[Sound]',
        'Sound not loaded: countdown'
      );
      consoleSpy.mockRestore();
    });
  });
});
