import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withSpring, Layout } from 'react-native-reanimated';
import { WarmupStep as WarmupStepType } from '../types/wod';
import { Colors, Typography, Spacing } from './design-system';

interface WarmupStepProps {
  step: WarmupStepType;
  index: number;
  isOpen: boolean;
  onPress: () => void;
}

const getValueColor = (): string => {
  return Colors.text.primary; // white for all values
};

export const WarmupStep: React.FC<WarmupStepProps> = React.memo(({ 
  step, 
  index, 
  isOpen, 
  onPress 
}) => {
  // Add defensive checks for step object
  if (!step) {
    return null;
  }

  const value = step?.reps || step?.duration || '';
  const valueColor = getValueColor();

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ 
      rotateZ: withSpring(isOpen ? '90deg' : '0deg', {
        damping: 15,
        stiffness: 150,
      })
    }]
  }));

  return (
    <Animated.View layout={Layout.springify()}>
      <Pressable 
        onPress={onPress} 
        style={styles.row}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityHint={isOpen ? 'Collapse description' : 'Expand description'}
      >
        <Text style={styles.num}>{index + 1}.</Text>

        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={styles.name}>{step.name}</Text>
            <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
            <Animated.View style={chevronAnimatedStyle}>
              <Feather name="chevron-right" size={18} color={Colors.text.tertiary} />
            </Animated.View>
          </View>

          {isOpen && step.description && (
            <Animated.View layout={Layout.springify()}>
              <Text style={styles.desc}>{step.description}</Text>
            </Animated.View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
});

WarmupStep.displayName = 'WarmupStep';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: 4,
  },
  num: {
    color: Colors.text.secondary,
    width: 24,
    fontWeight: Typography.weights.regular,
    fontSize: Typography.sizes.md,
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.regular,
    lineHeight: 20,
    flex: 1,
    marginTop: 0,
  },
  desc: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    marginTop: 4,
    lineHeight: 20,
  },
  value: {
    marginLeft: Spacing.sm,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    marginTop: 0,
  },
});