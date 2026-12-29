import React from 'react';
import { StyleSheet, View } from 'react-native';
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
import { AwarenessScreen } from '../screens/awareness/AwarenessScreen';
import { CategoryDetailScreen } from '../screens/categories/CategoryDetailScreen';
import { CircleScreen } from '../screens/circle/CircleScreen';
import { ContactDetailScreen } from '../screens/circle/ContactDetailScreen';
import { EvidenceChecklistScreen } from '../screens/evidence/EvidenceChecklistScreen';
import { EvidenceGuideScreen } from '../screens/evidence/EvidenceGuideScreen';
import { ExportReportScreen } from '../screens/export/ExportReportScreen';
import { GuidesScreen } from '../screens/guides/GuidesScreen';
import { HelpSupportScreen } from '../screens/support/HelpSupportScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { IncidentDetailScreen } from '../screens/incidents/IncidentDetailScreen';
import { IncidentsScreen } from '../screens/incidents/IncidentsScreen';
import { MissingProofGameScreen } from '../screens/game/MissingProofGameScreen';
import { ReportIncidentScreen } from '../screens/incidents/ReportIncidentScreen';
import { OnboardingContactsScreen } from '../screens/onboarding/OnboardingContactsScreen';
import { OnboardingFeaturesScreen } from '../screens/onboarding/OnboardingFeaturesScreen';
import { OnboardingPermissionsScreen } from '../screens/onboarding/OnboardingPermissionsScreen';
import { OnboardingPrivacyScreen } from '../screens/onboarding/OnboardingPrivacyScreen';
import { OnboardingWelcomeScreen } from '../screens/onboarding/OnboardingWelcomeScreen';
import { PlatformGuidesScreen } from '../screens/platforms/PlatformGuidesScreen';
import { PrivacySecurityScreen } from '../screens/privacy/PrivacySecurityScreen';
import { ProgressScreen } from '../screens/progress/ProgressScreen';
import { QuizScreen } from '../screens/quiz/QuizScreen';
import { RealExamplesScreen } from '../screens/examples/RealExamplesScreen';
import { RecordBuilderScreen } from '../screens/builder/RecordBuilderScreen';
import { RemindersScreen } from '../screens/reminders/RemindersScreen';
import { ResultsDashboardScreen } from '../screens/results/ResultsDashboardScreen';
import { RightsScreen } from '../screens/rights/RightsScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { SOSActiveScreen } from '../screens/sos/SOSActiveScreen';
import { TraceScreen } from '../screens/trace/TraceScreen';
import { StartTripScreen } from '../screens/trips/StartTripScreen';
import { TripDetailScreen } from '../screens/trips/TripDetailScreen';
import { TripsScreen } from '../screens/trips/TripsScreen';
import { cardShadow, radius } from '../theme';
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
      <OnboardingStack.Screen name="OnboardingFeatures" component={OnboardingFeaturesScreen} />
      <OnboardingStack.Screen name="OnboardingPrivacy" component={OnboardingPrivacyScreen} />
      <OnboardingStack.Screen name="OnboardingPermissions" component={OnboardingPermissionsScreen} />
      <OnboardingStack.Screen name="OnboardingContacts" component={OnboardingContactsScreen} />
    </OnboardingStack.Navigator>
  );
}

function MainTabNavigator() {
  const { colors, isDark } = useTheme();
  const { openIncidentsCount } = useSafeTrace();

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
          fontSize: 11.5,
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
            DiscoverTab: focused ? 'compass' : 'compass-outline',
            GuidesTab: focused ? 'book' : 'book-outline',
            ActivityTab: focused ? 'pulse' : 'pulse-outline',
            ProgressTab: focused ? 'stats-chart' : 'stats-chart-outline',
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
      <MainTab.Screen name="DiscoverTab" component={HomeScreen} options={{ title: 'Discover' }} />
      <MainTab.Screen name="GuidesTab" component={GuidesScreen} options={{ title: 'Guides' }} />
      <MainTab.Screen
        name="ActivityTab"
        component={IncidentsScreen}
        options={{
          title: 'Activity',
          tabBarBadge: openIncidentsCount > 0 ? openIncidentsCount : undefined,
        }}
      />
      <MainTab.Screen name="ProgressTab" component={ProgressScreen} options={{ title: 'Progress' }} />
    </MainTab.Navigator>
  );
}

export function RootNavigator() {
  const { hydrated, snapshot } = useSafeTrace();
  const { colors, isDark } = useTheme();

  if (!hydrated) {
    return null;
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
            <RootStack.Screen name="Search" component={SearchScreen} />
            <RootStack.Screen name="Awareness" component={AwarenessScreen} />
            <RootStack.Screen name="Rights" component={RightsScreen} />
            <RootStack.Screen name="EvidenceGuide" component={EvidenceGuideScreen} />
            <RootStack.Screen name="EvidenceChecklist" component={EvidenceChecklistScreen} />
            <RootStack.Screen name="PlatformGuides" component={PlatformGuidesScreen} />
            <RootStack.Screen name="RealExamples" component={RealExamplesScreen} />
            <RootStack.Screen name="Quiz" component={QuizScreen} />
            <RootStack.Screen name="MissingProofGame" component={MissingProofGameScreen} />
            <RootStack.Screen
              name="RecordBuilder"
              component={RecordBuilderScreen}
              options={{ presentation: 'modal' }}
            />
            <RootStack.Screen name="ExportReport" component={ExportReportScreen} />
            <RootStack.Screen name="ResultsDashboard" component={ResultsDashboardScreen} />
            <RootStack.Screen name="PrivacySecurity" component={PrivacySecurityScreen} />
            <RootStack.Screen name="Reminders" component={RemindersScreen} />
            <RootStack.Screen name="HelpSupport" component={HelpSupportScreen} />
            <RootStack.Screen name="CategoryDetail" component={CategoryDetailScreen} />
            <RootStack.Screen name="Trace" component={TraceScreen} />
            <RootStack.Screen name="Trips" component={TripsScreen} />
            <RootStack.Screen name="Circle" component={CircleScreen} />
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
  tabIconPill: {
    width: 48,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
