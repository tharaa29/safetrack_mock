import type { NavigatorScreenParams } from '@react-navigation/native';
import type { SOSTriggerSource } from '../types/safetrace';

export type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingFeatures: undefined;
  OnboardingPrivacy: undefined;
  OnboardingContacts: undefined;
  OnboardingPermissions: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  TraceTab: undefined;
  TripsTab: undefined;
  CircleTab: undefined;
  LogTab: undefined;
};

export type RootStackParamList = {
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  SOSActive: { source: SOSTriggerSource } | undefined;
  StartTrip: undefined;
  TripDetail: { tripId: string };
  ReportIncident: { presetLocation?: string } | undefined;
  IncidentDetail: { incidentId: string };
  ContactDetail: { contactId?: string } | undefined;
  Settings: undefined;
};
