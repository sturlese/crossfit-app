import React from 'react';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OnboardingStep } from './OnboardingStep';
import { OnboardingOption } from './OnboardingOption';
import { Colors } from '../../styles/designSystem';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

interface ExperienceLevelStepProps {
  selectedLevel: ExperienceLevel | null;
  onSelectLevel: (level: ExperienceLevel) => void;
  testID?: string;
}

const LEVEL_OPTIONS: {
  value: ExperienceLevel;
  labelKey: string;
  descriptionKey: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  {
    value: 'beginner',
    labelKey: 'onboarding.experienceLevel.beginner',
    descriptionKey: 'onboarding.experienceLevel.beginnerDesc',
    icon: 'leaf',
  },
  {
    value: 'intermediate',
    labelKey: 'onboarding.experienceLevel.intermediate',
    descriptionKey: 'onboarding.experienceLevel.intermediateDesc',
    icon: 'dumbbell',
  },
  {
    value: 'advanced',
    labelKey: 'onboarding.experienceLevel.advanced',
    descriptionKey: 'onboarding.experienceLevel.advancedDesc',
    icon: 'trophy',
  },
];

export const ExperienceLevelStep: React.FC<ExperienceLevelStepProps> = ({
  selectedLevel,
  onSelectLevel,
  testID,
}) => {
  const { t } = useTranslation();

  return (
    <OnboardingStep
      title={t('onboarding.experienceLevel.title')}
      subtitle={t('onboarding.experienceLevel.subtitle')}
      testID={testID}
    >
      {LEVEL_OPTIONS.map((option) => (
        <OnboardingOption
          key={option.value}
          label={t(option.labelKey)}
          selected={selectedLevel === option.value}
          onPress={() => onSelectLevel(option.value)}
          icon={
            <MaterialCommunityIcons
              name={option.icon}
              size={28}
              color={
                selectedLevel === option.value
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
