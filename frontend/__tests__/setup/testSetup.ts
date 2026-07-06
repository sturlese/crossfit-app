import { cleanup } from '@testing-library/react-native';
import { serviceContainer } from '../../src/di/ServiceContainer';

// Global test setup
beforeEach(() => {
  // Clear any previous test state
  jest.clearAllMocks();
  
  // Reset fetch mock
  (global.fetch as jest.Mock).mockClear();
  
  // Reset console mocks
  (console.warn as jest.Mock).mockClear();
  (console.error as jest.Mock).mockClear();
});

afterEach(() => {
  // Cleanup after each test
  cleanup();
  
  // Reset service container
  serviceContainer.clear();
});

// Global test environment variables
process.env.NODE_ENV = 'test';
process.env.EXPO_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
process.env.SHOW_DEV_LOGIN = 'true';