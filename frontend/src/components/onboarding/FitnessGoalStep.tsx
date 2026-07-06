import React from 'react';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingStep } from './OnboardingStep';
import { OnboardingOption } from './OnboardingOption';
import { Colors } from '../../styles/designSystem';

export type FitnessGoal = 'endurance' | 'strength' | 'fat_loss' | 'maintenance';

interface FitnessGoalStepProps {
  selectedGoal: FitnessGoal | null;
  onSelectGoal: (goal: FitnessGoal) => void;
  testID?: string;
}

const GOAL_OPTIONS: {
  value: FitnessGoal;
  labelKey: string;
  descriptionKey: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    value: 'endurance',
    labelKey: 'onboarding.fitnessGoal.endurance',
    descriptionKey: 'onboarding.fitnessGoal.enduranceDesc',
    icon: 'heart-outline',
  },
  {
    value: 'strength',
    labelKey: 'onboarding.fitnessGoal.strength',
    descriptionKey: 'onboarding.fitnessGoal.strengthDesc',
    icon: 'barbell-outline',
  },
  {
    value: 'fat_loss',
    labelKey: 'onboarding.fitnessGoal.fatLoss',
    descriptionKey: 'onboarding.fitnessGoal.fatLossDesc',
    icon: 'flame-outline',
  },
  {
    value: 'maintenance',
    labelKey: 'onboarding.fitnessGoal.maintenance',
    descriptionKey: 'onboarding.fitnessGoal.maintenanceDesc',
    icon: 'shield-checkmark-outline',
  },
];

export const FitnessGoalStep: React.FC<FitnessGoalStepProps> = ({
  selectedGoal,
  onSelectGoal,
  testID,
}) => {
  const { t } = useTranslation();

  return (
    <OnboardingStep
      title={t('onboarding.fitnessGoal.title')}
      subtitle={t('onboarding.fitnessGoal.subtitle')}
      testID={testID}
    >
      {GOAL_OPTIONS.map((option) => (
        <OnboardingOption
          key={option.value}
          label={t(option.labelKey)}
          selected={selectedGoal === option.value}
          onPress={() => onSelectGoal(option.value)}
          icon={
            <Ionicons
              name={option.icon}
              size={28}
              color={
                selectedGoal === option.value
                  ? Colors.primary.main
                  : Colors.text.secondary
              }
            />
          }
          testID={`option-${option.value}`}
          accessibilityHint={t(option.descriptionKey)}
        />
      ))}
    </OnboardingStep>
  );
};
