import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import { Colors, Spacing, Typography } from '../styles/designSystem';

interface LanguageOption {
  code: string;
  label: string;
}

interface LanguageDropdownProps {
  value: string;
  onChange: (language: string) => void;
  disabled?: boolean;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const { supportedLanguages, languageLabels } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  const options: LanguageOption[] = supportedLanguages.map(code => ({
    code,
    label: languageLabels[code] || code,
  }));

  const selectedLabel = languageLabels[value] || value;

  const handleSelect = (language: string) => {
    setIsOpen(false);
    onChange(language);
  };

  const renderOption = ({ item, index }: { item: LanguageOption; index: number }) => (
    <TouchableOpacity
      style={[
        styles.option,
        item.code === value && styles.selectedOption,
        index === options.length - 1 && styles.lastOption,
      ]}
      onPress={() => handleSelect(item.code)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.optionText,
          item.code === value && styles.selectedOptionText,
        ]}
      >
        {item.label}
      </Text>
      {item.code === value && (
        <MaterialCommunityIcons
          name="check"
          size={18}
          color={Colors.text.inverse}
          style={styles.checkIcon}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        style={[
          styles.dropdown,
          disabled && styles.dropdownDisabled,
        ]}
        onPress={() => !disabled && setIsOpen(true)}
        activeOpacity={0.7}
        disabled={disabled}
      >
        <Text style={[styles.dropdownText, disabled && styles.dropdownTextDisabled]}>
          {selectedLabel}
        </Text>
        <MaterialCommunityIcons
          name="chevron-down"
          size={20}
          color={disabled ? Colors.text.muted : Colors.text.secondary}
          style={[
            styles.chevron,
            isOpen && styles.chevronOpen,
          ]}
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.modalContent}>
            <FlatList
              data={options}
              renderItem={renderOption}
              keyExtractor={(item) => item.code}
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.state.inactive,
    borderRadius: 4,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 0,
    borderWidth: 1,
    borderColor: Colors.state.border,
    height: 32,
    minWidth: 180,
  },
  dropdownDisabled: {
    opacity: 0.5,
  },
  dropdownText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    flex: 1,
    lineHeight: 22,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  dropdownTextDisabled: {
    color: Colors.text.muted,
  },
  chevron: {
    marginLeft: Spacing.sm,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.background.secondary,
    borderRadius: 4,
    minWidth: 280,
    maxWidth: 320,
    marginHorizontal: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 24,
    overflow: 'hidden',
  },
  modalTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
    textAlign: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  optionsList: {
    flexGrow: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  lastOption: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  selectedOption: {
    backgroundColor: Colors.primary.main,
  },
  optionText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    flex: 1,
  },
  selectedOptionText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontWeight: Typography.weights.semibold,
  },
  checkIcon: {
    marginLeft: 12,
  },
});