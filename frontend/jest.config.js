module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: [
    '**/__tests__/**/*.test.(ts|tsx|js)',
    '**/__tests__/**/*.spec.(ts|tsx|js)',
    '**/*.test.(ts|tsx|js)',
    '**/*.spec.(ts|tsx|js)'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/__tests__/setup/',
    '/__tests__/utils/',
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.spec.{js,jsx,ts,tsx}',
    '!**/coverage/**',
    '!**/node_modules/**',
    '!**/babel.config.js',
    '!**/jest.setup.js',
    // Exclude UI components and screens (tested via E2E/manual testing)
    '!src/screens/**',
    '!src/navigation/**',
    '!src/components/**/*.tsx',
    '!src/contexts/**',
    // Exclude generated/type-only files
    '!src/types/**',
    '!src/**/interfaces/**',
    '!src/**/index.ts',
    // Exclude i18n config
    '!src/i18n/**',
    // Exclude hooks with heavy React Native dependencies
    '!src/hooks/useExerciseData.ts',
    '!src/hooks/repositories/**',
    '!src/hooks/useReviewPrompt.ts',
    '!src/hooks/useRepository.ts',
    '!src/hooks/useService.ts',
    '!src/hooks/useAnalytics.ts',
    // Exclude database layer
    '!src/services/database.ts',
    // Exclude models (data-only, type definitions)
    '!src/models/**',
    '!src/domain/models/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@types/(.*)$': '<rootDir>/src/types/$1',
    // Mock expo/src/winter modules to prevent import.meta errors
    'expo/src/winter/runtime': '<rootDir>/__mocks__/expo-winter.js',
    'expo/src/winter': '<rootDir>/__mocks__/expo-winter.js',
    // Mock vector icons
    '@expo/vector-icons': '<rootDir>/__mocks__/@expo/vector-icons.js',
    // Mock draggable-flatlist
    'react-native-draggable-flatlist': '<rootDir>/__mocks__/react-native-draggable-flatlist.js',
  },
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true
};
