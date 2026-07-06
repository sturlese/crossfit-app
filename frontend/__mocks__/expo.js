// Mock for expo module
// Prevents import.meta errors in Jest

module.exports = {
  // Core exports
  registerRootComponent: jest.fn((component) => component),

  // Constants
  Constants: {
    expoConfig: {
      extra: {
        SUPABASE_URL: 'http://localhost:54321',
        SUPABASE_ANON_KEY: 'test-anon-key',
      },
    },
    manifest: null,
    deviceYearClass: 2020,
    isDevice: false,
    platform: { ios: {} },
  },

  // Linking
  Linking: {
    createURL: jest.fn((path) => `exp://test/${path}`),
    openURL: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },

  // Updates
  Updates: {
    checkForUpdateAsync: jest.fn(() => Promise.resolve({ isAvailable: false })),
    fetchUpdateAsync: jest.fn(),
    reloadAsync: jest.fn(),
  },

  // SplashScreen
  SplashScreen: {
    preventAutoHideAsync: jest.fn(() => Promise.resolve()),
    hideAsync: jest.fn(() => Promise.resolve()),
  },
};
