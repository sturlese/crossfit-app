import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../design-system';
import { ExerciseTag } from '../../types/customWorkout';
import { EXERCISE_CATEGORIES, ExerciseCategoryInfo } from '../../services/ExerciseCatalogService';
import { useI18n } from '../../contexts/I18nContext';

interface ExerciseCategoryTabsProps {
  selectedCategory: ExerciseTag | null;
  onCategorySelect: (category: ExerciseTag | null) => void;
  categoryCounts: Record<ExerciseTag, number>;
  testID?: string;
}

export const ExerciseCategoryTabs: React.FC<ExerciseCategoryTabsProps> = React.memo(({
  selectedCategory,
  onCategorySelect,
  categoryCounts,
  testID = 'exercise-category-tabs',
}) => {
  const { t } = useI18n();

  const getCategoryLabel = (category: ExerciseCategoryInfo): string => {
    const translationKey = `exerciseSelector.category.${category.tag}`;
    return t(translationKey);
  };

  return (
    <View style={styles.container} testID={testID}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* All tab */}
        <TouchableOpacity
          style={[
            styles.tab,
            selectedCategory === null && styles.tabSelected,
          ]}
          onPress={() => onCategorySelect(null)}
          testID={`${testID}-all`}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedCategory === null }}
          accessibilityLabel={`${t('exerciseSelector.allCategories')}, ${Object.values(categoryCounts).reduce((a, b) => a + b, 0)} ${t('exerciseSelector.exercisesFound')}`}
        >
          <MaterialCommunityIcons
            name="view-grid-outline"
            size={18}
            color={selectedCategory === null ? Colors.text.primary : Colors.text.secondary}
            style={styles.tabIcon}
          />
          <Text style={[
            styles.tabText,
            selectedCategory === null && styles.tabTextSelected,
          ]}>
            {t('exerciseSelector.allCategories')}
          </Text>
          <View style={[
            styles.badge,
            selectedCategory === null && styles.badgeSelected,
          ]}>
            <Text style={[
              styles.badgeText,
              selectedCategory === null && styles.badgeTextSelected,
            ]}>
              {Object.values(categoryCounts).reduce((a, b) => a + b, 0)}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Category tabs */}
        {EXERCISE_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.tag;
          const count = categoryCounts[category.tag] || 0;

          return (
            <TouchableOpacity
              key={category.tag}
              style={[
                styles.tab,
                isSelected && styles.tabSelected,
                isSelected && { borderColor: category.color },
              ]}
              onPress={() => onCategorySelect(category.tag)}
              testID={`${testID}-${category.tag}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${getCategoryLabel(category)}, ${count} ${t('exerciseSelector.exercisesFound')}`}
            >
              <MaterialCommunityIcons
                name={category.icon as any}
                size={18}
                color={isSelected ? category.color : Colors.text.secondary}
                style={styles.tabIcon}
              />
              <Text style={[
                styles.tabText,
                isSelected && styles.tabTextSelected,
                isSelected && { color: category.color },
              ]}>
                {getCategoryLabel(category)}
              </Text>
              <View style={[
                styles.badge,
                isSelected && { backgroundColor: category.color },
              ]}>
                <Text style={[
                  styles.badgeText,
                  isSelected && styles.badgeTextSelected,
                ]}>
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
});

ExerciseCategoryTabs.displayName = 'ExerciseCategoryTabs';

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.background.secondary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.background.secondary,
    marginRight: Spacing.xs,
  },
  tabSelected: {
    backgroundColor: Colors.background.tertiary,
    borderColor: Colors.primary.main,
  },
  tabIcon: {
    marginRight: Spacing.xs,
  },
  tabText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  tabTextSelected: {
    color: Colors.primary.main,
    fontWeight: Typography.weights.bold,
  },
  badge: {
    marginLeft: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background.tertiary,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeSelected: {
    backgroundColor: Colors.primary.main,
  },
  badgeText: {
    color: Colors.text.secondary,
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  badgeTextSelected: {
    color: Colors.text.inverse,  // Dark text on yellow background
  },
});
