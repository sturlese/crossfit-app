import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { CreateWorkoutScreen } from '../../../src/screens/CreateWorkoutScreen';

// Mock the I18n context
jest.mock('../../../src/contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string, params?: any) => {
      // Handle step template specially
      if (key === 'workoutBuilder.step' && params) {
        return `Step ${params.current} of ${params.total}`;
      }
      return key;
    },
    currentLanguage: 'en',
    changeLanguage: jest.fn(),
    supportedLanguages: ['en'],
    languageLabels: { en: 'English' },
    isChangingLanguage: false,
    isReady: true,
  }),
}));

// Mock the store
const mockClearDraft = jest.fn();
const mockSetDraftWodType = jest.fn();
const mockSetDraftTimeCap = jest.fn();
const mockSetDraftRounds = jest.fn();

const mockAddCustomWorkout = jest.fn();
const mockUpdateCustomWorkoutInList = jest.fn();
const mockSetDraftName = jest.fn();
const mockAddExerciseToDraft = jest.fn();
const mockUpdateExerciseInDraft = jest.fn();
const mockRemoveExerciseFromDraft = jest.fn();
const mockReorderExercisesInDraft = jest.fn();

jest.mock('../../../src/store/store', () => ({
  useCustomWorkouts: () => ({
    draft: {
      wodType: null,
      timeCap: null,
      rounds: null,
      exercises: [],
      name: null,
      lastModified: new Date().toISOString(),
    },
    editingWorkoutId: null,
    setDraftWodType: mockSetDraftWodType,
    setDraftTimeCap: mockSetDraftTimeCap,
    setDraftRounds: mockSetDraftRounds,
    setDraftName: mockSetDraftName,
    addExerciseToDraft: mockAddExerciseToDraft,
    updateExerciseInDraft: mockUpdateExerciseInDraft,
    removeExerciseFromDraft: mockRemoveExerciseFromDraft,
    reorderExercisesInDraft: mockReorderExercisesInDraft,
    addCustomWorkout: mockAddCustomWorkout,
    updateCustomWorkoutInList: mockUpdateCustomWorkoutInList,
    clearDraft: mockClearDraft,
  }),
  useAppStore: (selector: any) => {
    const state = { userId: 'test-user-id' };
    return selector(state);
  },
}));

// Mock navigation
const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
  }),
}));

// Mock analytics
const mockTrack = jest.fn();
jest.mock('../../../src/hooks/useAnalytics', () => ({
  useAnalytics: () => ({
    track: mockTrack,
    identify: jest.fn(),
    setUserProperties: jest.fn(),
    reset: jest.fn(),
    flush: jest.fn(),
  }),
}));

// Mock useAuth
jest.mock('../../../src/hooks/auth/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'test-user-id' },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

// Mock useCustomWorkoutDraft
jest.mock('../../../src/hooks/useCustomWorkoutDraft', () => ({
  useCustomWorkoutDraft: () => ({
    hasSavedDraft: jest.fn().mockResolvedValue(false),
    recoverDraft: jest.fn(),
    clearSavedDraft: jest.fn(),
  }),
}));

// Mock safe area context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: any }) => children,
}));

describe('CreateWorkoutScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTrack.mockClear();
  });

  it('should render header with create title', () => {
    const { getByText } = render(<CreateWorkoutScreen />);

    expect(getByText('workoutBuilder.createTitle')).toBeTruthy();
  });

  it('should show step indicator', () => {
    const { getByText } = render(<CreateWorkoutScreen />);

    // Step 1 of 4
    expect(getByText('Step 1 of 4')).toBeTruthy();
  });

  it('should show type selection on first step', () => {
    const { getByText } = render(<CreateWorkoutScreen />);

    expect(getByText('workoutBuilder.stepType')).toBeTruthy();
    expect(getByText('workoutBuilder.selectType')).toBeTruthy();
  });

  it('should show all three workout types', () => {
    const { getByText } = render(<CreateWorkoutScreen />);

    expect(getByText('AMRAP')).toBeTruthy();
    expect(getByText('EMOM')).toBeTruthy();
    expect(getByText('For Time')).toBeTruthy();
  });

  it('should disable next button when no type is selected', () => {
    const { getByTestId } = render(<CreateWorkoutScreen />);

    const nextButton = getByTestId('create-workout-next');
    expect(nextButton.props.accessibilityState?.disabled).toBeTruthy();
  });

  it('should show next button text', () => {
    const { getByText } = render(<CreateWorkoutScreen />);

    expect(getByText('workoutBuilder.next')).toBeTruthy();
  });
});

describe('CreateWorkoutScreen with selected type', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call setDraftWodType and setDraftTimeCap when AMRAP is selected', () => {
    // Need to re-mock for this specific test
    jest.spyOn(require('../../../src/store/store'), 'useCustomWorkouts').mockReturnValue({
      draft: {
        wodType: null,
        timeCap: null,
        rounds: null,
        exercises: [],
        name: null,
        lastModified: new Date().toISOString(),
      },
      editingWorkoutId: null,
      setDraftWodType: mockSetDraftWodType,
      setDraftTimeCap: mockSetDraftTimeCap,
      setDraftRounds: mockSetDraftRounds,
      clearDraft: mockClearDraft,
    });

    const { getByTestId } = render(<CreateWorkoutScreen />);

    fireEvent.press(getByTestId('wod-type-selector-amrap'));

    expect(mockSetDraftWodType).toHaveBeenCalledWith('AMRAP');
    expect(mockSetDraftTimeCap).toHaveBeenCalledWith(12);
  });

  it('should call setDraftWodType and setDraftRounds when For Time is selected', () => {
    jest.spyOn(require('../../../src/store/store'), 'useCustomWorkouts').mockReturnValue({
      draft: {
        wodType: null,
        timeCap: null,
        rounds: null,
        exercises: [],
        name: null,
        lastModified: new Date().toISOString(),
      },
      editingWorkoutId: null,
      setDraftWodType: mockSetDraftWodType,
      setDraftTimeCap: mockSetDraftTimeCap,
      setDraftRounds: mockSetDraftRounds,
      clearDraft: mockClearDraft,
    });

    const { getByTestId } = render(<CreateWorkoutScreen />);

    fireEvent.press(getByTestId('wod-type-selector-for-time'));

    expect(mockSetDraftWodType).toHaveBeenCalledWith('For Time');
    expect(mockSetDraftRounds).toHaveBeenCalledWith(3);
  });
});

describe('CreateWorkoutScreen edit mode', () => {
  it('should show edit title when editing existing workout', () => {
    jest.spyOn(require('../../../src/store/store'), 'useCustomWorkouts').mockReturnValue({
      draft: {
        wodType: 'AMRAP',
        timeCap: 15,
        rounds: null,
        exercises: [],
        name: 'My Workout',
        lastModified: new Date().toISOString(),
      },
      editingWorkoutId: 'workout-123',
      setDraftWodType: mockSetDraftWodType,
      setDraftTimeCap: mockSetDraftTimeCap,
      setDraftRounds: mockSetDraftRounds,
      clearDraft: mockClearDraft,
    });

    const { getByText } = render(<CreateWorkoutScreen />);

    expect(getByText('workoutBuilder.editTitle')).toBeTruthy();
  });
});
