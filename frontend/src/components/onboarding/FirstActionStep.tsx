import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius, Animation } from '../../styles/designSystem';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type FirstAction = 'generate' | 'create' | 'explore';

interface FirstActionOption {
  id: FirstAction;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  titleKey: string;
  descriptionKey: string;
}

const OPTIONS: FirstActionOption[] = [
  {
    id: 'generate',
    icon: 'lightning-bolt',
    titleKey: 'onboarding.firstAction.generate.title',
    descriptionKey: 'onboarding.firstAction.generate.description',
  },
  {
    id: 'create',
    icon: 'pencil-plus',
    titleKey: 'onboarding.firstAction.create.title',
    descriptionKey: 'onboarding.firstAction.create.description',
  },
  {
    id: 'explore',
    icon: 'compass',
    titleKey: 'onboarding.firstAction.explore.title',
    descriptionKey: 'onboarding.firstAction.explore.description',
  },
];

interface ActionOptionCardProps {
  option: FirstActionOption;
  isSelected: boolean;
  onSelect: () => void;
  index: number;
  testID?: string;
}

const ActionOptionCard: React.FC<ActionOptionCardProps> = ({
  option,
  isSelected,
  onSelect,
  index,
  testID,
}) => {
  const { t } = useTranslation();
  const scale = useSharedValue(1);
  const radioScale = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    radioScale.value = withSpring(isSelected ? 1 : 0, Animation.spring.smooth);
  }, [isSelected, radioScale]);

  const handlePressIn = () => {
    scale.value = withSpring(0.98, Animation.spring.stiff);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring.smooth);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const radioInnerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: radioScale.value }],
    opacity: radioScale.value,
  }));

  return (
    <Animated.View entering={FadeInDown.duration(400).delay(index * 100)}>
      <AnimatedPressable
        style={[
          styles.optionCard,
          isSelected && styles.optionCardSelected,
          containerAnimatedStyle,
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        testID={testID}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${t(option.titleKey)}: ${t(option.descriptionKey)}`}
      >
        <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
          <MaterialCommunityIcons
            name={option.icon}
            size={28}
            color={isSelected ? Colors.text.inverse : Colors.primary.main}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.optionTitle}>
            {t(option.titleKey)}
          </Text>
          <Text style={[styles.optionDescription, isSelected && styles.optionDescriptionSelected]}>
            {t(option.descriptionKey)}
          </Text>
        </View>
        <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
          <Animated.View style={[styles.radioInner, radioInnerAnimatedStyle]} />
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
};

interface FirstActionStepProps {
  selectedAction: FirstAction | null;
  onSelectAction: (action: FirstAction) => void;
  testID?: string;
}

export const FirstActionStep: React.FC<FirstActionStepProps> = ({
  selectedAction,
  onSelectAction,
  testID,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.title}>{t('onboarding.firstAction.title')}</Text>
      <Text style={styles.subtitle}>{t('onboarding.firstAction.subtitle')}</Text>

      <View style={styles.optionsContainer}>
        {OPTIONS.map((option, index) => (
          <ActionOptionCard
            key={option.id}
            option={option}
            isSelected={selectedAction === option.id}
            onSelect={() => onSelectAction(option.id)}
            index={index}
            testID={`action-${option.id}`}
          />
        ))}
      </View>

      <Text style={styles.hintText}>{t('onboarding.firstAction.hint')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing.lg,
  },
  title: {
    fontSize: 28,
    fontFamily: Typography.fonts.displayBold,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  optionsContainer: {
    width: '100%',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.state.border,
  },
  optionCardSelected: {
    borderColor: Colors.primary.main,
    backgroundColor: Colors.primary.main + '15',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary.main + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconContainerSelected: {
    backgroundColor: Colors.primary.main,
  },
  textContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  optionDescription: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.tertiary,
  },
  optionDescriptionSelected: {
    color: Colors.text.secondary,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.state.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.md,
  },
  radioOuterSelected: {
    borderColor: Colors.primary.main,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary.main,
  },
  hintText: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
});

export default FirstActionStep;
