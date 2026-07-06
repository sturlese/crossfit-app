import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
  Pressable,
  ColorValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Colors,
  ComponentTokens,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  Animation,
} from '../../styles/designSystem';

// ============================================================================
// TYPES
// ============================================================================
export interface ButtonProps {
  /** Button text */
  title: string;
  /** Function to execute on press */
  onPress: () => void;
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'ghost' | 'tertiary' | 'danger';
  /** Button size */
  size?: 'small' | 'medium' | 'large';
  /** Disabled state */
  disabled?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Full width */
  fullWidth?: boolean;
  /** Show animated chevron */
  showChevron?: boolean;
  /** Open state for chevron animation */
  isOpen?: boolean;
  /** Left icon name (Feather) */
  leftIcon?: keyof typeof Feather.glyphMap;
  /** Right icon name (Feather) */
  rightIcon?: keyof typeof Feather.glyphMap;
  /** Custom container styles */
  style?: ViewStyle;
  /** Custom text styles */
  textStyle?: TextStyle;
  /** Testing ID */
  testID?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ============================================================================
// COMPONENT
// ============================================================================
export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  showChevron = false,
  isOpen = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  testID,
}) => {
  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const handlePress = () => {
    if (!disabled && !loading) {
      // Haptic feedback
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.97, Animation.spring.stiff);
    pressed.value = withTiming(1, { duration: Animation.duration.instant });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring.smooth);
    pressed.value = withTiming(0, { duration: Animation.duration.fast });
  };

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotateZ: withSpring(isOpen ? '180deg' : '0deg', Animation.spring.smooth),
      },
    ],
  }));

  const buttonConfig = getButtonConfig(variant, size, disabled);
  const textStyles = getTextStyles(variant, size, disabled);
  const iconSize = getIconSize(size);
  const iconColor = textStyles.color as string;

  const renderContent = () => (
    <View style={styles.contentContainer}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={iconColor}
          style={styles.loader}
        />
      ) : leftIcon ? (
        <Feather
          name={leftIcon}
          size={iconSize}
          color={iconColor}
          style={styles.leftIcon}
        />
      ) : null}

      <Text style={[textStyles, textStyle]} numberOfLines={1}>
        {title}
      </Text>

      {rightIcon && !showChevron && (
        <Feather
          name={rightIcon}
          size={iconSize}
          color={iconColor}
          style={styles.rightIcon}
        />
      )}

      {showChevron && (
        <Animated.View style={[styles.chevronContainer, animatedChevronStyle]}>
          <Feather
            name="chevron-down"
            size={18}
            color={Colors.text.secondary}
          />
        </Animated.View>
      )}
    </View>
  );

  // Primary & Danger buttons with gradient
  if (variant === 'primary' || variant === 'danger') {
    const gradientColors: readonly [ColorValue, ColorValue] = disabled
      ? [Colors.state.disabled, Colors.state.disabled]
      : variant === 'danger'
      ? (ComponentTokens.button.danger.gradient as [string, string])
      : (Colors.gradients.primary as unknown as [string, string]);

    const shadowStyle = disabled
      ? {}
      : variant === 'danger'
      ? Shadows.glow.error
      : Shadows.glow.primary;

    return (
      <AnimatedPressable
        style={[
          buttonConfig.container,
          fullWidth && styles.fullWidth,
          shadowStyle,
          animatedContainerStyle,
          style,
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        testID={testID}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[buttonConfig.inner, fullWidth && styles.fullWidth]}
        >
          {renderContent()}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  // Secondary button with border
  if (variant === 'secondary') {
    return (
      <AnimatedPressable
        style={[
          buttonConfig.container,
          buttonConfig.inner,
          fullWidth && styles.fullWidth,
          animatedContainerStyle,
          style,
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        testID={testID}
      >
        {renderContent()}
      </AnimatedPressable>
    );
  }

  // Tertiary button (with chevron support)
  if (variant === 'tertiary') {
    return (
      <AnimatedPressable
        style={[
          buttonConfig.container,
          buttonConfig.inner,
          fullWidth && styles.fullWidth,
          animatedContainerStyle,
          style,
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        testID={testID}
      >
        {renderContent()}
      </AnimatedPressable>
    );
  }

  // Ghost button
  return (
    <AnimatedPressable
      style={[
        buttonConfig.container,
        buttonConfig.inner,
        fullWidth && styles.fullWidth,
        animatedContainerStyle,
        style,
      ]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      testID={testID}
    >
      {renderContent()}
    </AnimatedPressable>
  );
};

// ============================================================================
// STYLES HELPER FUNCTIONS
// ============================================================================
const getButtonConfig = (
  variant: ButtonProps['variant'],
  size: ButtonProps['size'],
  disabled: boolean
) => {
  const height = getHeight(size);
  const paddingHorizontal = getPaddingHorizontal(size);
  const borderRadius = BorderRadius.md;

  const base = {
    container: {
      borderRadius,
      opacity: disabled ? 0.5 : 1,
      overflow: 'hidden' as const,
    },
    inner: {
      height,
      paddingHorizontal,
      borderRadius,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      flexDirection: 'row' as const,
    },
  };

  switch (variant) {
    case 'secondary':
      return {
        container: {
          ...base.container,
        },
        inner: {
          ...base.inner,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: disabled ? Colors.state.disabled : Colors.primary.main,
        },
      };

    case 'tertiary':
      return {
        container: {
          ...base.container,
        },
        inner: {
          ...base.inner,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: Colors.primary.main,
          paddingRight: 40, // Extra space for chevron
        },
      };

    case 'ghost':
      return {
        container: {
          ...base.container,
        },
        inner: {
          ...base.inner,
          backgroundColor: 'transparent',
        },
      };

    case 'danger':
      return {
        container: {
          ...base.container,
        },
        inner: {
          ...base.inner,
        },
      };

    default: // primary
      return base;
  }
};

const getTextStyles = (
  variant: ButtonProps['variant'],
  size: ButtonProps['size'],
  disabled: boolean
): TextStyle => {
  const fontSize = getFontSize(size);

  const base: TextStyle = {
    fontSize,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
  };

  switch (variant) {
    case 'primary':
      return { ...base, color: Colors.text.inverse };  // Dark text on yellow background

    case 'danger':
      return { ...base, color: Colors.text.primary };  // White text on red background

    case 'secondary':
      return { ...base, color: disabled ? Colors.text.muted : Colors.primary.main };

    case 'tertiary':
      return {
        ...base,
        color: Colors.primary.main,
        fontSize: Typography.sizes.body,
      };

    case 'ghost':
      return { ...base, color: Colors.primary.main };

    default:
      return { ...base, color: Colors.text.primary };
  }
};

// ============================================================================
// SIZE HELPERS
// ============================================================================
const getHeight = (size: ButtonProps['size']): number => {
  switch (size) {
    case 'small':
      return 36;
    case 'large':
      return 52;
    default:
      return 44; // medium
  }
};

const getPaddingHorizontal = (size: ButtonProps['size']): number => {
  switch (size) {
    case 'small':
      return Spacing.lg;
    case 'large':
      return Spacing.xxl;
    default:
      return Spacing.xl; // medium
  }
};

const getFontSize = (size: ButtonProps['size']): number => {
  switch (size) {
    case 'small':
      return Typography.sizes.sm;
    case 'large':
      return Typography.sizes.bodyLarge;
    default:
      return Typography.sizes.bodyLarge; // medium
  }
};

const getIconSize = (size: ButtonProps['size']): number => {
  switch (size) {
    case 'small':
      return 18;
    case 'large':
      return 24;
    default:
      return 20; // medium
  }
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: {
    marginRight: Spacing.sm,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
  chevronContainer: {
    position: 'absolute',
    right: 12,
  },
});

// ============================================================================
// DISPLAY NAME
// ============================================================================
Button.displayName = 'Button';
