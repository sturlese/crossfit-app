import React, { forwardRef, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import { translateMaterial } from '../utils/translationHelpers';
import { Colors, Spacing, Typography, BorderRadius } from './design-system';
import { EQUIPMENT_ICONS } from '../constants/equipment';

interface EquipmentBottomSheetProps {
  materials: string[];
  excludedMaterials: string[];
  onToggleMaterial: (material: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onClose: () => void;
}

interface EquipmentChipProps {
  material: string;
  isExcluded: boolean;
  onToggle: () => void;
  label: string;
}

const EquipmentChip: React.FC<EquipmentChipProps> = ({
  material,
  isExcluded,
  onToggle,
  label,
}) => {
  const iconName = EQUIPMENT_ICONS[material] || 'help-circle-outline';
  const isAvailable = !isExcluded;

  return (
    <TouchableOpacity
      style={[styles.chip, isAvailable && styles.chipSelected]}
      onPress={onToggle}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isAvailable }}
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons
        name={iconName as any}
        size={20}
        color={isAvailable ? Colors.primary.main : Colors.text.secondary}
        style={styles.chipIcon}
      />
      <Text style={[styles.chipLabel, isAvailable && styles.chipLabelSelected]}>
        {label}
      </Text>
      {isAvailable && (
        <MaterialCommunityIcons
          name="check-circle"
          size={18}
          color={Colors.primary.main}
          style={styles.checkIcon}
        />
      )}
    </TouchableOpacity>
  );
};

export const EquipmentBottomSheet = forwardRef<BottomSheetModal, EquipmentBottomSheetProps>(
  ({ materials, excludedMaterials, onToggleMaterial, onSelectAll, onDeselectAll, onClose }, ref) => {
    const { t } = useI18n();

    const snapPoints = useMemo(() => ['70%'], []);

    const availableCount = materials.length - excludedMaterials.length;

    const renderBackdrop = useCallback(
      (props: BottomSheetDefaultBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    const handleSheetChanges = useCallback((index: number) => {
      if (index === -1) {
        onClose();
      }
    }, [onClose]);

    const allSelected = excludedMaterials.length === 0;
    const noneSelected = excludedMaterials.length === materials.length;

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.background}
        enableDismissOnClose={true}
        enablePanDownToClose={true}
      >
        <BottomSheetView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('generator.equipmentSheet.title')}</Text>
            <Text style={styles.headerSubtitle}>
              {allSelected
                ? t('generator.equipmentRow.allAvailable')
                : t('generator.equipmentSheet.subtitle', {
                    available: availableCount,
                    total: materials.length
                  })}
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, allSelected && styles.actionButtonDisabled]}
              onPress={onSelectAll}
              disabled={allSelected}
            >
              <Text style={[styles.actionButtonText, allSelected && styles.actionButtonTextDisabled]}>
                {t('generator.equipmentSheet.selectAll')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, noneSelected && styles.actionButtonDisabled]}
              onPress={onDeselectAll}
              disabled={noneSelected}
            >
              <Text style={[styles.actionButtonText, noneSelected && styles.actionButtonTextDisabled]}>
                {t('generator.equipmentSheet.deselectAll')}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.chipsContainer}
            showsVerticalScrollIndicator={false}
          >
            {materials.map((material) => (
              <EquipmentChip
                key={material}
                material={material}
                isExcluded={excludedMaterials.includes(material)}
                onToggle={() => onToggleMaterial(material)}
                label={translateMaterial(material, t)}
              />
            ))}
          </ScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

EquipmentBottomSheet.displayName = 'EquipmentBottomSheet';

const styles = StyleSheet.create({
  background: {
    backgroundColor: Colors.background.primary,
  },
  handle: {
    backgroundColor: '#525252',
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background.secondary,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  actionButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontSize: Typography.sizes.sm,
    color: Colors.primary.main,
    fontWeight: Typography.weights.medium,
  },
  actionButtonTextDisabled: {
    color: Colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  chipSelected: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.primary.main + '10',
  },
  chipIcon: {
    marginRight: Spacing.xs,
  },
  chipLabel: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
  },
  chipLabelSelected: {
    color: Colors.text.primary,
    fontWeight: Typography.weights.medium,
  },
  checkIcon: {
    marginLeft: Spacing.xs,
  },
});
