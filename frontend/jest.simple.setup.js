// Simple Jest setup without React Native dependencies

// Mock console methods if needed
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};