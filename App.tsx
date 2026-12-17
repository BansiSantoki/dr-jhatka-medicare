import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AppColors } from './src/constants/colors';
import { AppProvider } from './src/context/AppContext';
import { RazorpayProvider } from './src/context/RazorpayContext';
import { RecaptchaProvider } from './src/context/RecaptchaContext';
import { RootStackParamList } from './src/navigation/types';
import { SplashScreen } from './src/screens/SplashScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SelectLocationScreen } from './src/screens/SelectLocationScreen';
import { MainNavigationScreen } from './src/screens/MainNavigationScreen';
import { ServiceDetailsScreen } from './src/screens/ServiceDetailsScreen';
import { AmbulanceServiceScreen } from './src/screens/AmbulanceServiceScreen';
import { DoctorVisitServiceScreen } from './src/screens/DoctorVisitServiceScreen';
import { PhysiotherapyServiceScreen } from './src/screens/PhysiotherapyServiceScreen';
import { IcuAtHomeScreen } from './src/screens/IcuAtHomeScreen';
import { HealthCardScreen } from './src/screens/HealthCardScreen';
import { HealthCampsScreen } from './src/screens/HealthCampsScreen';
import { GalleryScreen } from './src/screens/GalleryScreen';
import { PartnerRegistrationScreen } from './src/screens/PartnerRegistrationScreen';
import { BookingScreen } from './src/screens/BookingScreen';
import { CartScreen } from './src/screens/CartScreen';
import { PaymentScreen } from './src/screens/PaymentScreen';
import { ConfirmationScreen } from './src/screens/ConfirmationScreen';
import { TrackingScreen } from './src/screens/TrackingScreen';
import { MyBookingsScreen } from './src/screens/MyBookingsScreen';
import { FamilyMembersScreen } from './src/screens/FamilyMembersScreen';
import { PrescriptionsScreen } from './src/screens/PrescriptionsScreen';
import { PaymentHistoryScreen } from './src/screens/PaymentHistoryScreen';
import { SupportScreen } from './src/screens/SupportScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color={AppColors.primaryDark} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <RazorpayProvider>
        <RecaptchaProvider>
          <AppProvider>
            <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Splash"
              screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                contentStyle: { backgroundColor: '#FFFFFF' },
              }}
            >
              <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
              <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'fade' }} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="SelectLocation" component={SelectLocationScreen} />
              <Stack.Screen name="MainTabs" component={MainNavigationScreen} />
              <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
              <Stack.Screen name="AmbulanceService" component={AmbulanceServiceScreen} />
              <Stack.Screen name="DoctorVisitService" component={DoctorVisitServiceScreen} />
              <Stack.Screen name="PhysiotherapyService" component={PhysiotherapyServiceScreen} />
              <Stack.Screen name="IcuAtHome" component={IcuAtHomeScreen} />
              <Stack.Screen name="HealthCard" component={HealthCardScreen} />
              <Stack.Screen name="HealthCamps" component={HealthCampsScreen} />
              <Stack.Screen name="Gallery" component={GalleryScreen} />
              <Stack.Screen name="PartnerRegistration" component={PartnerRegistrationScreen} />
              <Stack.Screen name="Booking" component={BookingScreen} />
              <Stack.Screen name="Cart">
                {(props) => <CartScreen {...props} showBackButton={props.route.params?.showBackButton ?? true} />}
              </Stack.Screen>
              <Stack.Screen name="Payment" component={PaymentScreen} />
              <Stack.Screen name="Confirmation" component={ConfirmationScreen} />
              <Stack.Screen name="Tracking" component={TrackingScreen} />
              <Stack.Screen name="MyBookings">
                {(props) => (
                  <MyBookingsScreen {...props} showBackButton={props.route.params?.showBackButton ?? true} />
                )}
              </Stack.Screen>
              <Stack.Screen name="FamilyMembers" component={FamilyMembersScreen} />
              <Stack.Screen name="Prescriptions" component={PrescriptionsScreen} />
              <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
              <Stack.Screen name="Support" component={SupportScreen} />
            </Stack.Navigator>
          </NavigationContainer>
          </AppProvider>
        </RecaptchaProvider>
      </RazorpayProvider>
    </SafeAreaProvider>
  );
}
