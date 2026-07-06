import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from './design-system';
import { EditableValueType, VALUE_CONSTRAINTS } from '../types/wodEditor';

export interface NumericInputModalProps {
  /** Whether the modal is visible */
  visible: boolean;
  /** The type of value being edited */
  type: EditableValueType;
  /** The current value */
  currentValue: number;
  /** Optional unit to display */
  unit?: string;
  /** Title to display in the modal */
  title: string;
  /** Callback when save is pressed */
  onSave: (value: number) => void;
  /** Callback when cancel is pressed or modal is dismissed */
  onCancel: () => void;
  /** Optional custom min value (overrides default) */
  min?: number;
  /** Optional custom max value (overrides default) */
  max?: number;
  /** Optional custom step value (overrides default) */
  step?: number;
  /** Optional array of valid options (for EMOM picker) */
  validOptions?: number[];
  /** Test ID for testing */
  testID?: string;
}

/**
 * Modal component for editing numeric values with increment/decrement buttons
 * and direct input capability.
 */
export const NumericInputModal: React.FC<NumericInputModalProps> = ({
  visible,
  type,
  currentValue,
  unit,
  title,
  onSave,
  onCancel,
  min: customMin,
  max: customMax,
  step: customStep,
  validOptions,
  testID,
}) => {
  const [value, setValue] = useState(currentValue);
  const [inputText, setInputText] = useState(String(currentValue));
  const inputRef = useRef<TextInput>(null);

  const constraints = VALUE_CONSTRAINTS[type] || { min: 0, max: 100, step: 1 };
  const min = customMin ?? constraints.min;
  const max = customMax ?? constraints.max;
  const step = customStep ?? constraints.step;

  // Reset value when modal opens
  useEffect(() => {
    if (visible) {
      setValue(currentValue);
      setInputText(String(currentValue));
    }
  }, [visible, currentValue]);

  const handleIncrement = () => {
    if (validOptions) {
      const currentIndex = validOptions.indexOf(value);
      if (currentIndex < validOptions.length - 1) {
        const newValue = validOptions[currentIndex + 1];
        setValue(newValue);
        setInputText(String(newValue));
      }
    } else {
      const newValue = Math.min(value + step, max);
      setValue(newValue);
      setInputText(String(newValue));
    }
  };

  const handleDecrement = () => {
    if (validOptions) {
      const currentIndex = validOptions.indexOf(value);
      if (currentIndex > 0) {
        const newValue = validOptions[currentIndex - 1];
        setValue(newValue);
        setInputText(String(newValue));
      }
    } else {
      const newValue = Math.max(value - step, min);
      setValue(newValue);
      setInputText(String(newValue));
    }
  };

  const handleTextChange = (text: string) => {
    setInputText(text);

    // Allow empty string while typing
    if (text === '') return;

    const parsed = parseFloat(text);
    if (!isNaN(parsed)) {
      // Constrain to valid range
      const constrained = Math.max(min, Math.min(max, parsed));

      // For validOptions, snap to nearest valid option
      if (validOptions && validOptions.length > 0) {
        let nearest = validOptions[0];
        let minDiff = Math.abs(constrained - nearest);
        for (const opt of validOptions) {
          const diff = Math.abs(constrained - opt);
          if (diff < minDiff) {
            minDiff = diff;
            nearest = opt;
          }
        }
        setValue(nearest);
      } else {
        setValue(constrained);
      }
    }
  };

  const handleTextBlur = () => {
    // On blur, sync the input text with the current value
    setInputText(String(value));
  };

  const handleSave = () => {
    onSave(value);
  };

  const canIncrement = validOptions
    ? validOptions.indexOf(value) < validOptions.length - 1
    : value < max;

  const canDecrement = validOptions
    ? validOptions.indexOf(value) > 0
    : value > min;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onCancel}
      testID={testID}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onCancel} />
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity
              onPress={onCancel}
              style={styles.closeButton}
              testID={`${testID}-close`}
            >
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={Colors.text.secondary}
              />
            </TouchableOpacity>
          </View>

          {/* Value editor */}
          <View style={styles.valueContainer}>
            <TouchableOpacity
              onPress={handleDecrement}
              disabled={!canDecrement}
              style={[styles.button, !canDecrement && styles.buttonDisabled]}
              testID={`${testID}-decrement`}
            >
              <MaterialCommunityIcons
                name="minus"
                size={28}
                color={canDecrement ? Colors.primary.main : Colors.state.disabled}
              />
            </TouchableOpacity>

            <View style={styles.inputContainer}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                value={inputText}
                onChangeText={handleTextChange}
                onBlur={handleTextBlur}
                keyboardType="numeric"
                selectTextOnFocus
                testID={`${testID}-input`}
              />
              {unit && <Text style={styles.unit}>{unit}</Text>}
            </View>

            <TouchableOpacity
              onPress={handleIncrement}
              disabled={!canIncrement}
              style={[styles.button, !canIncrement && styles.buttonDisabled]}
              testID={`${testID}-increment`}
            >
              <MaterialCommunityIcons
                name="plus"
                size={28}
                color={canIncrement ? Colors.primary.main : Colors.state.disabled}
              />
            </TouchableOpacity>
          </View>

          {/* Range indicator */}
          <Text style={styles.rangeText}>
            {validOptions
              ? `${t('editWod.validValues')}: ${validOptions.join(', ')}`
              : `${min} - ${max}`}
          </Text>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[styles.actionButton, styles.cancelButton]}
              testID={`${testID}-cancel`}
            >
              <Text style={styles.cancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.actionButton, styles.saveButton]}
              testID={`${testID}-save`}
            >
              <Text style={styles.saveText}>{t('common.save')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// Simple translation function placeholder - will be replaced by useI18n hook in usage
const t = (key: string) => {
  const translations: Record<string, string> = {
    'editWod.validValues': 'Valid',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
  };
  return translations[key] || key;
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  container: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '85%',
    maxWidth: 320,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.lg,
    minWidth: 100,
  },
  input: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.huge,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    minWidth: 60,
    paddingVertical: Spacing.sm,
  },
  unit: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.lg,
    marginLeft: Spacing.xs,
  },
  rangeText: {
    color: Colors.text.muted,
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.background.tertiary,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  saveButton: {
    backgroundColor: Colors.primary.main,
  },
  cancelText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  saveText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
});

export default NumericInputModal;
