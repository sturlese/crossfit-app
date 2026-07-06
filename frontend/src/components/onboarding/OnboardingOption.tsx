import React, { useEffect } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  AccessibilityProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius, Animation } from '../../styles/designSystem';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface OnboardingOptionProps extends AccessibilityProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: React.ReactNode;
  testID?: string;
}

export const OnboardingOption: React.FC<OnboardingOptionProps> = ({
  label,
  selected,
  onPress,
  icon,
  testID,
  ...accessibilityProps
}) => {
  const scale = useSharedValue(1);
  const selectionProgress = useSharedValue(selected ? 1 : 0);
  const radioScale = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    selectionProgress.value = withTiming(selected ? 1 : 0, { duration: 200 });
    radioScale.value = withSpring(selected ? 1 : 0, Animation.spring.smooth);
  }, [selected, selectionProgress, radioScale]);

  const handlePressIn = () => {
    scale.value = withSpring(0.98, Animation.spring.stiff);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring.smooth);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    borderColor: selected ? Colors.primary.main : Colors.state.border,
    backgroundColor: selected
      ? Colors.primary.main + '15'
      : Colors.background.surface,
  }));

  const radioAnimatedStyle = useAnimatedStyle(() => ({
    borderColor: selected ? Colors.primary.main : Colors.state.border,
  }));

  const radioInnerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: radioScale.value }],
    opacity: radioScale.value,
  }));

  return (
    <AnimatedPressable
      style={[styles.container, containerAnimatedStyle]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      {...accessibilityProps}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
      <Animated.View style={[styles.radio, radioAnimatedStyle]}>
        <Animated.View style={[styles.radioInner, radioInnerAnimatedStyle]} />
      </Animated.View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.state.border,
  },
  iconContainer: {
    marginRight: Spacing.md,
  },
  label: {
    flex: 1,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
    color: Colors.text.secondary,
  },
  labelSelected: {
    color: Colors.text.primary,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.state.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary.main,
  },
});
