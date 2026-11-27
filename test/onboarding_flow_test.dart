import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dr_jatka_medicare/main.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/screens/splash/splash_screen.dart';
import 'package:dr_jatka_medicare/screens/onboarding/onboarding_screen.dart';
import 'package:dr_jatka_medicare/screens/auth/login_screen.dart';
import 'package:dr_jatka_medicare/screens/location/select_location_screen.dart';
import 'package:dr_jatka_medicare/screens/main_navigation_screen.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('Complete flow: Splash -> Onboarding 1 -> 2 -> 3 -> Login -> Select City (Lucknow only) -> Home', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    // 1. Launch App (Splash Screen)
    await tester.pumpWidget(const DrJhatkaMedicareApp());
    expect(find.byType(SplashScreen), findsOneWidget);

    // Verify Splash has DM Logo
    final splashLogoFinder = find.byWidgetPredicate(
      (widget) => widget is Image && widget.image is AssetImage && (widget.image as AssetImage).assetName == AppAssets.dmLogo,
    );
    expect(splashLogoFinder, findsOneWidget);

    // 2. Advance past splash timer (2.6s) into Onboarding
    await tester.pump(const Duration(milliseconds: 2700));
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.byType(OnboardingScreen), findsOneWidget);

    // 3. Screen 1
    expect(find.text('Better Health\nA Healthier You'), findsOneWidget);
    expect(find.text('Get the best healthcare at your fingertips with Dr Jhatka Medicare.'), findsOneWidget);
    final docImageFinder = find.byWidgetPredicate(
      (widget) => widget is Image && widget.image is AssetImage && (widget.image as AssetImage).assetName == AppAssets.onboardingDoctor,
    );
    expect(docImageFinder, findsOneWidget);

    // Tap Next to Screen 2
    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();

    // 4. Screen 2
    expect(find.text('24/7 Rapid Care\nAt Your Doorstep'), findsOneWidget);
    expect(find.text('Fastest emergency ambulance, home nursing and ICU setup within minutes.'), findsOneWidget);
    final physioImageFinder = find.byWidgetPredicate(
      (widget) => widget is Image && widget.image is AssetImage && (widget.image as AssetImage).assetName == AppAssets.onboardingPhysiotherapy,
    );
    expect(physioImageFinder, findsOneWidget);

    // Tap Next to Screen 3
    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();

    // 5. Screen 3
    expect(find.text('Verified Doctors\n& Lab Diagnostics'), findsOneWidget);
    expect(find.text('Consult experienced specialists and get NABL certified blood tests at home.'), findsOneWidget);
    final familyImageFinder = find.byWidgetPredicate(
      (widget) => widget is Image && widget.image is AssetImage && (widget.image as AssetImage).assetName == AppAssets.onboardingFamily,
    );
    expect(familyImageFinder, findsOneWidget);

    // 6. Tap 'Get Started' -> Navigates to LoginScreen
    expect(find.text('Get Started'), findsOneWidget);
    await tester.tap(find.text('Get Started'));
    await tester.pumpAndSettle();
    expect(find.byType(LoginScreen), findsOneWidget);

    // 7. Complete Login OTP Verification -> Navigates to SelectLocationScreen
    await tester.tap(find.text('Get OTP'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 800));
    await tester.pump(const Duration(milliseconds: 400));

    // Tap 'Verify & Proceed'
    await tester.tap(find.text('Verify & Proceed'));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    await tester.pump(const Duration(seconds: 1));
    expect(find.byType(SelectLocationScreen), findsOneWidget);

    // 8. Verify City Selection: ONLY Lucknow is present
    expect(HealthcareRepository.cities.length, 1);
    expect(HealthcareRepository.cities.first.name, 'Lucknow');
    expect(find.text('Lucknow'), findsOneWidget);
    expect(find.text('Ahmedabad'), findsNothing);
    expect(find.text('Mumbai'), findsNothing);
    expect(find.text('Delhi NCR'), findsNothing);

    // 9. Tap on Lucknow -> Navigates to MainNavigationScreen (Home)
    await tester.tap(find.text('Lucknow'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.byType(MainNavigationScreen), findsOneWidget);
  });
}
