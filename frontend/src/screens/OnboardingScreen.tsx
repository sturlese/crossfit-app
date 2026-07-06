import React, { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import * as Localization from 'expo-localization';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import {
  OnboardingContainer,
  WelcomeStep,
  ExperienceLevelStep,
  RxLoadsStep,
  EquipmentStep,
  UnitsStep,
  FeatureTourStep,
  FirstActionStep,
  ALL_EQUIPMENT,
} from '../components/onboarding';
import type {
  ExperienceLevel,
  RxLoadType,
  EquipmentType,
  WeightUnit,
  DistanceUnit,
  FirstAction,
} from '../components/onboarding';
import { useSettings } from '../contexts/SettingsContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { ONBOARDING_EVENTS } from '../services/analytics/AnalyticsEvents';
import type { UserProperties } from '../services/analytics';
import { createLogger } from '../services/logging';

const log = createLogger('Onboarding');

type OnboardingNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface OnboardingSelections {
  experienceLevel: ExperienceLevel | null;
  sex: RxLoadType | null;
  availableEquipment: EquipmentType[];
  unitsWeight: WeightUnit | null;
  unitsDistance: DistanceUnit | null;
  firstAction: FirstAction | null;
}

/**
 * Get default selections based on device locale
 */
const getDefaultsFromLocale = (): Partial<OnboardingSelections> => {
  try {
    const locales = Localization.getLocales();
    if (!locales || locales.length === 0) {
      return { unitsWeight: 'kg', unitsDistance: 'km' };
    }

    const locale = locales[0]?.languageTag || 'en-US';
    const regionCode = locales[0]?.regionCode || '';

    // US uses imperial units
    if (regionCode === 'US' || locale.includes('en-US')) {
      return {
        unitsWeight: 'lbs',
        unitsDistance: 'miles',
      };
    }

    // UK uses metric for weight but often miles for distance
    if (regionCode === 'GB' || locale.includes('en-GB')) {
      return {
        unitsWeight: 'kg',
        unitsDistance: 'miles',
      };
    }

    // Default to metric for most of the world
    return {
      unitsWeight: 'kg',
      unitsDistance: 'km',
    };
  } catch {
    return { unitsWeight: 'kg', unitsDistance: 'km' };
  }
};

const TOTAL_STEPS = 7;

export const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<OnboardingNavigationProp>();
  const { updateSettings, completeOnboarding } = useSettings();
  const analytics = useAnalytics();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [startTime] = useState(Date.now());

  // Initialize selections with locale-based defaults and all equipment selected
  const localeDefaults = useMemo(() => getDefaultsFromLocale(), []);
  const [selections, setSelections] = useState<OnboardingSelections>({
    experienceLevel: null,
    sex: null,
    availableEquipment: [...ALL_EQUIPMENT], // All equipment selected by default
    unitsWeight: localeDefaults.unitsWeight || null,
    unitsDistance: localeDefaults.unitsDistance || null,
    firstAction: null,
  });

  // Track onboarding start
  React.useEffect(() => {
    analytics.track(ONBOARDING_EVENTS.ONBOARDING_STARTED);
  }, []);

  const handleSelectExperienceLevel = useCallback((value: ExperienceLevel) => {
    setSelections(prev => ({ ...prev, experienceLevel: value }));
  }, []);

  const handleSelectSex = useCallback((value: RxLoadType) => {
    setSelections(prev => ({ ...prev, sex: value }));
  }, []);

  const handleToggleEquipment = useCallback((equipment: EquipmentType) => {
    setSelections(prev => {
      const isSelected = prev.availableEquipment.includes(equipment);
      if (isSelected) {
        return {
          ...prev,
          availableEquipment: prev.availableEquipment.filter(e => e !== equipment),
        };
      }
      return {
        ...prev,
        availableEquipment: [...prev.availableEquipment, equipment],
      };
    });
  }, []);

  const handleSelectAllEquipment = useCallback(() => {
    setSelections(prev => ({ ...prev, availableEquipment: [...ALL_EQUIPMENT] }));
  }, []);

  const handleDeselectAllEquipment = useCallback(() => {
    setSelections(prev => ({ ...prev, availableEquipment: [] }));
  }, []);

  const handleSelectWeight = useCallback((value: WeightUnit) => {
    setSelections(prev => ({ ...prev, unitsWeight: value }));
  }, []);

  const handleSelectDistance = useCallback((value: DistanceUnit) => {
    setSelections(prev => ({ ...prev, unitsDistance: value }));
  }, []);

  const handleSelectFirstAction = useCallback((value: FirstAction) => {
    setSelections(prev => ({ ...prev, firstAction: value }));
  }, []);

  const handleContinue = useCallback(async () => {
    // Track step completion
    const stepNames = ['welcome', 'experience_level', 'rx_loads', 'equipment', 'units', 'feature_tour', 'first_action'];
    const stepValues = [
      null,
      selections.experienceLevel,
      selections.sex,
      selections.availableEquipment,
      { weight: selections.unitsWeight, distance: selections.unitsDistance },
      null,
      selections.firstAction,
    ];

    analytics.track(ONBOARDING_EVENTS.ONBOARDING_STEP_COMPLETED, {
      step_number: currentStep,
      step_name: stepNames[currentStep - 1],
      selected_value: stepValues[currentStep - 1] as string | number | boolean | string[] | undefined,
    });

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Final step - save settings and complete onboarding
      setIsLoading(true);
      try {
        const durationSeconds = Math.round((Date.now() - startTime) / 1000);

        // Convert available equipment to excluded equipment (what's NOT selected)
        const excludedEquipment = ALL_EQUIPMENT.filter(
          e => !selections.availableEquipment.includes(e)
        );

        // Save all settings
        await updateSettings({
          experienceLevel: selections.experienceLevel || 'intermediate',
          fitnessGoal: 'maintenance', // Default value, step removed from onboarding
          sex: selections.sex || 'M',
          excludedEquipment,
          unitsWeight: selections.unitsWeight || 'kg',
          unitsDistance: selections.unitsDistance || 'km',
        });

        // Mark onboarding as complete
        await completeOnboarding();

        // Track completion
        analytics.track(ONBOARDING_EVENTS.ONBOARDING_COMPLETED, {
          experience_level: selections.experienceLevel,
          sex: selections.sex,
          available_equipment_count: selections.availableEquipment.length,
          excluded_equipment_count: excludedEquipment.length,
          units_weight: selections.unitsWeight,
          units_distance: selections.unitsDistance,
          first_action: selections.firstAction,
          duration_seconds: durationSeconds,
        });

        // Update user properties
        analytics.setUserProperties({
          experience_level: selections.experienceLevel,
          sex: selections.sex,
          units_weight: selections.unitsWeight,
          units_distance: selections.unitsDistance,
          onboarding_completed: true,
        } as Partial<UserProperties>);

        // Navigate based on first action selection
        const firstAction = selections.firstAction || 'explore';
        if (firstAction === 'generate') {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Main', params: { screen: 'Generator' } }],
          });
        } else if (firstAction === 'create') {
          navigation.reset({
            index: 1,
            routes: [
              { name: 'Main', params: { screen: 'MyWods' } },
              { name: 'CreateWorkout' },
            ],
          });
        } else {
          // 'explore' - just go to main app
          navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
          });
        }
      } catch (error) {
        log.error('Error completing onboarding', error);
        setIsLoading(false);
      }
    }
  }, [
    currentStep,
    selections,
    updateSettings,
    completeOnboarding,
    navigation,
    analytics,
    startTime,
  ]);

  const isCurrentStepValid = useMemo(() => {
    switch (currentStep) {
      case 1:
        return true; // Welcome step is always valid
      case 2:
        return selections.experienceLevel !== null;
      case 3:
        return selections.sex !== null;
      case 4:
        return true; // Equipment step is always valid (can have no equipment)
      case 5:
        return selections.unitsWeight !== null && selections.unitsDistance !== null;
      case 6:
        return true; // Feature tour is always valid
      case 7:
        return selections.firstAction !== null;
      default:
        return false;
    }
  }, [currentStep, selections]);

  const continueLabel = currentStep < TOTAL_STEPS
    ? t('onboarding.continue')
    : t('onboarding.finish');

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <WelcomeStep testID="onboarding-step-1" />;

      case 2:
        return (
          <ExperienceLevelStep
            selectedLevel={selections.experienceLevel}
            onSelectLevel={handleSelectExperienceLevel}
            testID="onboarding-step-2"
          />
        );

      case 3:
        return (
          <RxLoadsStep
            selectedRx={selections.sex}
            onSelectRx={handleSelectSex}
            testID="onboarding-step-3"
          />
        );

      case 4:
        return (
          <EquipmentStep
            selectedEquipment={selections.availableEquipment}
            onToggleEquipment={handleToggleEquipment}
            onSelectAll={handleSelectAllEquipment}
            onDeselectAll={handleDeselectAllEquipment}
            testID="onboarding-step-4"
          />
        );

      case 5:
        return (
          <UnitsStep
            selectedWeight={selections.unitsWeight}
            selectedDistance={selections.unitsDistance}
            onSelectWeight={handleSelectWeight}
            onSelectDistance={handleSelectDistance}
            testID="onboarding-step-5"
          />
        );

      case 6:
        return <FeatureTourStep testID="onboarding-step-6" />;

      case 7:
        return (
          <FirstActionStep
            selectedAction={selections.firstAction}
            onSelectAction={handleSelectFirstAction}
            testID="onboarding-step-7"
          />
        );

      default:
        return null;
    }
  };

  return (
    <OnboardingContainer
      currentStep={currentStep}
      totalSteps={TOTAL_STEPS}
      onContinue={handleContinue}
      continueLabel={continueLabel}
      isLoading={isLoading}
      isContinueDisabled={!isCurrentStepValid}
      testID="onboarding-screen"
    >
      {renderStep()}
    </OnboardingContainer>
  );
};

export default OnboardingScreen;
