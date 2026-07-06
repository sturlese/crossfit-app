import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../contexts/I18nContext';
import { Colors, ComponentTokens } from '../styles/designSystem';

interface WodOptimizingLoaderProps {
  visible: boolean;
}

export const WodOptimizingLoader: React.FC<WodOptimizingLoaderProps> = ({ visible }) => {
  const { t } = useI18n();

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        <LinearGradient
          colors={[Colors.background.surface, Colors.background.elevated]}
          style={styles.gradient}
        >
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="dumbbell" size={50} color={Colors.primary.main} />
          </View>
          <Text style={styles.title}>{t('loader.optimizingTitle')}</Text>
          <Text style={styles.subtitle}>{t('loader.optimizingSubtitle')}</Text>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ComponentTokens.modal.overlayColor,
  },
  gradient: {
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    width: '80%',
  },
  iconContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary.main,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
}); 