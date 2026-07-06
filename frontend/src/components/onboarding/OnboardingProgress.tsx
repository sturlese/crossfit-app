import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';
import { Colors, Spacing, Animation, BorderRadius } from '../../styles/designSystem';

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  testID?: string;
}

const ProgressDot: React.FC<{
  index: number;
  currentStep: number;
  testID?: string;
}> = ({ index, currentStep, testID }) => {
  const isActive = index + 1 === currentStep;
  const isCompleted = index + 1 < currentStep;
  const width = useSharedValue(isActive ? 24 : 8);

  useEffect(() => {
    width.value = withSpring(isActive ? 24 : 8, Animation.spring.smooth);
  }, [isActive, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    backgroundColor: isActive
      ? Colors.primary.main
      : isCompleted
      ? Colors.primary.dark
      : Colors.state.border,
  }));

  return (
    <Animated.View
      style={[styles.dot, animatedStyle]}
      testID={testID}
    />
  );
};

export const OnboardingProgress: React.FC<OnboardingProgressProps> = ({
  currentStep,
  totalSteps,
  testID,
}) => {
  return (
    <View style={styles.container} testID={testID}>
      {Array.from({ length: totalSteps }, (_, index) => (
        <ProgressDot
          key={index}
          index={index}
          currentStep={currentStep}
          testID={`progress-dot-${index + 1}`}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: BorderRadius.full,
  },
});
