import React, { forwardRef, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import { Colors, Spacing, Typography, BorderRadius } from './design-system';

interface SoftOnZone {
  key: string;
  label: string;
  icon: string;
}

interface SoftOnBottomSheetProps {
  zones: SoftOnZone[];
  selectedZones: string[];
  onToggleZone: (zone: string) => void;
  onClose: () => void;
}

interface ZoneChipProps {
  zone: SoftOnZone;
  isSelected: boolean;
  onToggle: () => void;
}

const ZoneChip: React.FC<ZoneChipProps> = ({
  zone,
  isSelected,
  onToggle,
}) => {
  return (
    <TouchableOpacity
      style={[styles.chip, isSelected && styles.chipSelected]}
      onPress={onToggle}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={zone.label}
    >
      <MaterialCommunityIcons
        name={zone.icon as any}
        size={24}
        color={isSelected ? Colors.primary.main : Colors.text.secondary}
        style={styles.chipIcon}
      />
      <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
        {zone.label}
      </Text>
      {isSelected && (
        <MaterialCommunityIcons
          name="check-circle"
          size={20}
          color={Colors.primary.main}
          style={styles.checkIcon}
        />
      )}
    </TouchableOpacity>
  );
};

export const SoftOnBottomSheet = forwardRef<BottomSheetModal, SoftOnBottomSheetProps>(
  ({ zones, selectedZones, onToggleZone, onClose }, ref) => {
    const { t } = useI18n();

    const snapPoints = useMemo(() => ['45%'], []);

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
            <Text style={styles.title}>{t('generator.goSoftOn')}</Text>
            <Text style={styles.headerSubtitle}>
              {t('generator.selectBodyAreas')}
            </Text>
          </View>

          <View style={styles.zonesContainer}>
            {zones.map((zone) => (
              <ZoneChip
                key={zone.key}
                zone={zone}
                isSelected={selectedZones.includes(zone.key)}
                onToggle={() => onToggleZone(zone.key)}
              />
            ))}
          </View>

          <View style={styles.infoContainer}>
            <MaterialCommunityIcons
              name="information-outline"
              size={16}
              color={Colors.text.tertiary}
            />
            <Text style={styles.infoText}>
              {t('generator.softOnInfo')}
            </Text>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

SoftOnBottomSheet.displayName = 'SoftOnBottomSheet';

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
    marginBottom: Spacing.lg,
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
  zonesContainer: {
    gap: Spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  chipSelected: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.primary.main + '15',
  },
  chipIcon: {
    marginRight: Spacing.md,
  },
  chipLabel: {
    flex: 1,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
    color: Colors.text.secondary,
  },
  chipLabelSelected: {
    color: Colors.text.primary,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  checkIcon: {
    marginLeft: Spacing.sm,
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
    fontFamily: Typography.fonts.body,
    color: Colors.text.tertiary,
    lineHeight: Typography.sizes.sm * 1.5,
  },
});
