import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { OnboardingProgress } from './OnboardingProgress';
import AppButton from '../AppButton';
import { Colors, Spacing, Animation } from '../../styles/designSystem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingContainerProps {
  currentStep: number;
  totalSteps: number;
  onContinue: () => void;
  continueLabel: string;
  children: React.ReactNode;
  isLoading?: boolean;
  isContinueDisabled?: boolean;
  testID?: string;
}

export const OnboardingContainer: React.FC<OnboardingContainerProps> = ({
  currentStep,
  totalSteps,
  onContinue,
  continueLabel,
  children,
  isLoading = false,
  isContinueDisabled = false,
  testID,
}) => {
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);
  const previousStep = useRef(currentStep);

  useEffect(() => {
    if (previousStep.current !== currentStep) {
      const isForward = currentStep > previousStep.current;

      // Fade out and slide current content
      opacity.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.ease) });
      translateX.value = withTiming(
        isForward ? -SCREEN_WIDTH * 0.1 : SCREEN_WIDTH * 0.1,
        { duration: 150, easing: Easing.out(Easing.ease) },
        () => {
          // Reset position for incoming content
          translateX.value = isForward ? SCREEN_WIDTH * 0.1 : -SCREEN_WIDTH * 0.1;

          // Fade in and slide new content
          opacity.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.ease) });
          translateX.value = withSpring(0, Animation.spring.smooth);
        }
      );

      previousStep.current = currentStep;
    }
  }, [currentStep, opacity, translateX]);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <SafeAreaView style={styles.safeArea} testID={testID}>
      <View style={styles.container}>
        <Animated.View
          entering={FadeIn.duration(300)}
          style={styles.progressContainer}
        >
          <OnboardingProgress
            currentStep={currentStep}
            totalSteps={totalSteps}
            testID="onboarding-progress"
          />
        </Animated.View>

        <Animated.View style={[styles.content, contentAnimatedStyle]}>
          {children}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(400).delay(200)}
          style={styles.footer}
          testID="onboarding-continue-button"
        >
          <AppButton
            title={continueLabel}
            onPress={onContinue}
            loading={isLoading}
            disabled={isContinueDisabled || isLoading}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  container: {
    flex: 1,
    paddingVertical: Spacing.lg,
  },
  progressContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
});
