import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/theme/app_theme.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/providers/auth_provider.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/providers/health_card_provider.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/screens/main_navigation_screen.dart';
import 'package:dr_jatka_medicare/screens/service_details/service_details_screen.dart';
import 'package:dr_jatka_medicare/screens/tracking/tracking_screen.dart';
import 'package:dr_jatka_medicare/screens/onboarding/onboarding_screen.dart';

Widget createTestApp(Widget child, {AppProvider? appProvider}) {
  return MultiProvider(
    providers: [
      ChangeNotifierProvider(create: (_) => appProvider ?? AppProvider()),
      ChangeNotifierProvider(create: (_) => AuthProvider()),
      ChangeNotifierProvider(create: (_) => CartProvider()),
      ChangeNotifierProvider(create: (_) => BookingProvider()),
      ChangeNotifierProvider(create: (_) => LocationProvider()),
      ChangeNotifierProvider(create: (_) => HealthCardProvider()),
    ],
    child: MaterialApp(
      theme: AppTheme.lightTheme,
      home: child,
    ),
  );
}

void main() {
  testWidgets('Back press on Services tab switches back to Home tab', (tester) async {
    final appProvider = AppProvider();
    await tester.pumpWidget(createTestApp(const MainNavigationScreen(), appProvider: appProvider));
    await tester.pumpAndSettle();

    // Switch to Services tab (index 1)
    appProvider.setTabIndex(1);
    await tester.pumpAndSettle();
    expect(appProvider.currentTabIndex, 1);

    // Simulate system back button / back gesture
    final handled = await tester.binding.handlePopRoute();
    expect(handled, true);
    await tester.pumpAndSettle();

    // Verify it navigated to Home tab (index 0)
    expect(appProvider.currentTabIndex, 0);
  });

  testWidgets('Back press on Cart, Bookings, Profile tabs all switch to Home tab', (tester) async {
    final appProvider = AppProvider();
    await tester.pumpWidget(createTestApp(const MainNavigationScreen(), appProvider: appProvider));
    await tester.pumpAndSettle();

    for (int tab = 2; tab <= 4; tab++) {
      appProvider.setTabIndex(tab);
      await tester.pumpAndSettle();
      expect(appProvider.currentTabIndex, tab);

      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      expect(appProvider.currentTabIndex, 0);
    }
  });

  testWidgets('Back press on Home tab displays exit confirmation dialog', (tester) async {
    final appProvider = AppProvider();
    await tester.pumpWidget(createTestApp(const MainNavigationScreen(), appProvider: appProvider));
    await tester.pumpAndSettle();

    expect(appProvider.currentTabIndex, 0);

    // Trigger back press on Home tab
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();

    // Verify confirmation dialog is displayed
    expect(find.text('Exit App'), findsOneWidget);
    expect(find.text('Do you want to exit the app?'), findsOneWidget);
    expect(find.text('Cancel'), findsOneWidget);
    expect(find.text('Exit'), findsOneWidget);

    // Tap Cancel button
    await tester.tap(find.text('Cancel'));
    await tester.pumpAndSettle();

    // Dialog should be dismissed, still on Home tab
    expect(find.text('Exit App'), findsNothing);
    expect(appProvider.currentTabIndex, 0);
  });

  testWidgets('Back press from inner screen (ServiceDetailsScreen) navigates back to previous screen', (tester) async {
    final sampleService = HealthcareRepository.services.first;

    await tester.pumpWidget(
      createTestApp(
        Builder(
          builder: (context) {
            return Scaffold(
              body: ElevatedButton(
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => ServiceDetailsScreen(service: sampleService),
                    ),
                  );
                },
                child: const Text('Open Details'),
              ),
            );
          },
        ),
      ),
    );
    await tester.pumpAndSettle();

    // Open ServiceDetailsScreen
    await tester.tap(find.text('Open Details'));
    await tester.pumpAndSettle();
    expect(find.byType(ServiceDetailsScreen), findsOneWidget);

    // Press back (system back button)
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();

    // Should have popped back to previous screen
    expect(find.byType(ServiceDetailsScreen), findsNothing);
    expect(find.text('Open Details'), findsOneWidget);
  });

  testWidgets('TrackingScreen from confirmation navigates to MainNavigationScreen Home on back', (tester) async {
    final sampleService = HealthcareRepository.services.first;
    final sampleBooking = BookingModel(
      id: 'BK-TEST9999',
      serviceName: sampleService.name,
      serviceImage: sampleService.image,
      quantity: 1,
      bookingDate: DateTime.now(),
      scheduledDate: DateTime.now().add(const Duration(days: 1)),
      scheduledTime: '10:00 AM',
      patientName: 'Test Patient',
      patientAge: '30',
      patientGender: 'Male',
      patientPhone: '+91 9999999999',
      address: '123 Test Street',
      city: 'Ahmedabad',
      status: 'On the Way',
      paymentMethod: 'UPI',
      amountPaid: 499.0,
      partnerName: 'Dr. Test Specialist',
      partnerRole: 'Physiotherapist',
    );

    final appProvider = AppProvider();
    await tester.pumpWidget(
      createTestApp(
        TrackingScreen(
          booking: sampleBooking,
          isFromConfirmation: true,
        ),
        appProvider: appProvider,
      ),
    );
    await tester.pumpAndSettle();

    expect(find.byType(TrackingScreen), findsOneWidget);

    // Tap the AppBar back button
    await tester.tap(find.byIcon(Icons.arrow_back_rounded));
    await tester.pumpAndSettle();

    // Should have navigated to MainNavigationScreen and set tab index to 0
    expect(find.byType(MainNavigationScreen), findsOneWidget);
    expect(appProvider.currentTabIndex, 0);
  });

  testWidgets('OnboardingScreen back press goes to previous slide when page > 0', (tester) async {
    await tester.pumpWidget(createTestApp(const OnboardingScreen()));
    await tester.pumpAndSettle();

    // Advance to slide 2
    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();

    // Verify on second slide (shows back button in AppBar)
    expect(find.byIcon(Icons.arrow_back_ios_new_rounded), findsOneWidget);

    // Trigger system back button
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();

    // Verify back to first slide (no back button in AppBar)
    expect(find.byIcon(Icons.arrow_back_ios_new_rounded), findsNothing);
  });
}
