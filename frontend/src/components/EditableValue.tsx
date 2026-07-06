import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from './design-system';
import { EditableValueType, VALUE_CONSTRAINTS } from '../types/wodEditor';

export interface EditableValueProps {
  /** The type of value being edited */
  type: EditableValueType;
  /** The current value */
  value: number;
  /** Optional unit to display (e.g., 'kg', 'lbs', 'cal', 'meters') */
  unit?: string;
  /** Label to show (e.g., 'reps') - if not provided, only value and unit are shown */
  label?: string;
  /** Callback when the value is tapped for editing */
  onPress: () => void;
  /** Whether editing is disabled */
  disabled?: boolean;
  /** Test ID for testing */
  testID?: string;
}

/** Colors for different value types - unified neutral gray */
const VALUE_COLORS: Record<EditableValueType, string> = {
  reps: Colors.metric.default,        // Neutral gray
  weight: Colors.metric.default,      // Neutral gray
  calories: Colors.metric.default,    // Neutral gray
  distance: Colors.metric.default,    // Neutral gray
  timeCap: Colors.metric.default,     // Neutral gray
  rounds: Colors.metric.default,      // Neutral gray
};

/**
 * A tappable value component that displays a colored value with optional unit and label.
 * When tapped, it triggers the onPress callback to open an editing modal.
 */
export const EditableValue: React.FC<EditableValueProps> = ({
  type,
  value,
  unit,
  label,
  onPress,
  disabled = false,
  testID,
}) => {
  const color = VALUE_COLORS[type] || Colors.text.secondary;

  const formatValue = () => {
    if (label) {
      return `${value} ${label}`;
    }
    if (unit) {
      return `${value} ${unit}`;
    }
    return `${value}`;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.container,
        disabled && styles.disabled,
      ]}
      activeOpacity={0.7}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${label || type}: ${value}${unit ? ` ${unit}` : ''}`}
      accessibilityHint="Double tap to edit this value"
    >
      <Text style={[styles.text, { color }]}>
        {formatValue()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xs / 2,
    paddingHorizontal: Spacing.xs,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: Typography.sizes.md - 1, // 15px to match existing style
    fontWeight: Typography.weights.regular,
  },
});

export default EditableValue;
