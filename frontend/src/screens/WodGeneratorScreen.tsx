import React, { useState, useEffect, useReducer, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '../navigation/AppNavigator';
import { supabase } from '../services/supabase';
import { generateWOD, ExerciseCatalogEntry, UserUnits, UserPrefs } from '../services/generateWOD';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../hooks/auth';
import { serviceContainer } from '../di/ServiceContainer';
import { AuthService } from '../services/auth/AuthService';
import { optimizeWod } from '../services/wodOptimizer';
import { useGlobalLoader } from '../contexts/LoaderContext';
import { useI18n } from '../contexts/I18nContext';
import { Button, Selector } from '../components/design-system';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  Animation,
} from '../styles/designSystem';
import { EquipmentBottomSheet } from '../components/EquipmentBottomSheet';
import { SoftOnBottomSheet } from '../components/SoftOnBottomSheet';
import { useExerciseData } from '../hooks/useExerciseData';
import { useReviewPrompt } from '../hooks/useReviewPrompt';
import { useAnalytics } from '../hooks/useAnalytics';
import { createLogger } from '../services/logging';

const log = createLogger('WodGenerator');

// Constants for better maintainability
const TIMING_CONSTANTS = {
  SCREEN_READY_DELAY: 100, // ms to wait after contexts are ready
} as const;

const WOD_TYPES = [
  { label: 'AMRAP', icon: 'timer-sand' as const, description: 'As Many Rounds As Possible' },
  { label: 'EMOM', icon: 'clock-outline' as const, description: 'Every Minute On the Minute' },
  { label: 'For Time', icon: 'lightning-bolt' as const, description: 'Complete as fast as possible' },
];

// Simplified state management - only selectedType is local, equipment preferences come from settings
interface WodGeneratorState {
  selectedType: string;
}

type WodGeneratorAction =
  | { type: 'SET_SELECTED_TYPE'; payload: string };

const initialState: WodGeneratorState = {
  selectedType: 'AMRAP',
};

function wodGeneratorReducer(state: WodGeneratorState, action: WodGeneratorAction): WodGeneratorState {
  switch (action.type) {
    case 'SET_SELECTED_TYPE':
      return { ...state, selectedType: action.payload };
    default:
      return state;
  }
}

const getSoftOnOptions = (t: (key: string) => string) => [
  { key: 'knee', label: t('bodyParts.legs'), icon: 'run' },
  { key: 'shoulder', label: t('bodyParts.shoulders'), icon: 'arm-flex' },
  { key: 'lumbar', label: t('bodyParts.back'), icon: 'human-handsdown' },
];

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Workout Type Pill Component
interface TypePillProps {
  type: typeof WOD_TYPES[0];
  selected: boolean;
  onPress: () => void;
}

const TypePill: React.FC<TypePillProps> = ({ type, selected, onPress }) => {
  const scale = useSharedValue(1);
  const flex = useSharedValue(selected ? 1.3 : 1);

  React.useEffect(() => {
    flex.value = withSpring(selected ? 1.3 : 1, Animation.spring.smooth);
  }, [selected, flex]);

  const handlePressIn = () => {
    scale.value = withSpring(0.97, Animation.spring.stiff);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring.smooth);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    flex: flex.value,
  }));

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.typePill,
        selected && styles.typePillSelected,
        animatedStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={type.icon}
        size={20}
        color={selected ? Colors.primary.main : Colors.text.secondary}
        style={styles.typePillIcon}
      />
      <Text style={[styles.typePillLabel, selected && styles.typePillLabelSelected]}>
        {type.label}
      </Text>
    </AnimatedPressable>
  );
};

export const WodGeneratorScreen: React.FC = React.memo(() => {
  const { settings, loading: settingsLoading, onSettingsChange, refreshExercises, updateSettings } = useSettings();

  const [state, dispatch] = useReducer(wodGeneratorReducer, initialState);
  const [screenReady, setScreenReady] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const { showLoader, hideLoader } = useGlobalLoader();
  const { t, currentLanguage, isReady: i18nReady, isChangingLanguage } = useI18n();
  const { user } = useAuth();

  // Use custom hooks for business logic
  const { materials, allExercises, loading: exercisesLoading, fetchExercises, cleanup } = useExerciseData(settings.sex);
  const { checkReviewPrompt } = useReviewPrompt();
  const analytics = useAnalytics();

  // Bottom sheet refs and handlers
  const equipmentSheetRef = useRef<BottomSheetModal>(null);
  const softOnSheetRef = useRef<BottomSheetModal>(null);

  const handleOpenEquipmentSheet = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    equipmentSheetRef.current?.present();
  }, []);

  const handleCloseEquipmentSheet = useCallback(() => {
    // Sheet closed
  }, []);

  const handleOpenSoftOnSheet = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    softOnSheetRef.current?.present();
  }, []);

  const handleCloseSoftOnSheet = useCallback(() => {
    // Sheet closed
  }, []);

  // Get equipment preferences from persisted settings
  const { selectedType } = state;
  const excludedMaterials = settings.excludedEquipment;
  const softOn = settings.sensitiveZones;

  // Consolidated useFocusEffect to prevent multiple re-renders
  useFocusEffect(
    React.useCallback(() => {
      const initializeScreen = async () => {
        // Fetch exercises first
        await fetchExercises();

        // Then check for review prompt after a delay to avoid interfering with UI
        if (user?.id) {
          checkReviewPrompt(user.id);
        }
      };

      initializeScreen();
    }, [fetchExercises, checkReviewPrompt, user?.id])
  );


  const handleGenerateWod = useCallback(async () => {
    const generationStartTime = Date.now();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Track WOD generation start with all relevant data
      analytics.track('WOD Generation Started', {
        wod_type: selectedType,
        excluded_equipment: excludedMaterials,
        soft_body_zones: softOn,
        available_exercises_count: allExercises.length,
      });

      showLoader();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'No user logged in');
        hideLoader();

        // Track authentication error
        analytics.track('WOD Generation Failed', {
          error_type: 'no_user_logged_in',
          wod_type: selectedType,
          generation_time_ms: Date.now() - generationStartTime,
        });
        return;
      }

      // Only fetch exercises if we don't have them yet
      if (allExercises.length === 0) {
        await fetchExercises();
      }

      const userUnits: UserUnits = {
        weight: settings.unitsWeight,
        distance: settings.unitsDistance,
      };
      const userPrefs: UserPrefs = {
        wodType: selectedType as any,
        excludedMaterials: excludedMaterials,
        softOn: softOn,
        sex: settings.sex,
      };
      const wod = generateWOD(allExercises as ExerciseCatalogEntry[], userUnits, userPrefs);

      const authService = serviceContainer.get<AuthService>('auth');
      const isInternalUser = authService.isInternalUser({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name,
        provider: user.user_metadata?.provider || 'email'
      });
      const optimizedWod = await optimizeWod(wod, isInternalUser, settings.language);
      const wodId = Date.now().toString();
      const createdAt = new Date().toISOString();

      // Track successful WOD generation
      analytics.track('WOD Generated', {
        wod_id: wodId,
        wod_type: wod.wodType,
        generation_time_ms: Date.now() - generationStartTime,
        exercise_count: optimizedWod.exercises.length,
        time_cap: wod.timeCap,
        rounds: wod.rounds,
        excluded_equipment_count: excludedMaterials.length,
        soft_zones_count: softOn.length,
        is_internal_user: isInternalUser,
      });

      navigation.navigate('WodResult', {
        wod: optimizedWod,
        wodType: wod.wodType,
        timeCap: wod.timeCap,
        rounds: wod.rounds,
        wodId,
        createdAt,
        allExercises,
        userUnits,
        userPrefs,
      });
      hideLoader();
    } catch (error) {
      log.error('Error generating WOD', error);

      analytics.track('WOD Generation Failed', {
        error_type: 'generation_error',
        error_message: error instanceof Error ? error.message : 'Unknown error',
        wod_type: selectedType,
        generation_time_ms: Date.now() - generationStartTime,
        excluded_equipment_count: excludedMaterials.length,
        soft_zones_count: softOn.length,
        available_exercises_count: allExercises.length,
      });

      Alert.alert('Error', 'Could not generate the workout');
      hideLoader();
    }
  }, [showLoader, hideLoader, fetchExercises, settings, selectedType, excludedMaterials, softOn, allExercises, navigation, analytics]);

  // Custom handlers for equipment preference tracking - now persisted to settings
  const handleToggleExcludedMaterial = useCallback((material: string) => {
    const wasExcluded = excludedMaterials.includes(material);
    const action = wasExcluded ? 'removed' : 'added';

    // Track equipment preference change
    analytics.track('Equipment Preferences Updated', {
      equipment_name: material,
      action: action,
      excluded_count_before: excludedMaterials.length,
      excluded_count_after: wasExcluded ? excludedMaterials.length - 1 : excludedMaterials.length + 1,
      preference_type: 'excluded_equipment',
    });

    // Update persisted settings
    const updated = wasExcluded
      ? excludedMaterials.filter(m => m !== material)
      : [...excludedMaterials, material];
    updateSettings({ excludedEquipment: updated });
  }, [excludedMaterials, analytics, updateSettings]);

  const handleSelectAllEquipment = useCallback(() => {
    analytics.track('Equipment Preferences Updated', {
      action: 'select_all',
      excluded_count_before: excludedMaterials.length,
      excluded_count_after: 0,
    });
    updateSettings({ excludedEquipment: [] });
  }, [excludedMaterials.length, analytics, updateSettings]);

  const handleDeselectAllEquipment = useCallback(() => {
    analytics.track('Equipment Preferences Updated', {
      action: 'deselect_all',
      excluded_count_before: excludedMaterials.length,
      excluded_count_after: materials.length,
    });
    updateSettings({ excludedEquipment: [...materials] });
  }, [excludedMaterials.length, materials, analytics, updateSettings]);

  const handleToggleSoftOn = useCallback((zone: string) => {
    const wasSoftOn = softOn.includes(zone);
    const action = wasSoftOn ? 'removed' : 'added';

    // Track soft zone preference change
    analytics.track('Equipment Preferences Updated', {
      body_zone: zone,
      action: action,
      soft_zones_count_before: softOn.length,
      soft_zones_count_after: wasSoftOn ? softOn.length - 1 : softOn.length + 1,
      preference_type: 'soft_body_zones',
    });

    // Update persisted settings
    const updated = wasSoftOn
      ? softOn.filter(z => z !== zone)
      : [...softOn, zone];
    updateSettings({ sensitiveZones: updated });
  }, [softOn, analytics, updateSettings]);

  // Effect to handle screen readiness with proper timing
  useEffect(() => {
    if (i18nReady && !settingsLoading && !isChangingLanguage) {
      // Small delay to ensure translations are fully applied
      const timer = setTimeout(() => {
        setScreenReady(true);
      }, TIMING_CONSTANTS.SCREEN_READY_DELAY);
      return () => clearTimeout(timer);
    } else {
      setScreenReady(false);
    }
  }, [i18nReady, settingsLoading, isChangingLanguage]);

  // Cleanup effect to prevent memory leaks
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Show loading screen while contexts are loading or language is changing
  if (!screenReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
      </View>
    );
  }

  const selectedEquipmentCount = materials.length - excludedMaterials.length;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <View style={styles.screenContainer}>
          <SafeAreaView style={styles.safeArea} edges={['top']}>
            {/* Header */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(100)}
              style={styles.header}
            >
              <Text style={styles.title}>{t('generator.title')}</Text>
              <Text style={styles.subtitle}>{t('generator.subtitle')}</Text>
            </Animated.View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Workout Type Section */}
              <Animated.View
                entering={FadeInDown.duration(400).delay(200)}
              >
                <View style={styles.sectionCard}>
                  <View style={styles.sectionCardHeader}>
                    <View style={styles.sectionIconContainer}>
                      <MaterialCommunityIcons
                        name="target"
                        size={22}
                        color={Colors.primary.main}
                      />
                    </View>
                    <Text style={styles.sectionCardTitle}>{t('generator.workoutFormat')}</Text>
                  </View>
                  <View style={styles.typePillsContainer}>
                    {WOD_TYPES.map((type) => (
                      <TypePill
                        key={type.label}
                        type={type}
                        selected={selectedType === type.label}
                        onPress={() => dispatch({ type: 'SET_SELECTED_TYPE', payload: type.label })}
                      />
                    ))}
                  </View>
                </View>
              </Animated.View>

              {/* Equipment Section */}
              <Animated.View entering={FadeInDown.duration(400).delay(300)}>
                <Pressable
                  style={({ pressed }) => [
                    styles.sectionCard,
                    pressed && styles.cardPressed,
                  ]}
                  onPress={handleOpenEquipmentSheet}
                  testID="equipment-section"
                >
                  <View style={styles.equipmentRow}>
                    <View style={styles.sectionIconContainer}>
                      <MaterialCommunityIcons
                        name="dumbbell"
                        size={22}
                        color={Colors.primary.main}
                      />
                    </View>
                    <View style={styles.sectionCardTitleContainer}>
                      <Text style={styles.sectionCardTitle}>{t('generator.equipmentRow.title')}</Text>
                      <Text style={styles.sectionCardSubtitle}>
                        {excludedMaterials.length === 0
                          ? t('generator.equipmentRow.allAvailable')
                          : `${selectedEquipmentCount} of ${materials.length} selected`}
                      </Text>
                    </View>
                    <View style={styles.equipmentRight}>
                      {selectedEquipmentCount < materials.length && (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{selectedEquipmentCount}</Text>
                        </View>
                      )}
                      <MaterialCommunityIcons
                        name="chevron-right"
                        size={24}
                        color={Colors.text.tertiary}
                      />
                    </View>
                  </View>
                </Pressable>
              </Animated.View>

              {/* Soft On Section */}
              <Animated.View entering={FadeInDown.duration(400).delay(400)}>
                <Pressable
                  style={({ pressed }) => [
                    styles.sectionCard,
                    pressed && styles.cardPressed,
                  ]}
                  onPress={handleOpenSoftOnSheet}
                  testID="soft-on-section"
                >
                  <View style={styles.equipmentRow}>
                    <View style={styles.sectionIconContainer}>
                      <MaterialCommunityIcons
                        name="shield-outline"
                        size={22}
                        color={Colors.primary.main}
                      />
                    </View>
                    <View style={styles.sectionCardTitleContainer}>
                      <Text style={styles.sectionCardTitle}>{t('generator.goSoftOn')}</Text>
                      <Text style={styles.sectionCardSubtitle}>
                        {softOn.length === 0
                          ? t('generator.softOnRow.noneSelected')
                          : getSoftOnOptions(t)
                              .filter(z => softOn.includes(z.key))
                              .map(z => z.label)
                              .join(', ')}
                      </Text>
                    </View>
                    <View style={styles.equipmentRight}>
                      {softOn.length > 0 && (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{softOn.length}</Text>
                        </View>
                      )}
                      <MaterialCommunityIcons
                        name="chevron-right"
                        size={24}
                        color={Colors.text.tertiary}
                      />
                    </View>
                  </View>
                </Pressable>
              </Animated.View>

              {/* Spacer for fixed button */}
              <View style={{ height: 100 }} />
            </ScrollView>

            {/* Fixed Generate Button */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(500)}
              style={styles.generateButtonContainer}
            >
              <Button
                title={exercisesLoading ? t('generator.generating') : t('generator.generate')}
                onPress={handleGenerateWod}
                variant="primary"
                size="medium"
                loading={exercisesLoading}
                disabled={exercisesLoading}
                fullWidth
                testID="generate-wod-button"
              />
            </Animated.View>
          </SafeAreaView>

          {/* Equipment Bottom Sheet */}
          <EquipmentBottomSheet
            ref={equipmentSheetRef}
            materials={materials}
            excludedMaterials={excludedMaterials}
            onToggleMaterial={handleToggleExcludedMaterial}
            onSelectAll={handleSelectAllEquipment}
            onDeselectAll={handleDeselectAllEquipment}
            onClose={handleCloseEquipmentSheet}
          />

          {/* Soft On Bottom Sheet */}
          <SoftOnBottomSheet
            ref={softOnSheetRef}
            zones={getSoftOnOptions(t)}
            selectedZones={softOn}
            onToggleZone={handleToggleSoftOn}
            onClose={handleCloseSoftOnSheet}
          />
        </View>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
});

WodGeneratorScreen.displayName = 'WodGeneratorScreen';

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.void,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 32,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primary.main + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  sectionCardTitleContainer: {
    flex: 1,
  },
  sectionCardTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  sectionCardSubtitle: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontFamily: Typography.fonts.body,
    marginTop: 2,
  },
  typePillsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typePill: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.state.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  typePillSelected: {
    backgroundColor: Colors.primary.main + '15',
    borderColor: Colors.primary.main,
    borderWidth: 1.5,
  },
  typePillIcon: {
    marginRight: Spacing.xs,
  },
  typePillLabel: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontFamily: Typography.fonts.bodyMedium,
    fontWeight: Typography.weights.medium,
  },
  typePillLabelSelected: {
    color: Colors.text.primary,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  cardPressed: {
    backgroundColor: Colors.background.elevated,
    borderColor: Colors.primary.main + '50',
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  equipmentRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badge: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  badgeText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.text.inverse,  // Dark text on yellow background
  },
  generateButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background.void,
    borderTopWidth: 1,
    borderTopColor: Colors.state.border,
  },
});
