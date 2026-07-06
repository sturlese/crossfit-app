import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Pressable,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from './design-system';
import { useI18n } from '../contexts/I18nContext';

interface WorkoutActionsMenuProps {
  visible: boolean;
  onClose: () => void;
  onStart: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  workoutName: string;
  testID?: string;
}

interface ActionItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  testID?: string;
}

const ActionItem: React.FC<ActionItemProps> = React.memo(({
  icon,
  label,
  onPress,
  destructive = false,
  testID,
}) => (
  <TouchableOpacity
    style={styles.actionItem}
    onPress={onPress}
    testID={testID}
  >
    <MaterialCommunityIcons
      name={icon as any}
      size={24}
      color={destructive ? '#e74c3c' : Colors.text.primary}
    />
    <Text style={[styles.actionLabel, destructive && styles.actionLabelDestructive]}>
      {label}
    </Text>
  </TouchableOpacity>
));

ActionItem.displayName = 'ActionItem';

export const WorkoutActionsMenu: React.FC<WorkoutActionsMenuProps> = React.memo(({
  visible,
  onClose,
  onStart,
  onEdit,
  onDuplicate,
  onDelete,
  workoutName,
  testID = 'workout-actions-menu',
}) => {
  const { t } = useI18n();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      testID={testID}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {workoutName}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
              testID={`${testID}-close`}
            >
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={Colors.text.secondary}
              />
            </TouchableOpacity>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <ActionItem
              icon="play-circle-outline"
              label={t('myWods.startWorkout')}
              onPress={onStart}
              testID={`${testID}-start`}
            />
            <ActionItem
              icon="pencil-outline"
              label={t('myWods.editWorkout')}
              onPress={onEdit}
              testID={`${testID}-edit`}
            />
            <ActionItem
              icon="content-copy"
              label={t('myWods.duplicateWorkout')}
              onPress={onDuplicate}
              testID={`${testID}-duplicate`}
            />
            <View style={styles.divider} />
            <ActionItem
              icon="delete-outline"
              label={t('myWods.deleteWorkout')}
              onPress={onDelete}
              destructive
              testID={`${testID}-delete`}
            />
          </View>
        </View>
      </Pressable>
    </Modal>
  );
});

WorkoutActionsMenu.displayName = 'WorkoutActionsMenu';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingBottom: Spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background.tertiary,
  },
  title: {
    ...Typography.h3,
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.md,
  },
  actions: {
    paddingVertical: Spacing.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  actionLabel: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  actionLabelDestructive: {
    color: '#e74c3c',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.background.tertiary,
    marginVertical: Spacing.sm,
    marginHorizontal: Spacing.md,
  },
});
