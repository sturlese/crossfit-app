/**
 * EditableWodHeader Component
 *
 * Displays WOD type badge and editable timeCap/rounds.
 * For EMOM workouts, only shows valid minute options (multiples of exercise count).
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from './design-system';
import { NumericInputModal } from './NumericInputModal';
import { WodType } from '../types/wodEditor';
import {
  getWodHeaderValidation,
  getWodTypeIcon,
} from '../utils/wodValidation';
import { useI18n } from '../contexts/I18nContext';

const WOD_TYPE_LABELS: Record<WodType, string> = {
  AMRAP: 'AMRAP',
  EMOM: 'EMOM',
  'For Time': 'For Time',
};

export interface EditableWodHeaderProps {
  /** The type of WOD (AMRAP, EMOM, For Time) */
  wodType: WodType;
  /** Current timeCap in minutes (for AMRAP/EMOM) */
  timeCap?: number;
  /** Current number of rounds (for For Time) */
  rounds?: number;
  /** Number of exercises in the WOD (needed for EMOM validation) */
  exerciseCount: number;
  /** Callback when timeCap is changed */
  onTimeCapChange?: (newTimeCap: number) => void;
  /** Callback when rounds is changed */
  onRoundsChange?: (newRounds: number) => void;
  /** Whether editing is disabled */
  disabled?: boolean;
  /** Test ID for testing */
  testID?: string;
}

/**
 * A header component that displays WOD type and editable time/rounds parameters.
 */
export const EditableWodHeader: React.FC<EditableWodHeaderProps> = ({
  wodType,
  timeCap,
  rounds,
  exerciseCount,
  onTimeCapChange,
  onRoundsChange,
  disabled = false,
  testID = 'editable-wod-header',
}) => {
  const { t } = useI18n();
  const [modalVisible, setModalVisible] = useState(false);

  // Determine which value to edit based on WOD type
  const currentValue = wodType === 'For Time' ? rounds : timeCap;
  const hasValue = currentValue !== undefined;

  // Get validation config for this WOD type
  const validation = hasValue
    ? getWodHeaderValidation({
        wodType,
        currentValue,
        exerciseCount,
      })
    : null;

  const handleValuePress = useCallback(() => {
    if (!disabled && hasValue) {
      setModalVisible(true);
    }
  }, [disabled, hasValue]);

  const handleSave = useCallback(
    (newValue: number) => {
      if (wodType === 'For Time' && onRoundsChange) {
        onRoundsChange(newValue);
      } else if (onTimeCapChange) {
        onTimeCapChange(newValue);
      }
      setModalVisible(false);
    },
    [wodType, onTimeCapChange, onRoundsChange]
  );

  const handleCancel = useCallback(() => {
    setModalVisible(false);
  }, []);

  const iconName = getWodTypeIcon(wodType);

  // Get translated unit labels
  const unitLabel = validation?.unitLabel === 'rounds'
    ? t('editWod.rounds')
    : t('editWod.minutes');

  // Modal title based on WOD type
  const modalTitle = wodType === 'For Time'
    ? t('editWod.editRounds')
    : t('editWod.editTimeCap');

  return (
    <View style={styles.container} testID={testID}>
      {/* WOD Type Badge */}
      <View style={styles.wodTypeChip}>
        <MaterialCommunityIcons
          name={iconName as any}
          size={18}
          color={Colors.text.secondary}
          style={styles.chipIcon}
        />
        <Text style={styles.wodTypeText}>{WOD_TYPE_LABELS[wodType]}</Text>
      </View>

      {/* Editable Value */}
      {hasValue && validation && (
        <TouchableOpacity
          onPress={handleValuePress}
          disabled={disabled}
          style={[styles.valueContainer, disabled && styles.disabled]}
          activeOpacity={0.7}
          testID={`${testID}-value`}
          accessibilityRole="button"
          accessibilityLabel={`${modalTitle}: ${currentValue} ${unitLabel}`}
          accessibilityHint={disabled ? undefined : 'Double tap to edit'}
        >
          <MaterialCommunityIcons
            name={wodType === 'For Time' ? 'repeat-variant' : 'timer-outline'}
            size={18}
            color={Colors.text.secondary}
            style={styles.valueIcon}
          />
          <Text style={styles.valueText}>
            {currentValue} {unitLabel}
          </Text>
        </TouchableOpacity>
      )}

      {/* Edit Modal */}
      {hasValue && validation && (
        <NumericInputModal
          visible={modalVisible}
          type={validation.field === 'rounds' ? 'rounds' : 'timeCap'}
          currentValue={currentValue}
          title={modalTitle}
          unit={unitLabel}
          onSave={handleSave}
          onCancel={handleCancel}
          min={validation.min}
          max={validation.max}
          step={validation.step}
          validOptions={validation.validOptions.length > 0 ? validation.validOptions : undefined}
          testID={`${testID}-modal`}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  wodTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.text.secondary,
    marginRight: Spacing.lg,
  },
  chipIcon: {
    marginRight: Spacing.xs,
  },
  wodTypeText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0.5,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background.tertiary,
  },
  valueIcon: {
    marginRight: Spacing.xs,
  },
  valueText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default EditableWodHeader;
