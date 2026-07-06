import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Pressable,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius } from '../../styles/designSystem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 80;
const CARD_MARGIN = 10;
const SNAP_WIDTH = CARD_WIDTH + CARD_MARGIN * 2;

interface Feature {
  id: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  titleKey: string;
  descriptionKey: string;
}

const FEATURES: Feature[] = [
  {
    id: 'generator',
    icon: 'lightning-bolt',
    titleKey: 'onboarding.featureTour.generator.title',
    descriptionKey: 'onboarding.featureTour.generator.description',
  },
  {
    id: 'myWods',
    icon: 'pencil-plus',
    titleKey: 'onboarding.featureTour.myWods.title',
    descriptionKey: 'onboarding.featureTour.myWods.description',
  },
  {
    id: 'history',
    icon: 'history',
    titleKey: 'onboarding.featureTour.history.title',
    descriptionKey: 'onboarding.featureTour.history.description',
  },
];

interface FeatureTourStepProps {
  testID?: string;
}

export const FeatureTourStep: React.FC<FeatureTourStepProps> = ({ testID }) => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SNAP_WIDTH);
    if (index >= 0 && index < FEATURES.length) {
      setActiveIndex(index);
    }
  }, []);

  const handleDotPress = useCallback((index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scrollViewRef.current?.scrollTo({ x: index * SNAP_WIDTH, animated: true });
    setActiveIndex(index);
  }, []);

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.title}>{t('onboarding.featureTour.title')}</Text>
      <Text style={styles.subtitle}>{t('onboarding.featureTour.subtitle')}</Text>

      <View style={styles.carouselContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={SNAP_WIDTH}
          decelerationRate="fast"
          contentContainerStyle={styles.scrollContent}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          testID="feature-carousel"
        >
          {FEATURES.map((feature) => (
            <View
              key={feature.id}
              style={styles.card}
              testID={`feature-card-${feature.id}`}
              accessibilityLabel={`${t(feature.titleKey)}: ${t(feature.descriptionKey)}`}
            >
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons name={feature.icon} size={48} color={Colors.primary.main} />
              </View>
              <Text style={styles.cardTitle}>{t(feature.titleKey)}</Text>
              <Text style={styles.cardDescription}>{t(feature.descriptionKey)}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.dotsContainer} testID="feature-dots">
        {FEATURES.map((feature, index) => (
          <Pressable
            key={feature.id}
            onPress={() => handleDotPress(index)}
            style={[
              styles.dot,
              index === activeIndex && styles.dotActive,
            ]}
            testID={`feature-dot-${index}`}
            accessibilityRole="button"
            accessibilityLabel={`Go to feature ${index + 1}`}
            accessibilityState={{ selected: index === activeIndex }}
          />
        ))}
      </View>

      <Text style={styles.swipeHint}>{t('onboarding.featureTour.swipeHint')}</Text>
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
  carouselContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 30,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginHorizontal: CARD_MARGIN,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary.main + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  cardTitle: {
    fontSize: Typography.sizes.xl,
    fontFamily: Typography.fonts.displayBold,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  cardDescription: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.sizes.body * 1.6,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.state.border,
    marginHorizontal: Spacing.xs,
  },
  dotActive: {
    backgroundColor: Colors.primary.main,
    width: 24,
  },
  swipeHint: {
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodyRegular,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});

export default FeatureTourStep;
