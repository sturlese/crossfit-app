import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { OnboardingStep } from './OnboardingStep';
import { OnboardingOption } from './OnboardingOption';
import { Colors, Spacing, Typography } from '../../styles/designSystem';

export type RxLoadType = 'M' | 'F';

interface RxLoadsStepProps {
  selectedRx: RxLoadType | null;
  onSelectRx: (rx: RxLoadType) => void;
  testID?: string;
}

export const RxLoadsStep: React.FC<RxLoadsStepProps> = ({
  selectedRx,
  onSelectRx,
  testID,
}) => {
  const { t } = useTranslation();

  return (
    <OnboardingStep
      title={t('onboarding.rxLoads.title')}
      subtitle={t('onboarding.rxLoads.subtitle')}
      testID={testID}
    >
      <OnboardingOption
        label={t('onboarding.rxLoads.male')}
        selected={selectedRx === 'M'}
        onPress={() => onSelectRx('M')}
        icon={
          <MaterialCommunityIcons
            name="gender-male"
            size={28}
            color={selectedRx === 'M' ? Colors.primary.main : Colors.text.secondary}
          />
        }
        testID="option-male"
        accessibilityHint={t('onboarding.rxLoads.maleHint')}
      />
      <View style={styles.spacer} />
      <OnboardingOption
        label={t('onboarding.rxLoads.female')}
        selected={selectedRx === 'F'}
        onPress={() => onSelectRx('F')}
        icon={
          <MaterialCommunityIcons
            name="gender-female"
            size={28}
            color={selectedRx === 'F' ? Colors.primary.main : Colors.text.secondary}
          />
        }
        testID="option-female"
        accessibilityHint={t('onboarding.rxLoads.femaleHint')}
      />
      <View style={styles.infoContainer}>
        <MaterialCommunityIcons
          name="information-outline"
          size={18}
          color={Colors.text.secondary}
        />
        <Text style={styles.infoText}>
          {t('onboarding.rxLoads.infoText')}
        </Text>
      </View>
    </OnboardingStep>
  );
};

const styles = StyleSheet.create({
  spacer: {
    height: Spacing.md,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.sm,
  },
  infoText: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    lineHeight: Typography.sizes.sm * 1.5,
  },
});
