import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeTrace } from '../context/SafeTraceContext';
import { useTheme } from '../context/ThemeContext';
import { CircleScreen } from '../screens/circle/CircleScreen';
import { ContactDetailScreen } from '../screens/circle/ContactDetailScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { IncidentDetailScreen } from '../screens/incidents/IncidentDetailScreen';
import { IncidentsScreen } from '../screens/incidents/IncidentsScreen';
import { ReportIncidentScreen } from '../screens/incidents/ReportIncidentScreen';
import { OnboardingContactsScreen } from '../screens/onboarding/OnboardingContactsScreen';
import { OnboardingPermissionsScreen } from '../screens/onboarding/OnboardingPermissionsScreen';
import { OnboardingWelcomeScreen } from '../screens/onboarding/OnboardingWelcomeScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { SOSActiveScreen } from '../screens/sos/SOSActiveScreen';
import { TraceScreen } from '../screens/trace/TraceScreen';
import { StartTripScreen } from '../screens/trips/StartTripScreen';
import { TripDetailScreen } from '../screens/trips/TripDetailScreen';
import { TripsScreen } from '../screens/trips/TripsScreen';
import { cardShadow, radius, typography } from '../theme';
import type {
  MainTabParamList,
  OnboardingStackParamList,
  RootStackParamList,
} from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const OnboardingStack = createNativeStackNavigator<OnboardingStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

function OnboardingNavigator() {
  return (
    <OnboardingStack.Navigator screenOptions={{ headerShown: false }}>
      <OnboardingStack.Screen name="OnboardingWelcome" component={OnboardingWelcomeScreen} />
      <OnboardingStack.Screen name="OnboardingContacts" component={OnboardingContactsScreen} />
      <OnboardingStack.Screen name="OnboardingPermissions" component={OnboardingPermissionsScreen} />
    </OnboardingStack.Navigator>
  );
}

function MainTabNavigator() {
  const { colors, isDark } = useTheme();
  const { openIncidentsCount, activeTrip } = useSafeTrace();

  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: [
          {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 70,
            paddingTop: 8,
            paddingBottom: 10,
          },
          !isDark ? cardShadow(colors.shadow, 'medium') : null,
        ],
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarBadgeStyle: {
          backgroundColor: colors.danger,
          color: '#FFFFFF',
          fontSize: 10,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconMap: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
            HomeTab: focused ? 'shield-checkmark' : 'shield-checkmark-outline',
            TraceTab: focused ? 'navigate-circle' : 'navigate-circle-outline',
            TripsTab: focused ? 'time' : 'time-outline',
            CircleTab: focused ? 'people' : 'people-outline',
            LogTab: focused ? 'document-text' : 'document-text-outline',
          };
          return (
            <View
              style={[
                styles.tabIconPill,
                focused ? { backgroundColor: colors.tabActiveBg } : null,
              ]}
            >
              <Ionicons name={iconMap[route.name]} size={Math.max(size - 2, 20)} color={color} />
            </View>
          );
        },
      })}
    >
      <MainTab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <MainTab.Screen name="TraceTab" component={TraceScreen} options={{ title: 'Trace' }} />
      <MainTab.Screen
        name="TripsTab"
        component={TripsScreen}
        options={{
          title: 'Trips',
          tabBarBadge: activeTrip ? '•' : undefined,
          tabBarBadgeStyle: activeTrip
            ? { backgroundColor: colors.primary, color: colors.textInverse, fontSize: 10 }
            : undefined,
        }}
      />
      <MainTab.Screen name="CircleTab" component={CircleScreen} options={{ title: 'Circle' }} />
      <MainTab.Screen
        name="LogTab"
        component={IncidentsScreen}
        options={{
          title: 'Log',
          tabBarBadge: openIncidentsCount > 0 ? openIncidentsCount : undefined,
        }}
      />
    </MainTab.Navigator>
  );
}

export function RootNavigator() {
  const { hydrated, snapshot } = useSafeTrace();
  const { colors, isDark } = useTheme();

  if (!hydrated) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[typography.bodyStrong, { color: colors.textSecondary }]}>
          Loading SafeTrace…
        </Text>
      </View>
    );
  }

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!snapshot.preferences.onboardingCompleted ? (
          <RootStack.Screen name="Onboarding" component={OnboardingNavigator} />
        ) : (
          <>
            <RootStack.Screen name="MainTabs" component={MainTabNavigator} />
            <RootStack.Screen
              name="SOSActive"
              component={SOSActiveScreen}
              options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
            />
            <RootStack.Screen
              name="StartTrip"
              component={StartTripScreen}
              options={{ presentation: 'modal' }}
            />
            <RootStack.Screen name="TripDetail" component={TripDetailScreen} />
            <RootStack.Screen
              name="ReportIncident"
              component={ReportIncidentScreen}
              options={{ presentation: 'modal' }}
            />
            <RootStack.Screen name="IncidentDetail" component={IncidentDetailScreen} />
            <RootStack.Screen
              name="ContactDetail"
              component={ContactDetailScreen}
              options={{ presentation: 'modal' }}
            />
            <RootStack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  tabIconPill: {
    width: 48,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
