import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import { Colors, Spacing, Typography } from './design-system';

interface EmptyWodsListProps {
  onCreatePress: () => void;
}

export const EmptyWodsList: React.FC<EmptyWodsListProps> = React.memo(({ onCreatePress }) => {
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="clipboard-plus-outline"
          size={80}
          color={Colors.text.tertiary}
        />
      </View>
      <Text style={styles.title}>{t('myWods.emptyTitle')}</Text>
      <Text style={styles.description}>{t('myWods.emptyDescription')}</Text>
      <TouchableOpacity
        style={styles.createButton}
        onPress={onCreatePress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={t('myWods.createFirst')}
      >
        <MaterialCommunityIcons
          name="plus"
          size={24}
          color={Colors.text.inverse}
        />
        <Text style={styles.createButtonText}>{t('myWods.createFirst')}</Text>
      </TouchableOpacity>
    </View>
  );
});

EmptyWodsList.displayName = 'EmptyWodsList';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    marginBottom: Spacing.lg,
    opacity: 0.6,
  },
  title: {
    color: Colors.text.primary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.regular,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary.main,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: 8,
    gap: Spacing.sm,
  },
  createButtonText: {
    color: Colors.text.inverse,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
  },
});
