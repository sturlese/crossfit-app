import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
  Pressable,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Colors,
  ComponentTokens,
  Spacing,
  Typography,
  BorderRadius,
  Animation,
  withOpacity,
} from '../../styles/designSystem';

// ============================================================================
// TYPES
// ============================================================================
export interface SelectorOption {
  /** Unique option value */
  value: string;
  /** Display label */
  label: string;
  /** Optional icon name (MaterialCommunityIcons) */
  icon?: string;
  /** Optional emoji */
  emoji?: string;
  /** Disabled state */
  disabled?: boolean;
}

export interface SelectorProps {
  /** Available options */
  options: SelectorOption[];
  /** Selected values (for multi-select) */
  selectedValues?: string[];
  /** Selected value (for single-select) */
  selectedValue?: string;
  /** Handler for single-select changes */
  onValueChange?: (value: string) => void;
  /** Handler for multi-select toggle */
  onToggleValue?: (value: string) => void;
  /** Selector type */
  type?: 'single' | 'multi';
  /** Visual variant */
  variant?: 'chip' | 'button' | 'toggle';
  /** Number of columns (for chips) */
  numColumns?: number;
  /** Show checkmark on selected items */
  showCheckmark?: boolean;
  /** Custom styles */
  style?: ViewStyle;
  /** Testing ID */
  testID?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ============================================================================
// SINGLE OPTION COMPONENT
// ============================================================================
interface OptionItemProps {
  option: SelectorOption;
  selected: boolean;
  variant: SelectorProps['variant'];
  numColumns: number;
  showCheckmark: boolean;
  onPress: () => void;
  testID?: string;
}

const OptionItem: React.FC<OptionItemProps> = ({
  option,
  selected,
  variant,
  numColumns,
  showCheckmark,
  onPress,
  testID,
}) => {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.96, Animation.spring.stiff);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring.smooth);
  };

  const handlePress = () => {
    if (!option.disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const optionStyles = getOptionStyles(variant, selected, option.disabled, numColumns);
  const layoutStyle = getOptionLayoutStyle(variant, numColumns);

  return (
    <AnimatedPressable
      style={[optionStyles.container, layoutStyle, animatedStyle]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={option.disabled}
      testID={testID}
    >
      {/* Icon or emoji */}
      {option.icon && (
        <MaterialCommunityIcons
          name={option.icon as any}
          size={variant === 'chip' ? 18 : 20}
          color={optionStyles.iconColor}
          style={styles.optionIcon}
        />
      )}
      {option.emoji && !option.icon && (
        <Text style={[styles.optionEmoji, { color: optionStyles.iconColor }]}>
          {option.emoji}
        </Text>
      )}

      {/* Label */}
      <Text
        style={optionStyles.text}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {option.label}
      </Text>

      {/* Checkmark for selected items (chip variant) */}
      {showCheckmark && selected && variant === 'chip' && (
        <MaterialCommunityIcons
          name="check"
          size={16}
          color={Colors.primary.main}
          style={styles.checkmark}
        />
      )}
    </AnimatedPressable>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const Selector: React.FC<SelectorProps> = ({
  options,
  selectedValues = [],
  selectedValue,
  onValueChange,
  onToggleValue,
  type = 'multi',
  variant = 'chip',
  numColumns = 2,
  showCheckmark = false,
  style,
  testID,
}) => {
  const handlePress = (value: string) => {
    if (type === 'single' && onValueChange) {
      onValueChange(value);
    } else if (type === 'multi' && onToggleValue) {
      onToggleValue(value);
    }
  };

  const isSelected = (value: string): boolean => {
    if (type === 'single') {
      return selectedValue === value;
    }
    return selectedValues.includes(value);
  };

  const containerStyles = getContainerStyles(variant);

  return (
    <View style={[containerStyles, style]} testID={testID}>
      {options.map((option) => (
        <OptionItem
          key={option.value}
          option={option}
          selected={isSelected(option.value)}
          variant={variant}
          numColumns={numColumns}
          showCheckmark={showCheckmark}
          onPress={() => handlePress(option.value)}
          testID={testID ? `${testID}-option-${option.value}` : undefined}
        />
      ))}
    </View>
  );
};

// ============================================================================
// STYLES HELPER FUNCTIONS
// ============================================================================
const getContainerStyles = (variant: SelectorProps['variant']): ViewStyle => {
  switch (variant) {
    case 'toggle':
      return {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        gap: Spacing.sm,
      };
    case 'button':
      return {
        flexDirection: 'column',
        gap: Spacing.sm,
        width: '100%',
      };
    default: // chip
      return {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        width: '100%',
        gap: Spacing.sm,
      };
  }
};

const getOptionStyles = (
  variant: SelectorProps['variant'],
  selected: boolean,
  disabled?: boolean,
  numColumns?: number
) => {
  const baseStyles = {
    container: {} as ViewStyle,
    text: {} as TextStyle,
    iconColor: Colors.text.secondary as string,
  };

  // New Incubus color scheme
  const backgroundColor = selected
    ? withOpacity(Colors.primary.main, 0.15) // Semi-transparent primary
    : Colors.background.surface;

  const textColor = selected
    ? Colors.text.primary
    : Colors.text.secondary;

  const borderColor = selected
    ? Colors.primary.main
    : Colors.state.border;

  baseStyles.iconColor = selected ? Colors.primary.main : Colors.text.secondary;

  switch (variant) {
    case 'toggle':
      baseStyles.container = {
        flex: 1,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        borderRadius: BorderRadius.sm,
        backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: selected ? 1.5 : 1,
        borderColor,
        opacity: disabled ? 0.5 : 1,
      };
      baseStyles.text = {
        color: textColor,
        fontSize: Typography.sizes.body,
        fontFamily: selected ? Typography.fonts.bodySemibold : Typography.fonts.bodyMedium,
        fontWeight: selected ? Typography.weights.semibold : Typography.weights.medium,
        textAlign: 'center',
      };
      break;

    case 'button':
      baseStyles.container = {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.md,
        backgroundColor,
        borderWidth: selected ? 1.5 : 1,
        borderColor,
        opacity: disabled ? 0.5 : 1,
      };
      baseStyles.text = {
        color: textColor,
        fontSize: Typography.sizes.bodyLarge,
        fontFamily: selected ? Typography.fonts.bodySemibold : Typography.fonts.bodyMedium,
        fontWeight: selected ? Typography.weights.semibold : Typography.weights.medium,
        flex: 1,
      };
      break;

    default: // chip
      baseStyles.container = {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm + 2, // Slightly more padding
        borderRadius: BorderRadius.sm,
        backgroundColor,
        borderWidth: selected ? 1.5 : 1,
        borderColor,
        minWidth: numColumns === 3 ? 90 : 100,
        opacity: disabled ? 0.5 : 1,
      };
      baseStyles.text = {
        color: textColor,
        fontSize: Typography.sizes.body,
        fontFamily: selected ? Typography.fonts.bodySemibold : Typography.fonts.bodyMedium,
        fontWeight: selected ? Typography.weights.semibold : Typography.weights.medium,
        textAlign: 'center',
        flexShrink: 1,
      };
      break;
  }

  return baseStyles;
};

const getOptionLayoutStyle = (
  variant: SelectorProps['variant'],
  numColumns: number
): ViewStyle => {
  if (variant === 'chip' && numColumns > 1) {
    const width = `${(100 / numColumns) - 2}%` as any;
    return {
      flexBasis: width,
      marginVertical: 2,
    };
  }
  return {};
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
  optionIcon: {
    marginRight: Spacing.xs,
  },
  optionEmoji: {
    fontSize: Typography.sizes.bodyLarge,
    marginRight: Spacing.xs,
  },
  checkmark: {
    marginLeft: Spacing.xs,
  },
});

// ============================================================================
// DISPLAY NAME
// ============================================================================
Selector.displayName = 'Selector';
