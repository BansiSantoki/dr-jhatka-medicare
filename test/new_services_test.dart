import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/theme/app_theme.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/providers/auth_provider.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/providers/health_card_provider.dart';
import 'package:dr_jatka_medicare/screens/home/home_screen.dart';
import 'package:dr_jatka_medicare/screens/ambulance/ambulance_service_screen.dart';
import 'package:dr_jatka_medicare/screens/icu/icu_at_home_screen.dart';
import 'package:dr_jatka_medicare/screens/health_card/health_card_screen.dart';
import 'package:dr_jatka_medicare/screens/doctor_visit/doctor_visit_service_screen.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_service_screen.dart';

Widget createTestApp(Widget child) {
  return MultiProvider(
    providers: [
      ChangeNotifierProvider(create: (_) => AppProvider()),
      ChangeNotifierProvider(create: (_) => AuthProvider()),
      ChangeNotifierProvider(create: (_) => CartProvider()),
      ChangeNotifierProvider(create: (_) => BookingProvider()),
      ChangeNotifierProvider(create: (_) => LocationProvider()),
      ChangeNotifierProvider(create: (_) => HealthCardProvider()..init()),
    ],
    child: MaterialApp(
      theme: AppTheme.lightTheme,
      home: child,
    ),
  );
}

void main() {
  testWidgets('AmbulanceServiceScreen renders with categories, distance & emergency actions', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const AmbulanceServiceScreen()));
    await tester.pumpAndSettle();

    // Verify Title & Sections
    expect(find.text('24/7 Ambulance Service'), findsOneWidget);
    expect(find.text('Emergency Call'), findsOneWidget);
    expect(find.text('WhatsApp 24x7'), findsOneWidget);
    expect(find.text('Select Ambulance Category'), findsOneWidget);
    expect(find.text('Normal Ambulance'), findsOneWidget);
    expect(find.text('Oxygen Ambulance'), findsOneWidget);
    expect(find.text('Estimated Distance'), findsOneWidget);
    expect(find.text('Book Ambulance'), findsOneWidget);

    // Tap on Oxygen Ambulance
    await tester.tap(find.text('Oxygen Ambulance'));
    await tester.pumpAndSettle();

    // Verify total price recalculated (1699 for base 5km)
    expect(find.text('₹1699'), findsWidgets);
  });

  testWidgets('IcuAtHomeScreen renders with care tiers, equipment checklist and assessment form', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const IcuAtHomeScreen()));
    await tester.pumpAndSettle();

    // Verify Title & Key Sections
    expect(find.text('ICU at Home'), findsOneWidget);
    expect(find.text('Starts at ₹1,999 / day'), findsOneWidget);
    expect(find.text('About ICU at Home'), findsOneWidget);
    expect(find.text('Who Needs ICU at Home?'), findsOneWidget);
    expect(find.text('Select ICU Care Tier'), findsOneWidget);
    expect(find.text('Basic ICU Care'), findsOneWidget);
    expect(find.text('Critical Care'), findsOneWidget);
    expect(find.text('Hospital-Grade ICU Equipment Checklist'), findsOneWidget);
    expect(find.text('How ICU at Home Works'), findsOneWidget);
    expect(find.text('Book ICU Setup'), findsOneWidget);
  });

  testWidgets('HealthCardScreen renders with digital card preview, QR, and actions', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const HealthCardScreen()));
    await tester.pumpAndSettle();

    // Verify Title & Card Details
    expect(find.text('Free Digital Health Card'), findsOneWidget);
    expect(find.text('HEALTH CARD'), findsOneWidget);
    expect(find.text('Patient ID'), findsOneWidget);
    expect(find.text('Scan for\nQuick Access'), findsOneWidget);
    expect(find.text('Download'), findsOneWidget);
    expect(find.text('Share Card'), findsOneWidget);
    expect(find.text('Edit / New'), findsOneWidget);
    expect(find.text('Covered Family Members'), findsOneWidget);
  });

  testWidgets('HomeScreen promotional carousel and categories navigate correctly', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const HomeScreen()));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));

    // Verify HomeAutoBannerSlider is present
    expect(find.byType(HomeAutoBannerSlider), findsOneWidget);

    // Tap on Slide 1 (Ambulance Banner)
    await tester.tap(find.byType(HomeAutoBannerSlider));
    await tester.pumpAndSettle();

    // Should have navigated to AmbulanceServiceScreen
    expect(find.byType(AmbulanceServiceScreen), findsOneWidget);

    // Pop back to HomeScreen
    Navigator.of(tester.element(find.byType(AmbulanceServiceScreen))).pop();
    await tester.pumpAndSettle();
    expect(find.byType(AmbulanceServiceScreen), findsNothing);

    // Swipe to Slide 2 (Physiotherapy Banner)
    await tester.fling(find.byType(PageView), const Offset(-300, 0), 1000);
    await tester.pumpAndSettle();

    // Tap on Slide 2
    await tester.tap(find.byType(HomeAutoBannerSlider));
    await tester.pumpAndSettle();
    expect(find.byType(PhysiotherapyServiceScreen), findsOneWidget);
  });

  testWidgets('DoctorVisitServiceScreen renders with promo banner, options and booking form', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const DoctorVisitServiceScreen()));
    await tester.pumpAndSettle();

    // Verify Title & Key Sections
    expect(find.text('Doctor Visit at Home'), findsWidgets);
    expect(find.text('Experienced\nDoctors'), findsOneWidget);
    expect(find.text('Home\nConsultation'), findsOneWidget);
    expect(find.text('Personalized\nCare'), findsOneWidget);
    expect(find.text('Diagnosis &\nTreatment'), findsOneWidget);
    expect(find.text('About Doctor Visit at Home'), findsOneWidget);
    expect(find.text('Available Consultation Options'), findsOneWidget);
    expect(find.text('General Physician Visit'), findsOneWidget);
    expect(find.text('Specialist / MD Visit'), findsOneWidget);
    expect(find.text('Verified Doctor Standards (Website Policy)'), findsOneWidget);
    expect(find.text('Patient Details & Schedule Appointment'), findsOneWidget);
    expect(find.text('Book Doctor Visit'), findsOneWidget);
  });

  testWidgets('PhysiotherapyServiceScreen renders landing screen and navigates to department selection', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createTestApp(const PhysiotherapyServiceScreen()));
    await tester.pumpAndSettle();

    // Verify Title & Key Elements on Landing Screen
    expect(find.text('Physiotherapy at Home'), findsWidgets);
    expect(find.text('Book Now'), findsOneWidget);

    // Tap 'Book Now' to transition to Step 2: Choose Department
    await tester.tap(find.text('Book Now'));
    await tester.pumpAndSettle();

    expect(find.text('Select Department'), findsOneWidget);
    expect(find.text('Orthopedic'), findsOneWidget);
  });
}
