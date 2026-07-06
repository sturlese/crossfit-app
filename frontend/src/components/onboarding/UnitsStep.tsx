import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { OnboardingStep } from './OnboardingStep';
import { Colors, Spacing, Typography, BorderRadius } from '../../styles/designSystem';

export type WeightUnit = 'kg' | 'lbs';
export type DistanceUnit = 'km' | 'miles';

interface UnitsStepProps {
  selectedWeight: WeightUnit | null;
  selectedDistance: DistanceUnit | null;
  onSelectWeight: (unit: WeightUnit) => void;
  onSelectDistance: (unit: DistanceUnit) => void;
  testID?: string;
}

interface UnitToggleProps {
  label: string;
  options: Array<{ value: string; label: string }>;
  selectedValue: string | null;
  onSelect: (value: string) => void;
  testIDPrefix: string;
}

const UnitToggle: React.FC<UnitToggleProps> = ({
  label,
  options,
  selectedValue,
  onSelect,
  testIDPrefix,
}) => {
  const handlePress = (value: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(value);
  };

  return (
    <View style={styles.toggleContainer}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={styles.toggleButtons}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            style={[
              styles.toggleButton,
              selectedValue === option.value && styles.toggleButtonSelected,
              option.value === options[0].value && styles.toggleButtonLeft,
              option.value === options[options.length - 1].value && styles.toggleButtonRight,
            ]}
            onPress={() => handlePress(option.value)}
            testID={`${testIDPrefix}-${option.value}`}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedValue === option.value }}
            accessibilityLabel={option.label}
          >
            <Text
              style={[
                styles.toggleButtonText,
                selectedValue === option.value && styles.toggleButtonTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export const UnitsStep: React.FC<UnitsStepProps> = ({
  selectedWeight,
  selectedDistance,
  onSelectWeight,
  onSelectDistance,
  testID,
}) => {
  const { t } = useTranslation();

  const weightOptions = [
    { value: 'kg', label: t('onboarding.units.kg') },
    { value: 'lbs', label: t('onboarding.units.lbs') },
  ];

  const distanceOptions = [
    { value: 'km', label: t('onboarding.units.km') },
    { value: 'miles', label: t('onboarding.units.miles') },
  ];

  return (
    <OnboardingStep
      title={t('onboarding.units.title')}
      subtitle={t('onboarding.units.subtitle')}
      testID={testID}
    >
      <UnitToggle
        label={t('onboarding.units.weightLabel')}
        options={weightOptions}
        selectedValue={selectedWeight}
        onSelect={(value) => onSelectWeight(value as WeightUnit)}
        testIDPrefix="weight"
      />
      <View style={styles.spacer} />
      <UnitToggle
        label={t('onboarding.units.distanceLabel')}
        options={distanceOptions}
        selectedValue={selectedDistance}
        onSelect={(value) => onSelectDistance(value as DistanceUnit)}
        testIDPrefix="distance"
      />
    </OnboardingStep>
  );
};

const styles = StyleSheet.create({
  spacer: {
    height: Spacing.xl,
  },
  toggleContainer: {
    marginBottom: Spacing.md,
  },
  toggleLabel: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  toggleButtons: {
    flexDirection: 'row',
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.surface,
    borderWidth: 1,
    borderColor: Colors.state.border,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonLeft: {
    borderTopLeftRadius: BorderRadius.lg - 1,
    borderBottomLeftRadius: BorderRadius.lg - 1,
  },
  toggleButtonRight: {
    borderTopRightRadius: BorderRadius.lg - 1,
    borderBottomRightRadius: BorderRadius.lg - 1,
  },
  toggleButtonSelected: {
    backgroundColor: Colors.primary.main,
  },
  toggleButtonText: {
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.secondary,
  },
  toggleButtonTextSelected: {
    color: Colors.text.inverse,  // Dark text on yellow background
  },
});
