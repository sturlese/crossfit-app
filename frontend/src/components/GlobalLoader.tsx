import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import { useI18n } from '../contexts/I18nContext';
import { Colors, ComponentTokens } from '../styles/designSystem';

interface GlobalLoaderProps {
  visible: boolean;
}

export const GlobalLoader: React.FC<GlobalLoaderProps> = ({ visible }) => {
  const { t } = useI18n();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <LinearGradient
          colors={[Colors.background.surface, Colors.background.elevated]}
          style={styles.gradient}
        >
          <View style={styles.iconContainer}>
            <LottieView
              source={require('../assets/lottie/loader.json')}
              autoPlay
              loop
              style={{ width: 220, height: 220 }}
              colorFilters={[
                { keypath: '**', color: Colors.primary.main }
              ]}
            />
          </View>
          <Text style={styles.chalkTitle}>{t('loader.globalTitle')}</Text>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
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
  chalkTitle: {
    color: Colors.primary.main,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
    marginTop: 4,
    letterSpacing: 0.5,
  },
}); 