import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { useI18n } from '../../contexts/I18nContext';

interface WorkoutNameInputProps {
  value: string;
  onChange: (name: string) => void;
  suggestedName?: string;
  testID?: string;
}

export const WorkoutNameInput: React.FC<WorkoutNameInputProps> = React.memo(({
  value,
  onChange,
  suggestedName,
  testID = 'workout-name-input',
}) => {
  const { t } = useI18n();
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = useCallback(() => {
    onChange('');
  }, [onChange]);

  // Use suggested name as placeholder
  const placeholderText = suggestedName || t('workoutBuilder.namePlaceholder');

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>{t('workoutBuilder.workoutName')}</Text>
      <Text style={styles.hint}>{t('workoutBuilder.nameHint')}</Text>

      <View style={[styles.inputContainer, isFocused && styles.inputContainerFocused]}>
        <MaterialCommunityIcons
          name="pencil-outline"
          size={20}
          color={isFocused ? Colors.primary.main : Colors.text.secondary}
        />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholderText}
          placeholderTextColor={Colors.text.secondary}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={100}
          testID={`${testID}-field`}
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={handleClear}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            testID={`${testID}-clear`}
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={20}
              color={Colors.text.tertiary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

WorkoutNameInput.displayName = 'WorkoutNameInput';

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  hint: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  inputContainerFocused: {
    borderColor: Colors.primary.main,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.text.primary,
    padding: 0,
  },
});
