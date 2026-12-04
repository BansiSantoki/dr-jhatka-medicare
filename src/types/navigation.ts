import { NavigatorScreenParams } from '@react-navigation/native';
import { ServiceModel } from './models';

export type MainTabParamList = {
  HomeTab: undefined;
  ServicesTab: undefined;
  CartTab: undefined;
  BookingsTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  SelectLocation: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ServiceDetails: { service: ServiceModel };
  DoctorVisitService: undefined;
  AmbulanceService: { initialCategory?: string } | undefined;
  IcuAtHome: undefined;
  HealthCard: undefined;
  PhysiotherapyService: { initialStep?: number; problemId?: string } | undefined;
  Payment: { serviceName?: string; totalAmount?: number; bookingDraft?: any } | undefined;
  Confirmation: { bookingId: string } | undefined;
  Tracking: { bookingId: string } | undefined;
  FamilyMembers: undefined;
  HealthRecords: undefined;
  Prescriptions: undefined;
  PaymentHistory: undefined;
  Support: undefined;
};
