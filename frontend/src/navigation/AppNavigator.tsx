import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { GlobalLoader } from '../components/GlobalLoader';
import { LoaderProvider, useGlobalLoader } from '../contexts/LoaderContext';
import { AuthErrorBoundary, WorkoutErrorBoundary } from '../components/error-boundaries';
import { ServiceProvider } from '../di';
import { useAnalytics } from '../hooks/useAnalytics';
import { Colors, ComponentTokens } from '../styles/designSystem';

import { WodGeneratorScreen } from '../screens/WodGeneratorScreen';
import { ActiveWorkoutScreen } from '../screens/ActiveWorkoutScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { MyWodsScreen } from '../screens/MyWodsScreen';
import { CreateWorkoutScreen } from '../screens/CreateWorkoutScreen';
import { WodType, WodExercise, Wod, WarmupStep } from '../types';
import WodResultScreen from '../screens/WodResultScreen';
import LoginScreen from '../screens/LoginScreen';
import AuthLoadingScreen from '../screens/AuthLoadingScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsScreen from '../screens/TermsScreen';
import OnboardingScreen from '../screens/OnboardingScreen';

export type RootStackParamList = {
  Main: {
    screen?: 'History' | 'Generator' | 'MyWods' | 'Settings';
  };
  ActiveWorkout: {
    wodType?: WodType;
    exercises?: WodExercise[];
    timeCap?: number;
    rounds?: number;
    wodId?: string;
    createdAt?: string;
    warmup?: WarmupStep[];
    customWorkoutId?: string; // If starting a custom workout
  };
  WodResult: {
    wod: Wod | WodExercise[];
    wodType: WodType;
    wodId: string;
    createdAt: string;
    allExercises: any[];
    userUnits: any;
    userPrefs: any;
    timeCap?: number;
    rounds?: number;
  };
  CreateWorkout: { workoutId?: string } | undefined;
  Login: { email?: string; password?: string } | undefined;
  AuthLoading: undefined;
  Onboarding: undefined;
  PrivacyPolicy: undefined;
  Terms: undefined;
};

export type MainTabParamList = {
  Generator: undefined;
  MyWods: undefined;
  History: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabs = () => {
  return (
    <Tab.Navigator
      id={undefined}
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Generator') {
            iconName = focused ? 'fitness' : 'fitness-outline';
          } else if (route.name === 'MyWods') {
            iconName = focused ? 'clipboard' : 'clipboard-outline';
          } else if (route.name === 'History') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary.main,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: Colors.background.void,
          borderTopWidth: 1,
          borderTopColor: Colors.state.border,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      })}
    >
      <Tab.Screen
        name="Generator"
        options={{ title: 'WOD Flow', headerShown: false }}
      >
        {() => (
          <WorkoutErrorBoundary>
            <WodGeneratorScreen />
          </WorkoutErrorBoundary>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="MyWods"
        component={MyWodsScreen}
        options={{ title: 'My WODs', headerShown: false }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'History', headerShown: false }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings', headerShown: false }}
      />
    </Tab.Navigator>
  );
};

const AppNavigatorContent = () => {
  const { loaderVisible } = useGlobalLoader();
  const analytics = useAnalytics();

  const handleNavigationState = (state: any) => {
    if (state) {
      const currentRoute = getCurrentRoute(state);
      if (currentRoute) {
        analytics.track('Screen Viewed', {
          screen_name: currentRoute,
        });
      }
    }
  };

  const getCurrentRoute = (state: any): string | null => {
    if (!state || !state.routes || state.routes.length === 0) {
      return null;
    }

    const route = state.routes[state.index];
    if (route.state) {
      return getCurrentRoute(route.state);
    }

    return route.name;
  };
  
  return (
    <View style={styles.container}>
      <NavigationContainer onStateChange={handleNavigationState}>
        <Stack.Navigator id={undefined} initialRouteName="AuthLoading">
          <Stack.Screen
            name="AuthLoading"
            component={AuthLoadingScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            options={{ headerShown: false }}
          >
            {() => (
              <AuthErrorBoundary>
                <LoginScreen />
              </AuthErrorBoundary>
            )}
          </Stack.Screen>
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ActiveWorkout"
            options={{ headerShown: false }}
          >
            {() => (
              <WorkoutErrorBoundary>
                <ActiveWorkoutScreen />
              </WorkoutErrorBoundary>
            )}
          </Stack.Screen>
          <Stack.Screen
            name="WodResult"
            component={WodResultScreen}
            options={{
              headerShown: false,
              presentation: 'modal',
              gestureEnabled: true,
              gestureDirection: 'vertical',
            }}
          />
          <Stack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicyScreen}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="Terms"
            component={TermsScreen}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="CreateWorkout"
            component={CreateWorkoutScreen}
            options={{ headerShown: false, presentation: 'modal' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <GlobalLoader visible={loaderVisible} />
    </View>
  );
};

export const AppNavigator = () => {
  return (
    <ServiceProvider>
      <LoaderProvider>
        <AppNavigatorContent />
      </LoaderProvider>
    </ServiceProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 