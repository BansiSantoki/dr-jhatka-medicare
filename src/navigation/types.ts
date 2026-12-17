import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookingModel, ServiceModel, ServicePackage } from '../types/models';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  SelectLocation: { isChangingLocation?: boolean } | undefined;
  MainTabs: undefined;
  ServiceDetails: { service: ServiceModel };
  AmbulanceService: { initialCategory?: string } | undefined;
  DoctorVisitService: { initialOption?: string } | undefined;
  PhysiotherapyService: { initialCondition?: string } | undefined;
  IcuAtHome: { initialCareTier?: string } | undefined;
  HealthCard: undefined;
  HealthCamps: undefined;
  Gallery: { initialItemId?: string } | undefined;
  PartnerRegistration: { initialType?: string; initialTab?: 'apply' | 'directory' } | undefined;
  Booking: { service: ServiceModel; selectedPackage?: ServicePackage | null };
  Cart: { showBackButton?: boolean } | undefined;
  Payment: {
    items: {
      id: string;
      service: ServiceModel;
      selectedPackage?: ServicePackage | null;
      quantity: number;
      appointmentDate?: string;
      appointmentTime?: string;
      patientName?: string;
    }[];
    totalAmount: number;
    appointmentDate: string;
    appointmentTime: string;
    patientName: string;
    patientAge: string;
    patientGender: string;
    patientPhone: string;
    address: string;
    city: string;
  };
  Confirmation: { booking: BookingModel };
  Tracking: { booking: BookingModel; isFromConfirmation?: boolean };
  MyBookings: { showBackButton?: boolean } | undefined;
  FamilyMembers: undefined;
  Prescriptions: undefined;
  PaymentHistory: undefined;
  Support: undefined;
};

export function navigateToService(
  navigation: NativeStackNavigationProp<RootStackParamList>,
  service: ServiceModel
): void {
  const name = service.name.toLowerCase();
  const cat = service.category.toLowerCase();

  if (service.id === 'health_card_1' || cat.includes('health card') || name.includes('health card')) {
    navigation.navigate('HealthCard');
  } else if (service.id === 'icu_home_1' || cat.includes('icu') || name.includes('icu')) {
    navigation.navigate('IcuAtHome');
  } else if (cat.includes('ambulance') || service.id.startsWith('amb_') || name.includes('ambulance')) {
    const initialCategory = name.includes('oxygen') ? 'Oxygen Ambulance' : 'Normal Ambulance';
    navigation.navigate('AmbulanceService', { initialCategory });
  } else if (service.id === 'doc_visit_1' || cat.includes('doctor') || name.includes('doctor')) {
    navigation.navigate('DoctorVisitService');
  } else if (service.id === 'physio_1' || cat.includes('physio') || name.includes('physio')) {
    navigation.navigate('PhysiotherapyService');
  } else {
    navigation.navigate('ServiceDetails', { service });
  }
}
