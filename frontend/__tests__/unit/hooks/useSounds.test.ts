import { renderHook, act, waitFor } from '@testing-library/react-native';

// Create mock functions
const mockInitialize = jest.fn().mockResolvedValue(undefined);
const mockPlay = jest.fn().mockResolvedValue(undefined);
const mockIsSoundEnabled = jest.fn().mockReturnValue(true);
const mockSetSoundEnabled = jest.fn().mockResolvedValue(undefined);
const mockCleanup = jest.fn().mockResolvedValue(undefined);

// Mock the entire module before importing
jest.mock('../../../src/services/sound/SoundService', () => ({
  getSoundService: () => ({
    initialize: mockInitialize,
    play: mockPlay,
    isSoundEnabled: mockIsSoundEnabled,
    setSoundEnabled: mockSetSoundEnabled,
    cleanup: mockCleanup,
  }),
  resetSoundService: jest.fn(),
  SoundService: jest.fn(),
}));

// Import the hook after setting up the mock
import { useSounds } from '../../../src/hooks/useSounds';

describe('useSounds', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsSoundEnabled.mockReturnValue(true);
  });

  describe('initialization', () => {
    it('should initialize the sound service on mount', async () => {
      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(mockInitialize).toHaveBeenCalled();
    });

    it('should update isSoundEnabled from service', async () => {
      mockIsSoundEnabled.mockReturnValue(false);

      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(result.current.isSoundEnabled).toBe(false);
    });
  });

  describe('playSound', () => {
    it('should call play on the sound service', async () => {
      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      await act(async () => {
        await result.current.playSound('countdown');
      });

      expect(mockPlay).toHaveBeenCalledWith('countdown');
    });

    it('should handle countdownFinal sound type', async () => {
      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      await act(async () => {
        await result.current.playSound('countdownFinal');
      });

      expect(mockPlay).toHaveBeenCalledWith('countdownFinal');
    });

    it('should handle workoutComplete sound type', async () => {
      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      await act(async () => {
        await result.current.playSound('workoutComplete');
      });

      expect(mockPlay).toHaveBeenCalledWith('workoutComplete');
    });
  });

  describe('toggleSound', () => {
    it('should toggle sound from enabled to disabled', async () => {
      mockIsSoundEnabled.mockReturnValue(true);

      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(result.current.isSoundEnabled).toBe(true);

      await act(async () => {
        await result.current.toggleSound();
      });

      // Should have called setSoundEnabled with the opposite value
      expect(mockSetSoundEnabled).toHaveBeenCalledWith(false);
    });

    it('should toggle sound from disabled to enabled', async () => {
      mockIsSoundEnabled.mockReturnValue(false);

      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(result.current.isSoundEnabled).toBe(false);

      await act(async () => {
        await result.current.toggleSound();
      });

      // Should have called setSoundEnabled with the opposite value
      expect(mockSetSoundEnabled).toHaveBeenCalledWith(true);
    });
  });

  describe('isSoundEnabled', () => {
    it('should return true when sound is enabled', async () => {
      mockIsSoundEnabled.mockReturnValue(true);

      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(result.current.isSoundEnabled).toBe(true);
    });

    it('should return false when sound is disabled', async () => {
      mockIsSoundEnabled.mockReturnValue(false);

      const { result } = renderHook(() => useSounds());

      await waitFor(() => {
        expect(result.current.isInitialized).toBe(true);
      });

      expect(result.current.isSoundEnabled).toBe(false);
    });
  });
});
