/**
 * ViewToggle Component
 *
 * Toggle between calendar and list view modes.
 * iOS-style segmented control with animated selection indicator.
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ViewToggleProps, HistoryViewMode } from '../../types/calendar';
import {
  Colors,
  BorderRadius,
  Animation,
} from '../../styles/designSystem';

const TOGGLE_WIDTH = 80;
const TOGGLE_HEIGHT = 36;
const INDICATOR_WIDTH = TOGGLE_WIDTH / 2 - 4;

export const ViewToggle: React.FC<ViewToggleProps> = memo(
  ({ view, onViewChange, testID }) => {

    // Animation for the sliding indicator
    const indicatorPosition = useSharedValue(view === 'calendar' ? 2 : TOGGLE_WIDTH / 2);

    useEffect(() => {
      indicatorPosition.value = withSpring(
        view === 'calendar' ? 2 : TOGGLE_WIDTH / 2,
        Animation.spring.smooth
      );
    }, [view, indicatorPosition]);

    const indicatorStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: indicatorPosition.value }],
    }));

    const handlePress = (newView: HistoryViewMode) => {
      if (newView !== view) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onViewChange(newView);
      }
    };

    return (
      <View style={styles.container} testID={testID}>
        {/* Sliding indicator */}
        <Animated.View style={[styles.indicator, indicatorStyle]} />

        {/* Calendar option */}
        <Pressable
          style={styles.option}
          onPress={() => handlePress('calendar')}
          testID={`${testID}-calendar`}
        >
          <MaterialCommunityIcons
            name="calendar-month"
            size={20}
            color={view === 'calendar' ? Colors.text.inverse : Colors.text.secondary}
          />
        </Pressable>

        {/* List option */}
        <Pressable
          style={styles.option}
          onPress={() => handlePress('list')}
          testID={`${testID}-list`}
        >
          <MaterialCommunityIcons
            name="format-list-bulleted"
            size={20}
            color={view === 'list' ? Colors.text.inverse : Colors.text.secondary}
          />
        </Pressable>
      </View>
    );
  }
);

ViewToggle.displayName = 'ViewToggle';

const styles = StyleSheet.create({
  container: {
    width: TOGGLE_WIDTH,
    height: TOGGLE_HEIGHT,
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  indicator: {
    position: 'absolute',
    width: INDICATOR_WIDTH,
    height: TOGGLE_HEIGHT - 4,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
  },
  option: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ViewToggle;
