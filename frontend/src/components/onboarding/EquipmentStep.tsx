import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { OnboardingStep } from './OnboardingStep';
import { Colors, Spacing, Typography, BorderRadius } from '../../styles/designSystem';
import { EQUIPMENT_LIST, EQUIPMENT_ICONS, EquipmentType } from '../../constants/equipment';
import { translateMaterial } from '../../utils/translationHelpers';

// Re-export for backwards compatibility
export const ALL_EQUIPMENT = EQUIPMENT_LIST;
export type { EquipmentType };

interface EquipmentStepProps {
  selectedEquipment: EquipmentType[];
  onToggleEquipment: (equipment: EquipmentType) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  testID?: string;
}

interface EquipmentChipProps {
  equipment: EquipmentType;
  selected: boolean;
  onToggle: () => void;
  label: string;
}

const EquipmentChip: React.FC<EquipmentChipProps> = ({
  equipment,
  selected,
  onToggle,
  label,
}) => {
  const iconName = EQUIPMENT_ICONS[equipment] || 'help-circle-outline';
  const iconColor = selected ? Colors.primary.main : Colors.text.secondary;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  return (
    <Pressable
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={handlePress}
      testID={`equipment-${equipment.replace(/\s+/g, '-')}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <View style={styles.chipIcon}>
        <MaterialCommunityIcons
          name={iconName as any}
          size={20}
          color={iconColor}
        />
      </View>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
        {label}
      </Text>
      {selected && (
        <MaterialCommunityIcons
          name="check-circle"
          size={18}
          color={Colors.primary.main}
          style={styles.checkIcon}
        />
      )}
    </Pressable>
  );
};

export const EquipmentStep: React.FC<EquipmentStepProps> = ({
  selectedEquipment,
  onToggleEquipment,
  onSelectAll,
  onDeselectAll,
  testID,
}) => {
  const { t } = useTranslation();

  const allSelected = selectedEquipment.length === ALL_EQUIPMENT.length;
  const noneSelected = selectedEquipment.length === 0;

  const handleSelectAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectAll();
  };

  const handleDeselectAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDeselectAll();
  };

  return (
    <OnboardingStep
      title={t('onboarding.equipment.title')}
      subtitle={t('onboarding.equipment.subtitle')}
      testID={testID}
    >
      <View style={styles.actionButtons}>
        <Pressable
          style={[styles.actionButton, allSelected && styles.actionButtonDisabled]}
          onPress={handleSelectAll}
          disabled={allSelected}
          testID="select-all-equipment"
          accessibilityLabel={t('onboarding.equipment.selectAll')}
        >
          <Text style={[styles.actionButtonText, allSelected && styles.actionButtonTextDisabled]}>
            {t('onboarding.equipment.selectAll')}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, noneSelected && styles.actionButtonDisabled]}
          onPress={handleDeselectAll}
          disabled={noneSelected}
          testID="deselect-all-equipment"
          accessibilityLabel={t('onboarding.equipment.deselectAll')}
        >
          <Text style={[styles.actionButtonText, noneSelected && styles.actionButtonTextDisabled]}>
            {t('onboarding.equipment.deselectAll')}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.chipsContainer}
        showsVerticalScrollIndicator={false}
      >
        {ALL_EQUIPMENT.map((equipment) => (
          <EquipmentChip
            key={equipment}
            equipment={equipment}
            selected={selectedEquipment.includes(equipment)}
            onToggle={() => onToggleEquipment(equipment)}
            label={translateMaterial(equipment, t)}
          />
        ))}
      </ScrollView>

      <View style={styles.infoContainer}>
        <MaterialCommunityIcons
          name="information-outline"
          size={16}
          color={Colors.text.tertiary}
        />
        <Text style={styles.infoText}>
          {t('onboarding.equipment.infoText')}
        </Text>
      </View>
    </OnboardingStep>
  );
};

const styles = StyleSheet.create({
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  actionButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyMedium,
    color: Colors.primary.main,
    fontWeight: Typography.weights.medium,
  },
  actionButtonTextDisabled: {
    color: Colors.text.tertiary,
  },
  scrollView: {
    maxHeight: 280,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  chipSelected: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.primary.main + '15',
  },
  chipIcon: {
    marginRight: Spacing.xs,
  },
  chipLabel: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.secondary,
  },
  chipLabelSelected: {
    color: Colors.text.primary,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
  },
  checkIcon: {
    marginLeft: Spacing.xs,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  infoText: {
    flex: 1,
    marginLeft: Spacing.xs,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.tertiary,
    lineHeight: Typography.sizes.small * 1.4,
  },
});
