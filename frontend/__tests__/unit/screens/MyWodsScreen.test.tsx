import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { MyWodsScreen } from '../../../src/screens/MyWodsScreen';

// Mock the I18n context
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    currentLanguage: 'en',
    changeLanguage: jest.fn(),
    supportedLanguages: ['en'],
    languageLabels: { en: 'English' },
    isChangingLanguage: false,
    isReady: true,
  }),
}));

// Mock the store
const mockSetCustomWorkouts = jest.fn();
const mockSetCustomWorkoutsLoading = jest.fn();
const mockSetCustomWorkoutsError = jest.fn();
const mockClearDraft = jest.fn();

jest.mock('../../../src/store/store', () => ({
  useCustomWorkouts: () => ({
    customWorkouts: [],
    customWorkoutsLoading: false,
    customWorkoutsError: null,
    setCustomWorkouts: mockSetCustomWorkouts,
    setCustomWorkoutsLoading: mockSetCustomWorkoutsLoading,
    setCustomWorkoutsError: mockSetCustomWorkoutsError,
    clearDraft: mockClearDraft,
  }),
}));

// Mock supabase
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: 'user-123' } },
      }),
    },
  },
}));

// Mock CustomWorkoutService
jest.mock('../../../src/services/CustomWorkoutService', () => ({
  CustomWorkoutService: {
    getCustomWorkouts: jest.fn().mockResolvedValue([]),
  },
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (callback: () => void) => {
    // The callback returns a cleanup function, we just need to invoke it
    const cleanup = callback();
    // cleanup is ignored in tests
  },
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: jest.fn(),
  }),
}));

// Mock safe area context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: any }) => children,
}));

describe('MyWodsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render header with title and subtitle', async () => {
    const { getByText } = render(<MyWodsScreen />);

    await waitFor(() => {
      expect(getByText('myWods.title')).toBeTruthy();
      expect(getByText('myWods.subtitle')).toBeTruthy();
    });
  });

  it('should show empty state when no workouts', async () => {
    const { getByText } = render(<MyWodsScreen />);

    await waitFor(() => {
      expect(getByText('myWods.emptyTitle')).toBeTruthy();
    });
  });

  it('should call setCustomWorkoutsLoading on mount', async () => {
    render(<MyWodsScreen />);

    await waitFor(() => {
      expect(mockSetCustomWorkoutsLoading).toHaveBeenCalledWith(true);
    });
  });
});
