import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { WarmupStep } from '../types/wod';
import { useI18n } from '../contexts/I18nContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../styles/designSystem';

interface WarmupSectionProps {
  warmup: WarmupStep[];
}

export const WarmupSection: React.FC<WarmupSectionProps> = ({ warmup }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useI18n();

  if (!warmup || warmup.length === 0) {
    return null;
  }

  const generalSteps = warmup.filter(step => step.type === 'general');
  const specificSteps = warmup.filter(step => step.type === 'specific');

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const renderStep = (step: WarmupStep, index: number) => (
    <View key={index} style={styles.stepContainer}>
      <Text style={styles.stepName}>{step.name}</Text>
      <Text style={styles.stepDetails}>
        {step.reps || step.duration} - {step.description}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={toggleExpanded}>
        <Text style={styles.headerTitle}>{t('workout.warmup')}</Text>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={Colors.primary.main}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          {generalSteps.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('workout.warmup.general')} (3 min)</Text>
              {generalSteps.map((step, index) => renderStep(step, index))}
            </View>
          )}

          {specificSteps.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('workout.warmup.specific')} (7 min)</Text>
              {specificSteps.map((step, index) => renderStep(step, index))}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.surface,
    borderRadius: BorderRadius.lg,
    marginVertical: Spacing.sm,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background.elevated,
  },
  headerTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary.main,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.sizes.body,
    fontWeight: Typography.weights.medium,
    color: Colors.text.tertiary,
    marginBottom: Spacing.md,
  },
  stepContainer: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
  },
  stepName: {
    fontSize: Typography.sizes.body,
    fontWeight: Typography.weights.medium,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  stepDetails: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});