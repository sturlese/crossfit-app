// Mock for expo-av
const mockSound = {
  setPositionAsync: jest.fn().mockResolvedValue(undefined),
  playAsync: jest.fn().mockResolvedValue(undefined),
  unloadAsync: jest.fn().mockResolvedValue(undefined),
};

const Audio = {
  Sound: {
    createAsync: jest.fn().mockResolvedValue({
      sound: mockSound,
      status: { isLoaded: true },
    }),
  },
  setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
};

module.exports = {
  Audio,
  mockSound,
};
