import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { SplashScreen } from '../screens/Splash/SplashScreen';
import { OnboardingScreen } from '../screens/Onboarding/OnboardingScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { SelectLocationScreen } from '../screens/Location/SelectLocationScreen';
import { BottomTabNavigator } from './BottomTabNavigator';
import { ServiceDetailsScreen } from '../screens/ServiceDetails/ServiceDetailsScreen';
import { DoctorVisitServiceScreen } from '../screens/DoctorVisit/DoctorVisitServiceScreen';
import { AmbulanceServiceScreen } from '../screens/Ambulance/AmbulanceServiceScreen';
import { IcuAtHomeScreen } from '../screens/Icu/IcuAtHomeScreen';
import { HealthCardScreen } from '../screens/HealthCard/HealthCardScreen';
import { PhysiotherapyServiceScreen } from '../screens/Physiotherapy/PhysiotherapyServiceScreen';
import { PaymentScreen } from '../screens/Payment/PaymentScreen';
import { ConfirmationScreen } from '../screens/Confirmation/ConfirmationScreen';
import { TrackingScreen } from '../screens/Tracking/TrackingScreen';
import { FamilyMembersScreen } from '../screens/Profile/FamilyMembersScreen';
import { HealthRecordsScreen } from '../screens/Profile/HealthRecordsScreen';
import { PrescriptionsScreen } from '../screens/Profile/PrescriptionsScreen';
import { PaymentHistoryScreen } from '../screens/Profile/PaymentHistoryScreen';
import { SupportScreen } from '../screens/Profile/SupportScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SelectLocation" component={SelectLocationScreen} />
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
      <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
      <Stack.Screen name="DoctorVisitService" component={DoctorVisitServiceScreen} />
      <Stack.Screen name="AmbulanceService" component={AmbulanceServiceScreen} />
      <Stack.Screen name="IcuAtHome" component={IcuAtHomeScreen} />
      <Stack.Screen name="HealthCard" component={HealthCardScreen} />
      <Stack.Screen name="PhysiotherapyService" component={PhysiotherapyServiceScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="Confirmation" component={ConfirmationScreen} />
      <Stack.Screen name="Tracking" component={TrackingScreen} />
      <Stack.Screen name="FamilyMembers" component={FamilyMembersScreen} />
      <Stack.Screen name="HealthRecords" component={HealthRecordsScreen} />
      <Stack.Screen name="Prescriptions" component={PrescriptionsScreen} />
      <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
    </Stack.Navigator>
  );
};
