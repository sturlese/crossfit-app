import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { OnboardingScreen } from '../OnboardingScreen';
import * as Localization from 'expo-localization';

// Mock expo-localization
jest.mock('expo-localization', () => ({
  getLocales: jest.fn(),
}));

const mockGetLocales = Localization.getLocales as jest.Mock;

// Mock navigation
const mockNavigation = {
  reset: jest.fn(),
  navigate: jest.fn(),
  goBack: jest.fn(),
};
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
  useRoute: () => ({ params: {} }),
  NavigationContainer: ({ children }: any) => children,
}));

// Mock settings context
const mockUpdateSettings = jest.fn(() => Promise.resolve());
const mockCompleteOnboarding = jest.fn(() => Promise.resolve());
jest.mock('../../contexts/SettingsContext', () => ({
  useSettings: () => ({
    updateSettings: mockUpdateSettings,
    completeOnboarding: mockCompleteOnboarding,
    settings: {},
    loading: false,
  }),
}));

// Mock analytics
const mockTrack = jest.fn();
const mockSetUserProperties = jest.fn();
jest.mock('../../hooks/useAnalytics', () => ({
  useAnalytics: () => ({
    track: mockTrack,
    setUserProperties: mockSetUserProperties,
    identify: jest.fn(),
  }),
}));

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'onboarding.welcome.title': 'Welcome to Chalk',
        'onboarding.welcome.subtitle': 'Your AI-powered CrossFit coach',
        'onboarding.welcome.valuePoint1': 'Generate personalized WODs in seconds',
        'onboarding.welcome.valuePoint2': 'Create and save your own workouts',
        'onboarding.welcome.valuePoint3': 'Track your progress day by day',
        'onboarding.welcome.letsStart': "Let's personalize your experience",
        'onboarding.experienceLevel.title': "What's your CrossFit experience?",
        'onboarding.experienceLevel.subtitle': 'This helps us tailor workout complexity to your level',
        'onboarding.experienceLevel.beginner': 'Beginner',
        'onboarding.experienceLevel.beginnerDesc': 'New to CrossFit or functional training',
        'onboarding.experienceLevel.intermediate': 'Intermediate',
        'onboarding.experienceLevel.intermediateDesc': 'Familiar with most movements and techniques',
        'onboarding.experienceLevel.advanced': 'Advanced',
        'onboarding.experienceLevel.advancedDesc': 'Experienced with complex movements and high intensity',
        'onboarding.fitnessGoal.title': "What's your main fitness goal?",
        'onboarding.fitnessGoal.subtitle': 'This helps us personalize your workout recommendations',
        'onboarding.fitnessGoal.endurance': 'Build Endurance',
        'onboarding.fitnessGoal.enduranceDesc': 'Improve cardiovascular capacity and stamina',
        'onboarding.fitnessGoal.strength': 'Gain Strength',
        'onboarding.fitnessGoal.strengthDesc': 'Build muscle and increase lifting capacity',
        'onboarding.fitnessGoal.fatLoss': 'Burn Fat',
        'onboarding.fitnessGoal.fatLossDesc': 'High intensity workouts to maximize calorie burn',
        'onboarding.fitnessGoal.maintenance': 'Stay Fit',
        'onboarding.fitnessGoal.maintenanceDesc': 'Maintain current fitness with balanced workouts',
        'onboarding.rxLoads.title': 'Which Rx loads do you prefer?',
        'onboarding.rxLoads.subtitle': 'This affects the suggested weights',
        'onboarding.rxLoads.male': 'Male Rx',
        'onboarding.rxLoads.female': 'Female Rx',
        'onboarding.rxLoads.maleHint': 'Standard CrossFit prescribed weights for men',
        'onboarding.rxLoads.femaleHint': 'Standard CrossFit prescribed weights for women',
        'onboarding.rxLoads.infoText': 'Rx loads info text',
        'onboarding.equipment.title': 'What equipment do you have access to?',
        'onboarding.equipment.subtitle': "We'll only include exercises you can do",
        'onboarding.equipment.selectAll': 'Select all',
        'onboarding.equipment.deselectAll': 'Clear all',
        'onboarding.equipment.infoText': 'Equipment info text',
        'onboarding.units.title': 'Choose your preferred units',
        'onboarding.units.subtitle': "We'll display all weights and distances in these units",
        'onboarding.units.weightLabel': 'Weight',
        'onboarding.units.distanceLabel': 'Distance',
        'onboarding.units.kg': 'kg',
        'onboarding.units.lbs': 'lbs',
        'onboarding.units.km': 'km',
        'onboarding.units.miles': 'mi',
        'onboarding.continue': 'Continue',
        'onboarding.finish': "Let's Go",
        'onboarding.featureTour.title': 'What you can do',
        'onboarding.featureTour.subtitle': 'Three powerful tools at your fingertips',
        'onboarding.featureTour.swipeHint': 'Swipe to explore',
        'onboarding.featureTour.generator.title': 'Generate WODs',
        'onboarding.featureTour.generator.description': 'Get AI-powered workouts tailored to your level.',
        'onboarding.featureTour.myWods.title': 'Create Your Own',
        'onboarding.featureTour.myWods.description': 'Build custom workouts exactly how you want them.',
        'onboarding.featureTour.history.title': 'Track Progress',
        'onboarding.featureTour.history.description': 'Review your completed workouts.',
        'onboarding.firstAction.title': 'What would you like to do first?',
        'onboarding.firstAction.subtitle': 'Choose how you want to start your journey',
        'onboarding.firstAction.hint': 'You can always change your mind later',
        'onboarding.firstAction.generate.title': 'Generate a WOD',
        'onboarding.firstAction.generate.description': 'Let AI create a workout for you',
        'onboarding.firstAction.create.title': 'Create My Own',
        'onboarding.firstAction.create.description': 'Build a custom workout from scratch',
        'onboarding.firstAction.explore.title': 'Just Explore',
        'onboarding.firstAction.explore.description': 'Look around and get familiar',
        'materials.barbell': 'Barbell',
        'materials.dumbbell': 'Dumbbell',
        'materials.kettlebell': 'Kettlebell',
        'materials.pullupBar': 'Pull-up Bar',
        'materials.rings': 'Rings',
        'materials.box': 'Box',
        'materials.rope': 'Rope',
        'materials.medicineBall': 'Medicine Ball',
        'materials.bike': 'Bike',
        'materials.rower': 'Rower',
        'materials.skiErg': 'Ski Erg',
        'materials.rig': 'Rig',
        'materials.ghd': 'GHD',
        'materials.jumpRope': 'Jump Rope',
      };
      return translations[key] || key;
    },
    i18n: { language: 'en', changeLanguage: jest.fn() },
  }),
}));

// Helper to navigate past welcome step
const navigatePastWelcome = (getByText: any) => {
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past experience level step
const navigatePastExperienceLevel = (getByTestId: any, getByText: any) => {
  fireEvent.press(getByTestId('option-intermediate'));
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past rx loads step
const navigatePastRxLoads = (getByTestId: any, getByText: any) => {
  fireEvent.press(getByTestId('option-male'));
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past equipment step
const navigatePastEquipment = (getByText: any) => {
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past units step
const navigatePastUnits = (getByTestId: any, getByText: any) => {
  fireEvent.press(getByTestId('weight-kg'));
  fireEvent.press(getByTestId('distance-km'));
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past feature tour step
const navigatePastFeatureTour = (getByText: any) => {
  fireEvent.press(getByText('Continue'));
};

// Helper to navigate past first action step
const navigatePastFirstAction = (getByTestId: any, getByText: any) => {
  fireEvent.press(getByTestId('action-explore'));
  fireEvent.press(getByText("Let's Go"));
};

describe('OnboardingScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetLocales.mockReturnValue([{ languageTag: 'en-US', regionCode: 'US' }]);
  });

  describe('Welcome Step (Step 1)', () => {
    it('renders welcome step initially', () => {
      const { getByText, getByTestId } = render(<OnboardingScreen />);

      expect(getByText('Welcome to Chalk')).toBeTruthy();
      expect(getByText('Your AI-powered CrossFit coach')).toBeTruthy();
      expect(getByTestId('onboarding-step-1')).toBeTruthy();
    });

    it('renders all value points', () => {
      const { getByText } = render(<OnboardingScreen />);

      expect(getByText('Generate personalized WODs in seconds')).toBeTruthy();
      expect(getByText('Create and save your own workouts')).toBeTruthy();
      expect(getByText('Track your progress day by day')).toBeTruthy();
    });

    it('enables continue button on welcome step (no selection needed)', () => {
      const { getByText } = render(<OnboardingScreen />);
      const continueButton = getByText('Continue');
      expect(continueButton).toBeTruthy();
    });
  });

  describe('Experience Level Step (Step 2)', () => {
    it('renders experience level step after welcome', () => {
      const { getByText, getByTestId } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);

      expect(getByText("What's your CrossFit experience?")).toBeTruthy();
      expect(getByText('Beginner')).toBeTruthy();
      expect(getByText('Intermediate')).toBeTruthy();
      expect(getByText('Advanced')).toBeTruthy();
      expect(getByTestId('onboarding-step-2')).toBeTruthy();
    });

    it('allows selecting experience level options', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);

      const beginnerOption = getByTestId('option-beginner');
      fireEvent.press(beginnerOption);

      expect(beginnerOption.props.accessibilityState.selected).toBe(true);
    });
  });

  describe('Rx Loads Step (Step 3)', () => {
    it('renders rx loads step after experience level', () => {
      const { getByText, getByTestId } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);

      expect(getByText('Which Rx loads do you prefer?')).toBeTruthy();
      expect(getByText('Male Rx')).toBeTruthy();
      expect(getByText('Female Rx')).toBeTruthy();
      expect(getByTestId('onboarding-step-3')).toBeTruthy();
    });

    it('allows selecting rx load options', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);

      const maleOption = getByTestId('option-male');
      fireEvent.press(maleOption);

      expect(maleOption.props.accessibilityState.selected).toBe(true);
    });
  });

  describe('Equipment Step (Step 4)', () => {
    it('renders equipment step after rx loads', () => {
      const { getByText, getByTestId } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);

      expect(getByText('What equipment do you have access to?')).toBeTruthy();
      expect(getByTestId('onboarding-step-4')).toBeTruthy();
    });

    it('has all equipment selected by default', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);

      const barbellChip = getByTestId('equipment-barbell');
      expect(barbellChip.props.accessibilityState.checked).toBe(true);
    });

    it('allows toggling equipment selection', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);

      const barbellChip = getByTestId('equipment-barbell');
      fireEvent.press(barbellChip);

      expect(barbellChip.props.accessibilityState.checked).toBe(false);
    });

    it('always enables continue on equipment step', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);

      // Deselect all equipment
      fireEvent.press(getByTestId('deselect-all-equipment'));

      // Continue should still be enabled
      const continueButton = getByText('Continue');
      expect(continueButton).toBeTruthy();
    });
  });

  describe('Units Step (Step 5)', () => {
    it('renders units step after equipment', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);

      expect(getByText('Choose your preferred units')).toBeTruthy();
      expect(getByTestId('onboarding-step-5')).toBeTruthy();
    });

    it('pre-selects units based on locale (US)', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);

      const lbsOption = getByTestId('weight-lbs');
      const milesOption = getByTestId('distance-miles');
      expect(lbsOption.props.accessibilityState.selected).toBe(true);
      expect(milesOption.props.accessibilityState.selected).toBe(true);
    });

    it('shows Continue button on step 5', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);

      expect(getByText('Continue')).toBeTruthy();
    });
  });

  describe('Feature Tour Step (Step 6)', () => {
    it('renders feature tour step after units', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);

      expect(getByText('What you can do')).toBeTruthy();
      expect(getByTestId('onboarding-step-6')).toBeTruthy();
    });

    it('renders all feature cards', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);

      expect(getByTestId('feature-card-generator')).toBeTruthy();
      expect(getByTestId('feature-card-myWods')).toBeTruthy();
      expect(getByTestId('feature-card-history')).toBeTruthy();
    });

    it('shows Continue button on step 6', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);

      expect(getByText('Continue')).toBeTruthy();
    });
  });

  describe('First Action Step (Step 7)', () => {
    it('renders first action step after feature tour', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      expect(getByText('What would you like to do first?')).toBeTruthy();
      expect(getByTestId('onboarding-step-7')).toBeTruthy();
    });

    it('renders all three action options', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      expect(getByTestId('action-generate')).toBeTruthy();
      expect(getByTestId('action-create')).toBeTruthy();
      expect(getByTestId('action-explore')).toBeTruthy();
    });

    it('allows selecting first action options', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      const generateOption = getByTestId('action-generate');
      fireEvent.press(generateOption);

      expect(generateOption.props.accessibilityState.selected).toBe(true);
    });

    it('shows "Let\'s Go" button on step 7', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      expect(getByText("Let's Go")).toBeTruthy();
    });
  });

  describe('Analytics', () => {
    it('tracks onboarding started on mount', () => {
      render(<OnboardingScreen />);
      expect(mockTrack).toHaveBeenCalledWith('Onboarding Started');
    });

    it('tracks welcome step completion', () => {
      const { getByText } = render(<OnboardingScreen />);
      fireEvent.press(getByText('Continue'));

      expect(mockTrack).toHaveBeenCalledWith('Onboarding Step Completed', {
        step_number: 1,
        step_name: 'welcome',
        selected_value: null,
      });
    });

    it('tracks equipment step completion', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      fireEvent.press(getByText('Continue'));

      expect(mockTrack).toHaveBeenCalledWith('Onboarding Step Completed', {
        step_number: 4,
        step_name: 'equipment',
        selected_value: expect.any(Array),
      });
    });
  });

  describe('Completion', () => {
    it('completes onboarding and navigates to main on finish with explore', async () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);
      navigatePastFirstAction(getByTestId, getByText);

      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalledWith(
          expect.objectContaining({
            experienceLevel: 'intermediate',
            fitnessGoal: 'maintenance',
            sex: 'M',
            excludedEquipment: [], // All equipment selected = no exclusions
            unitsWeight: 'kg',
            unitsDistance: 'km',
          })
        );
      });

      await waitFor(() => {
        expect(mockCompleteOnboarding).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockNavigation.reset).toHaveBeenCalledWith({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      });
    });

    it('navigates to generator when generate action is selected', async () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      fireEvent.press(getByTestId('action-generate'));
      fireEvent.press(getByText("Let's Go"));

      await waitFor(() => {
        expect(mockNavigation.reset).toHaveBeenCalledWith({
          index: 0,
          routes: [{ name: 'Main', params: { screen: 'Generator' } }],
        });
      });
    });

    it('navigates to create workout when create action is selected', async () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);

      fireEvent.press(getByTestId('action-create'));
      fireEvent.press(getByText("Let's Go"));

      await waitFor(() => {
        expect(mockNavigation.reset).toHaveBeenCalledWith({
          index: 1,
          routes: [
            { name: 'Main', params: { screen: 'MyWods' } },
            { name: 'CreateWorkout' },
          ],
        });
      });
    });

    it('saves excluded equipment when some are deselected', async () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);

      // Deselect barbell
      fireEvent.press(getByTestId('equipment-barbell'));
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);
      navigatePastFirstAction(getByTestId, getByText);

      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalledWith(
          expect.objectContaining({
            excludedEquipment: ['barbell'],
          })
        );
      });
    });

    it('tracks onboarding completed with equipment counts and first action', async () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      navigatePastWelcome(getByText);
      navigatePastExperienceLevel(getByTestId, getByText);
      navigatePastRxLoads(getByTestId, getByText);
      navigatePastEquipment(getByText);
      navigatePastUnits(getByTestId, getByText);
      navigatePastFeatureTour(getByText);
      navigatePastFirstAction(getByTestId, getByText);

      await waitFor(() => {
        expect(mockTrack).toHaveBeenCalledWith(
          'Onboarding Completed',
          expect.objectContaining({
            available_equipment_count: 14,
            excluded_equipment_count: 0,
            first_action: 'explore',
          })
        );
      });
    });
  });

  describe('UI Elements', () => {
    it('renders with testID', () => {
      const { getByTestId } = render(<OnboardingScreen />);
      expect(getByTestId('onboarding-screen')).toBeTruthy();
    });

    it('shows 7 progress dots', () => {
      const { getAllByTestId } = render(<OnboardingScreen />);
      const dots = getAllByTestId(/progress-dot-/);
      expect(dots).toHaveLength(7);
    });

    it('updates progress indicator on step change', () => {
      const { getByTestId, getByText } = render(<OnboardingScreen />);

      // First step dot exists
      expect(getByTestId('progress-dot-1')).toBeTruthy();

      fireEvent.press(getByText('Continue'));

      // Second step dot exists after navigation
      expect(getByTestId('progress-dot-2')).toBeTruthy();
    });
  });
});

describe('OnboardingScreen locale preselection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('pre-selects metric units for non-US locales', () => {
    mockGetLocales.mockReturnValue([
      { languageTag: 'es-ES', regionCode: 'ES' },
    ]);

    const { getByTestId, getByText } = render(<OnboardingScreen />);

    navigatePastWelcome(getByText);
    fireEvent.press(getByTestId('option-intermediate'));
    fireEvent.press(getByText('Continue'));
    fireEvent.press(getByTestId('option-male'));
    fireEvent.press(getByText('Continue'));
    fireEvent.press(getByText('Continue')); // Equipment

    const kgOption = getByTestId('weight-kg');
    const kmOption = getByTestId('distance-km');
    expect(kgOption.props.accessibilityState.selected).toBe(true);
    expect(kmOption.props.accessibilityState.selected).toBe(true);
  });

  it('pre-selects miles for UK locale but kg for weight', () => {
    mockGetLocales.mockReturnValue([
      { languageTag: 'en-GB', regionCode: 'GB' },
    ]);

    const { getByTestId, getByText } = render(<OnboardingScreen />);

    navigatePastWelcome(getByText);
    fireEvent.press(getByTestId('option-intermediate'));
    fireEvent.press(getByText('Continue'));
    fireEvent.press(getByTestId('option-male'));
    fireEvent.press(getByText('Continue'));
    fireEvent.press(getByText('Continue')); // Equipment

    const kgOption = getByTestId('weight-kg');
    const milesOption = getByTestId('distance-miles');
    expect(kgOption.props.accessibilityState.selected).toBe(true);
    expect(milesOption.props.accessibilityState.selected).toBe(true);
  });
});
