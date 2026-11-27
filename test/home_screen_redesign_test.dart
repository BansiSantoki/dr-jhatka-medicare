import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/providers/auth_provider.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/screens/home/home_screen.dart';

void main() {
  Widget createHomeScreenUnderTest() {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AppProvider()),
        ChangeNotifierProvider(create: (_) => AuthProvider()..init()),
        ChangeNotifierProvider(create: (_) => LocationProvider()..init()),
        ChangeNotifierProvider(create: (_) => CartProvider()),
        ChangeNotifierProvider(create: (_) => BookingProvider()..init()),
      ],
      child: const MaterialApp(
        home: HomeScreen(),
      ),
    );
  }

  testWidgets('HomeScreen renders HomeAutoBannerSlider with 2 rotating slides and all sections in order', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createHomeScreenUnderTest());
    await tester.pumpAndSettle();

    // 1. Header (DM Logo, Hamburger, Brand Name, Tagline, Location, Emergency & Search)
    expect(find.text('Dr Jhatka'), findsOneWidget);
    expect(find.text('Speed, Care & Trust — All in One.'), findsOneWidget);
    expect(find.text('24x7 Emergency'), findsOneWidget);
    expect(find.text('Search services, doctors, lab tests...'), findsOneWidget);

    // 2. HomeAutoBannerSlider (Slide 1: Ambulance Service by default)
    expect(find.byType(HomeAutoBannerSlider), findsOneWidget);
    expect(find.byWidgetPredicate(
      (w) => w is Image && w.image is AssetImage && (w.image as AssetImage).assetName == AppAssets.homeBannerAmbulance,
    ), findsOneWidget);

    // Swipe slider left to reveal Slide 2 (Physiotherapy at Home)
    await tester.fling(find.byType(PageView), const Offset(-300, 0), 1000);
    await tester.pumpAndSettle();

    expect(find.byWidgetPredicate(
      (w) => w is Image && w.image is AssetImage && (w.image as AssetImage).assetName == AppAssets.homeBannerPhysio,
    ), findsOneWidget);

    // 3. Popular Health Problems (Horizontal scroll)
    expect(find.text('Popular Health Problems'), findsOneWidget);
    expect(find.text('Knee Pain'), findsOneWidget);
    expect(find.text('Back Pain'), findsOneWidget);

    // Scroll down to view the middle sections
    await tester.drag(find.byType(SingleChildScrollView), const Offset(0, -500));
    await tester.pumpAndSettle();

    // 4. Patient Reviews ("What Our Patients Say")
    expect(find.text('What Our Patients Say'), findsOneWidget);
    expect(find.text('Rajesh K.'), findsOneWidget);

    // 5. Health Tips & Articles
    expect(find.text('Health Tips & Articles'), findsOneWidget);
    expect(find.text('Knee Pain: Causes, Care & Physiotherapy'), findsOneWidget);

    // 6. Book Your Service Banner ("Book Your Service Now")
    expect(find.text('Book Your\nService Now'), findsOneWidget);

    // Scroll down further
    await tester.drag(find.byType(SingleChildScrollView), const Offset(0, -600));
    await tester.pumpAndSettle();

    // 7. Service Locations in Lucknow
    expect(find.text('Our Service Locations in Lucknow'), findsOneWidget);
    expect(find.text('Gomti Nagar'), findsOneWidget);
    expect(find.text('Alambagh'), findsOneWidget);

    // 8. Our Partners & Network
    expect(find.text('Our Partners & Network'), findsOneWidget);
    expect(find.text('Hospitals\nPartners'), findsOneWidget);
    expect(find.text('Doctor\nNetwork'), findsOneWidget);

    // Scroll down to footer sections
    await tester.drag(find.byType(SingleChildScrollView), const Offset(0, -700));
    await tester.pumpAndSettle();

    // 9. Explore More
    expect(find.text('Explore More'), findsOneWidget);
    expect(find.text('Family\nProfile'), findsOneWidget);
    expect(find.text('Health\nRecords'), findsOneWidget);

    // 10. Complete Healthcare Support Banner
    expect(find.byWidgetPredicate(
      (w) => w is Image && w.image is AssetImage && (w.image as AssetImage).assetName == AppAssets.homeBannerCare,
    ), findsOneWidget);

    // 11. Emergency Assistance ("Need Immediate Assistance?")
    expect(find.text('Need Immediate Assistance?'), findsOneWidget);
    expect(find.text('+91 80050 12345'), findsOneWidget);

    // Verify footer section is removed from Home Page
    expect(find.text('Headquarters: Gomti Nagar & Alambagh, Lucknow, Uttar Pradesh\nEmergency Ambulance Helpline: +91 80050 12345\nSpeed, Care & Trust — All in One.'), findsNothing);
    expect(find.byWidgetPredicate(
      (w) => w is Image && w.image is AssetImage && (w.image as AssetImage).assetName == AppAssets.homeLucknowSkyline,
    ), findsNothing);

    // Verify zero exceptions occurred
    expect(tester.takeException(), isNull);
  });

  testWidgets('HomeScreen search filter works and resets cleanly', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createHomeScreenUnderTest());
    await tester.pumpAndSettle();

    // Enter search text "Physiotherapy"
    await tester.enterText(find.byType(TextField), 'Physiotherapy');
    await tester.pumpAndSettle();

    expect(find.text('Search Results (1)'), findsOneWidget);
    expect(find.text('Physiotherapy at Home'), findsOneWidget);

    // Clear search
    await tester.tap(find.byIcon(Icons.clear_rounded));
    await tester.pumpAndSettle();

    expect(find.text('Popular Health Problems'), findsOneWidget);
  });

  testWidgets('HomeScreen responsive on small Android screen (320x480) with zero overflow', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(320, 480);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createHomeScreenUnderTest());
    await tester.pumpAndSettle();

    expect(find.text('Dr Jhatka'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
