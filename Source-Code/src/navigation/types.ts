import type { NavigatorScreenParams } from '@react-navigation/native';
import type { CategoryId } from '../data/categories';
import type { IncidentCategory, SOSTriggerSource } from '../types/safetrace';

export type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingFeatures: undefined;
  OnboardingPrivacy: undefined;
  OnboardingContacts: undefined;
  OnboardingPermissions: undefined;
};

export type MainTabParamList = {
  DiscoverTab: undefined;
  GuidesTab: undefined;
  ActivityTab: undefined;
  ProgressTab: undefined;
};

export type RootStackParamList = {
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Search: undefined;
  Awareness: undefined;
  Rights: undefined;
  EvidenceGuide: undefined;
  EvidenceChecklist: undefined;
  PlatformGuides: undefined;
  RealExamples: undefined;
  Quiz: undefined;
  MissingProofGame: undefined;
  RecordBuilder: undefined;
  ExportReport: { incidentId?: string } | undefined;
  ResultsDashboard: undefined;
  PrivacySecurity: undefined;
  Reminders: undefined;
  HelpSupport: undefined;
  CategoryDetail: { categoryId: CategoryId };
  Trace: undefined;
  Trips: undefined;
  Circle: undefined;
  SOSActive: { source: SOSTriggerSource } | undefined;
  StartTrip: undefined;
  TripDetail: { tripId: string };
  ReportIncident:
    | {
        presetLocation?: string;
        presetTitle?: string;
        presetDescription?: string;
        presetCategory?: IncidentCategory;
      }
    | undefined;
  IncidentDetail: { incidentId: string };
  ContactDetail: { contactId?: string } | undefined;
  Settings: undefined;
};
