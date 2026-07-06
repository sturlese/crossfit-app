import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { WodType } from '../../types/wodEditor';
import { useI18n } from '../../contexts/I18nContext';

interface WodTypeSelectorProps {
  selectedType: WodType | null;
  onTypeSelect: (type: WodType) => void;
  testID?: string;
}

interface WodTypeOption {
  type: WodType;
  icon: string;
  descriptionKey: string;
}

const WOD_TYPE_OPTIONS: WodTypeOption[] = [
  {
    type: 'AMRAP',
    icon: 'timer-outline',
    descriptionKey: 'workoutBuilder.amrapDescription',
  },
  {
    type: 'EMOM',
    icon: 'clock-time-four-outline',
    descriptionKey: 'workoutBuilder.emomDescription',
  },
  {
    type: 'For Time',
    icon: 'flag-checkered',
    descriptionKey: 'workoutBuilder.forTimeDescription',
  },
];

export const WodTypeSelector: React.FC<WodTypeSelectorProps> = React.memo(({
  selectedType,
  onTypeSelect,
  testID = 'wod-type-selector',
}) => {
  const { t } = useI18n();

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.title}>{t('workoutBuilder.selectType')}</Text>
      <View style={styles.optionsContainer}>
        {WOD_TYPE_OPTIONS.map((option) => {
          const isSelected = selectedType === option.type;
          return (
            <TouchableOpacity
              key={option.type}
              style={[
                styles.optionCard,
                isSelected && styles.optionCardSelected,
              ]}
              onPress={() => onTypeSelect(option.type)}
              activeOpacity={0.7}
              testID={`${testID}-${option.type.replace(' ', '-').toLowerCase()}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${option.type}. ${t(option.descriptionKey)}`}
            >
              <View style={[
                styles.iconContainer,
                isSelected && styles.iconContainerSelected,
              ]}>
                <MaterialCommunityIcons
                  name={option.icon as any}
                  size={32}
                  color={isSelected ? Colors.text.inverse : Colors.primary.main}
                />
              </View>
              <Text style={[
                styles.optionTitle,
                isSelected && styles.optionTitleSelected,
              ]}>
                {option.type}
              </Text>
              <Text style={styles.optionDescription}>
                {t(option.descriptionKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

WodTypeSelector.displayName = 'WodTypeSelector';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
  },
  title: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: Spacing.md,
  },
  optionCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.state.border,
    alignItems: 'center',
  },
  optionCardSelected: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.background.tertiary,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  iconContainerSelected: {
    backgroundColor: Colors.primary.main,
  },
  optionTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.xs,
  },
  optionTitleSelected: {
    color: Colors.primary.main,
  },
  optionDescription: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
  },
});
