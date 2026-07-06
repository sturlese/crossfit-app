import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { WodType } from '../../types/wodEditor';
import { useI18n } from '../../contexts/I18nContext';

interface WodConfigStepProps {
  wodType: WodType;
  timeCap: number | null;
  rounds: number | null;
  onTimeCapChange: (value: number) => void;
  onRoundsChange: (value: number) => void;
  testID?: string;
}

// Time options in minutes for AMRAP/EMOM
const TIME_OPTIONS = [5, 10, 12, 15, 20, 25, 30];

// Rounds options for For Time
const ROUNDS_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const WodConfigStep: React.FC<WodConfigStepProps> = React.memo(({
  wodType,
  timeCap,
  rounds,
  onTimeCapChange,
  onRoundsChange,
  testID = 'wod-config-step',
}) => {
  const { t } = useI18n();

  const handleIncrement = useCallback(() => {
    if (wodType === 'For Time') {
      const current = rounds || 1;
      if (current < 10) {
        onRoundsChange(current + 1);
      }
    } else {
      const current = timeCap || 5;
      if (current < 60) {
        onTimeCapChange(current + 1);
      }
    }
  }, [wodType, timeCap, rounds, onTimeCapChange, onRoundsChange]);

  const handleDecrement = useCallback(() => {
    if (wodType === 'For Time') {
      const current = rounds || 1;
      if (current > 1) {
        onRoundsChange(current - 1);
      }
    } else {
      const current = timeCap || 5;
      if (current > 1) {
        onTimeCapChange(current - 1);
      }
    }
  }, [wodType, timeCap, rounds, onTimeCapChange, onRoundsChange]);

  const renderQuickOptions = () => {
    if (wodType === 'For Time') {
      return (
        <View style={styles.quickOptionsContainer}>
          {ROUNDS_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.quickOption,
                rounds === option && styles.quickOptionSelected,
              ]}
              onPress={() => onRoundsChange(option)}
              testID={`${testID}-rounds-${option}`}
            >
              <Text style={[
                styles.quickOptionText,
                rounds === option && styles.quickOptionTextSelected,
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    return (
      <View style={styles.quickOptionsContainer}>
        {TIME_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.quickOption,
              timeCap === option && styles.quickOptionSelected,
            ]}
            onPress={() => onTimeCapChange(option)}
            testID={`${testID}-time-${option}`}
          >
            <Text style={[
              styles.quickOptionText,
              timeCap === option && styles.quickOptionTextSelected,
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const currentValue = wodType === 'For Time' ? rounds : timeCap;
  const unitLabel = wodType === 'For Time'
    ? t('workoutBuilder.rounds')
    : t('workoutBuilder.minutes');
  const configTitle = wodType === 'For Time'
    ? t('workoutBuilder.configRounds')
    : t('workoutBuilder.configTime');

  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.typeHeader}>
        <Text style={styles.typeLabel}>{wodType}</Text>
      </View>

      <Text style={styles.title}>{configTitle}</Text>

      {/* Main value display with increment/decrement */}
      <View style={styles.valueContainer}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={handleDecrement}
          disabled={currentValue === 1}
          testID={`${testID}-decrement`}
          accessibilityRole="button"
          accessibilityLabel={t('common.decrease')}
          accessibilityState={{ disabled: currentValue === 1 }}
        >
          <MaterialCommunityIcons
            name="minus"
            size={28}
            color={currentValue === 1 ? Colors.text.disabled : Colors.primary.main}
          />
        </TouchableOpacity>

        <View style={styles.valueDisplay}>
          <Text style={styles.valueText}>{currentValue || '-'}</Text>
          <Text style={styles.unitText}>{unitLabel}</Text>
        </View>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={handleIncrement}
          disabled={wodType === 'For Time' ? (rounds || 0) >= 10 : (timeCap || 0) >= 60}
          testID={`${testID}-increment`}
          accessibilityRole="button"
          accessibilityLabel={t('common.increase')}
          accessibilityState={{ disabled: wodType === 'For Time' ? (rounds || 0) >= 10 : (timeCap || 0) >= 60 }}
        >
          <MaterialCommunityIcons
            name="plus"
            size={28}
            color={Colors.primary.main}
          />
        </TouchableOpacity>
      </View>

      {/* Quick select options */}
      <Text style={styles.quickSelectLabel}>{t('workoutBuilder.quickSelect')}</Text>
      {renderQuickOptions()}

      {/* EMOM hint */}
      {wodType === 'EMOM' && (
        <View style={styles.hintContainer}>
          <MaterialCommunityIcons
            name="information-outline"
            size={16}
            color={Colors.text.secondary}
          />
          <Text style={styles.hintText}>{t('workoutBuilder.emomHint')}</Text>
        </View>
      )}
    </View>
  );
});

WodConfigStep.displayName = 'WodConfigStep';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
  },
  typeHeader: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  typeLabel: {
    color: Colors.primary.main,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  valueDisplay: {
    alignItems: 'center',
    minWidth: 120,
  },
  valueText: {
    color: Colors.text.primary,
    fontSize: 64,
    fontWeight: Typography.weights.bold,
    lineHeight: 72,
  },
  unitText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginTop: -Spacing.xs,
  },
  quickSelectLabel: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  quickOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  quickOption: {
    minWidth: 48,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.state.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickOptionSelected: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  quickOptionText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  quickOptionTextSelected: {
    color: Colors.text.inverse,  // Dark text on yellow background
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
  },
  hintText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    flex: 1,
  },
});
