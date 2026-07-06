import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors, Spacing, Typography, BorderRadius } from '../../styles/designSystem';

interface ValuePoint {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  translationKey: string;
}

const VALUE_POINTS: ValuePoint[] = [
  { icon: 'lightning-bolt', translationKey: 'onboarding.welcome.valuePoint1' },
  { icon: 'pencil-plus', translationKey: 'onboarding.welcome.valuePoint2' },
  { icon: 'trending-up', translationKey: 'onboarding.welcome.valuePoint3' },
];

interface WelcomeStepProps {
  testID?: string;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({ testID }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t('onboarding.welcome.title')}
        </Text>
        <Text style={styles.subtitle}>
          {t('onboarding.welcome.subtitle')}
        </Text>
      </View>

      <View style={styles.valuePoints}>
        {VALUE_POINTS.map((point, index) => (
          <Animated.View
            key={index}
            entering={FadeInDown.duration(400).delay(index * 100)}
            style={styles.valuePoint}
            testID={`${testID}-value-point-${index}`}
          >
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={point.icon}
                size={28}
                color={Colors.primary.main}
              />
            </View>
            <Text style={styles.valueText}>
              {t(point.translationKey)}
            </Text>
          </Animated.View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {t('onboarding.welcome.letsStart')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  title: {
    fontSize: 32,
    fontFamily: Typography.fonts.displayBold,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.sizes.bodyLarge * 1.5,
  },
  valuePoints: {
    gap: Spacing.md,
    marginBottom: Spacing.xxxl,
  },
  valuePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary.main + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    flex: 1,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
    color: Colors.text.primary,
    lineHeight: Typography.sizes.body * 1.5,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.tertiary,
    textAlign: 'center',
  },
});
