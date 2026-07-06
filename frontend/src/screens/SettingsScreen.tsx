import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  Modal,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { UserSettings } from '../types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { supabase } from '../services/supabase';
import { getUserSettings, saveUserSettings } from '../services/database';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useSettings } from '../contexts/SettingsContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useI18n } from '../contexts/I18nContext';
import { LanguageDropdown } from '../components/LanguageDropdown';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
} from '../styles/designSystem';
import { useAnalytics } from '../hooks/useAnalytics';
import { createLogger } from '../services/logging';

const log = createLogger('Settings');

const DEFAULT_SETTINGS: UserSettings = {
  unitsWeight: 'kg',
  unitsDistance: 'km',
  sex: 'M',
  language: 'en',
  excludedEquipment: [],
  sensitiveZones: [],
};

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { settings, loading: settingsLoading, updateSettings, refreshExercises } = useSettings();
  const { t, changeLanguage, isChangingLanguage } = useI18n();
  const analytics = useAnalytics();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await supabase.auth.signOut();
    await AsyncStorage.removeItem('isDevLogin');
    navigation.replace('Login');
  };

  const handleUnitChange = useCallback((type: 'weight' | 'distance', value: 'kg' | 'lbs' | 'km' | 'miles') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const oldValue = type === 'weight' ? settings.unitsWeight : settings.unitsDistance;

    if (type === 'weight') {
      updateSettings({ unitsWeight: value as 'kg' | 'lbs' });
    } else {
      updateSettings({ unitsDistance: value as 'km' | 'miles' });
    }

    analytics.track('Settings Changed', {
      setting_type: `units_${type}`,
      old_value: oldValue,
      new_value: value,
    });

    analytics.setUserProperties({
      [type === 'weight' ? 'units_weight' : 'units_distance']: value
    });
  }, [updateSettings, analytics, settings.unitsWeight, settings.unitsDistance]);

  const handleSexChange = useCallback((value: 'M' | 'F') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const oldValue = settings.sex;
    updateSettings({ sex: value });

    analytics.track('Settings Changed', {
      setting_type: 'sex',
      old_value: oldValue,
      new_value: value,
    });

    analytics.setUserProperties({ sex: value });
  }, [updateSettings, analytics, settings.sex]);

  const handleLanguageChange = useCallback((language: 'en' | 'es' | 'pt' | 'it' | 'fr') => {
    const oldLanguage = settings.language;
    changeLanguage(language);

    analytics.track('Language Changed', {
      old_language: oldLanguage,
      new_language: language,
    });

    analytics.setUserProperties({ language: language });
  }, [changeLanguage, analytics, settings.language]);

  const handleDeleteAccount = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'No authenticated user');
        return;
      }

      const { error: historyError } = await supabase
        .from('workout_history')
        .delete()
        .eq('user_id', user.id);

      if (historyError) {
        log.error('Error deleting workout history', historyError);
        Alert.alert('Error', 'Could not delete workout history');
        return;
      }

      const { error: settingsError } = await supabase
        .from('user_settings')
        .update({
          sex: 'M',
          units_weight: 'kg',
          units_distance: 'km',
          language: 'en'
        })
        .eq('user_id', user.id);

      if (settingsError) {
        log.error('Error resetting settings', settingsError);
        Alert.alert('Error', 'Could not reset settings');
        return;
      }

      updateSettings(DEFAULT_SETTINGS);
      refreshExercises();
      setShowDeleteModal(false);
    } catch (error) {
      log.error('Error in delete account process', error);
      Alert.alert('Error', 'An error occurred while processing your request');
    }
  };

  const handleGetSupport = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = 'https://plmacsueqlj.typeform.com/to/IgQquNwy';
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Cannot open support link');
    }
  };

  const getSexDisplayText = (sex: 'F' | 'M') => sex === 'M' ? t('settings.male') : t('settings.female');

  if (settingsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
        <Text style={styles.loadingText}>{t('settings.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
          <Text style={styles.title}>{t('settings.title')}</Text>
          <Text style={styles.subtitle}>{t('settings.subtitle')}</Text>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Preferences Section */}
          <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="tune-vertical" size={20} color={Colors.primary.main} />
              <Text style={styles.cardTitle}>{t('settings.preferences')}</Text>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t('settings.rxLoad')}</Text>
              <View style={styles.segmentedControl}>
                <Pressable
                  style={[styles.segment, settings.sex === 'M' && styles.segmentActive]}
                  onPress={() => handleSexChange('M')}
                >
                  <Text style={[styles.segmentText, settings.sex === 'M' && styles.segmentTextActive]}>
                    {getSexDisplayText('M')}
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.segment, settings.sex === 'F' && styles.segmentActive]}
                  onPress={() => handleSexChange('F')}
                >
                  <Text style={[styles.segmentText, settings.sex === 'F' && styles.segmentTextActive]}>
                    {getSexDisplayText('F')}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t('settings.weightUnits')}</Text>
              <View style={styles.segmentedControl}>
                <Pressable
                  style={[styles.segment, settings.unitsWeight === 'kg' && styles.segmentActive]}
                  onPress={() => handleUnitChange('weight', 'kg')}
                >
                  <Text style={[styles.segmentText, settings.unitsWeight === 'kg' && styles.segmentTextActive]}>kg</Text>
                </Pressable>
                <Pressable
                  style={[styles.segment, settings.unitsWeight === 'lbs' && styles.segmentActive]}
                  onPress={() => handleUnitChange('weight', 'lbs')}
                >
                  <Text style={[styles.segmentText, settings.unitsWeight === 'lbs' && styles.segmentTextActive]}>lbs</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t('settings.heightUnits')}</Text>
              <View style={styles.segmentedControl}>
                <Pressable
                  style={[styles.segment, settings.unitsDistance === 'km' && styles.segmentActive]}
                  onPress={() => handleUnitChange('distance', 'km')}
                >
                  <Text style={[styles.segmentText, settings.unitsDistance === 'km' && styles.segmentTextActive]}>km</Text>
                </Pressable>
                <Pressable
                  style={[styles.segment, settings.unitsDistance === 'miles' && styles.segmentActive]}
                  onPress={() => handleUnitChange('distance', 'miles')}
                >
                  <Text style={[styles.segmentText, settings.unitsDistance === 'miles' && styles.segmentTextActive]}>miles</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t('settings.language')}</Text>
              <LanguageDropdown
                value={settings.language}
                onChange={handleLanguageChange}
                disabled={isChangingLanguage}
              />
            </View>
          </Animated.View>

          {/* App Section */}
          <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="information-outline" size={20} color={Colors.primary.main} />
              <Text style={styles.cardTitle}>{t('settings.app')}</Text>
            </View>

            <Pressable style={styles.linkRow} onPress={handleGetSupport}>
              <Text style={styles.linkText}>{t('settings.getSupport')}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.text.tertiary} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.linkRow} onPress={() => navigation.navigate('PrivacyPolicy')}>
              <Text style={styles.linkText}>{t('settings.privacyPolicy')}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.text.tertiary} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Terms')}>
              <Text style={styles.linkText}>{t('settings.termsAndConditions')}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.text.tertiary} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.linkRow} onPress={() => setShowDeleteModal(true)}>
              <Text style={[styles.linkText, { color: Colors.semantic.error }]}>{t('settings.deleteAccount')}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.semantic.error} />
            </Pressable>
          </Animated.View>

          {/* Logout Button */}
          <Animated.View entering={FadeInDown.duration(400).delay(300)}>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <MaterialCommunityIcons name="logout" size={20} color={Colors.text.inverse} />
              <Text style={styles.logoutButtonText}>{t('settings.logout')}</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {/* Delete Account Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowDeleteModal(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={48}
              color={Colors.semantic.error}
              style={{ marginBottom: Spacing.md }}
            />
            <Text style={styles.modalTitle}>{t('settings.deleteAccountModal.title')}</Text>
            <Text style={styles.modalText}>{t('settings.deleteAccountModal.message')}</Text>
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.modalButtonTextCancel}>{t('settings.deleteAccountModal.cancel')}</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonDelete]}
                onPress={handleDeleteAccount}
              >
                <Text style={styles.modalButtonTextDelete}>{t('settings.deleteAccountModal.deleteData')}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.void,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background.void,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginTop: Spacing.md,
  },
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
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
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.state.border,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  cardTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.bodyLarge,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  settingLabel: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.state.border,
    overflow: 'hidden',
  },
  segment: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    minWidth: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.primary.main,
  },
  segmentText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.small,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  segmentTextActive: {
    color: Colors.text.inverse,  // Dark text on yellow background
  },
  divider: {
    height: 1,
    backgroundColor: Colors.state.border,
    marginHorizontal: Spacing.lg,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  linkText: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    ...Shadows.glow.primary,
  },
  logoutButtonText: {
    color: Colors.text.inverse,  // Dark text on yellow background
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    ...Shadows.lg,
  },
  modalTitle: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.h2,
    fontFamily: Typography.fonts.displaySemibold,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  modalText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.body,
    marginBottom: Spacing.lg,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: Colors.background.surface,
    borderWidth: 1,
    borderColor: Colors.state.border,
  },
  modalButtonDelete: {
    backgroundColor: Colors.semantic.error,
  },
  modalButtonTextCancel: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
  modalButtonTextDelete: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.body,
    fontFamily: Typography.fonts.bodySemibold,
    fontWeight: Typography.weights.semibold,
  },
});
