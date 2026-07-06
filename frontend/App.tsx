import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';

// New Incubus Design System fonts
import { useFonts } from 'expo-font';
import {
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';

// Legacy fonts (keeping for backwards compatibility during migration)
import { Montserrat_500Medium, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { RobotoMono_700Bold } from '@expo-google-fonts/roboto-mono';

import { ActivityIndicator, View, StatusBar } from 'react-native';
import { SettingsProvider } from './src/contexts/SettingsContext';
import { I18nProvider } from './src/contexts/I18nContext';
import { GlobalErrorBoundary } from './src/components/error-boundaries';
import { Colors } from './src/styles/designSystem';

export default function App() {
  const [fontsLoaded] = useFonts({
    // New Incubus fonts
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_700Bold,
    // Legacy fonts (backwards compatibility)
    Montserrat_500Medium,
    Montserrat_700Bold,
    RobotoMono_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background.void }}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GlobalErrorBoundary>
        <StatusBar
          backgroundColor={Colors.background.void}
          barStyle="light-content"
          translucent={false}
        />
        <SafeAreaProvider>
          <SettingsProvider>
            <I18nProvider>
              <AppNavigator />
            </I18nProvider>
          </SettingsProvider>
        </SafeAreaProvider>
      </GlobalErrorBoundary>
    </GestureHandlerRootView>
  );
}
