import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/screens/splash/splash_screen.dart';
import 'package:dr_jatka_medicare/screens/onboarding/onboarding_screen.dart';

void main() {
  testWidgets('SplashScreen displays redesigned branding, DM logo, ECG, and auto-navigates', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(
      const MaterialApp(
        home: SplashScreen(),
      ),
    );

    // Initial frame
    await tester.pump();

    // Verify DM logo is present
    final logoFinder = find.byWidgetPredicate(
      (widget) => widget is Image && widget.image is AssetImage && (widget.image as AssetImage).assetName == AppAssets.dmLogo,
    );
    expect(logoFinder, findsOneWidget);

    // Verify Brand Typography
    expect(find.text('Dr Jhatka'), findsOneWidget);
    expect(find.text('MEDICARE'), findsOneWidget);
    expect(find.text('Your Health, Our Priority'), findsOneWidget);

    // Advance animation partially
    await tester.pump(const Duration(milliseconds: 800));

    // Verify CustomPaint for background and ECG
    expect(find.byType(CustomPaint), findsWidgets);

    // Advance past navigation timer (2600ms)
    await tester.pump(const Duration(milliseconds: 2000));
    await tester.pump(const Duration(milliseconds: 500));

    // Verify transition to OnboardingScreen
    expect(find.byType(OnboardingScreen), findsOneWidget);
  });

  testWidgets('SplashScreen adapts to small Android screen without overflow', (WidgetTester tester) async {
    // Test on small screen 320x480
    tester.view.physicalSize = const Size(320, 480);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(
      const MaterialApp(
        home: SplashScreen(),
      ),
    );

    await tester.pump();
    await tester.pump(const Duration(milliseconds: 1000));

    expect(find.text('Dr Jhatka'), findsOneWidget);
    expect(find.text('MEDICARE'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('SplashScreen adapts to large Android screen/tablet without overflow', (WidgetTester tester) async {
    // Test on tablet 800x1280
    tester.view.physicalSize = const Size(800, 1280);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(
      const MaterialApp(
        home: SplashScreen(),
      ),
    );

    await tester.pump();
    await tester.pump(const Duration(milliseconds: 1000));

    expect(find.text('Dr Jhatka'), findsOneWidget);
    expect(find.text('MEDICARE'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
