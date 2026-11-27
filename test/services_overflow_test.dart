import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/theme/app_theme.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/providers/auth_provider.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/screens/services/services_screen.dart';
import 'package:dr_jatka_medicare/screens/home/home_screen.dart';

Widget createTestApp(Widget child) {
  return MultiProvider(
    providers: [
      ChangeNotifierProvider(create: (_) => AppProvider()),
      ChangeNotifierProvider(create: (_) => AuthProvider()),
      ChangeNotifierProvider(create: (_) => CartProvider()),
      ChangeNotifierProvider(create: (_) => BookingProvider()),
      ChangeNotifierProvider(create: (_) => LocationProvider()),
    ],
    child: MaterialApp(
      theme: AppTheme.lightTheme,
      home: child,
    ),
  );
}

void main() {
  final testResolutions = [
    const Size(320, 568),  // Small compact phone
    const Size(360, 640),  // Standard 360dp Android
    const Size(393, 852),  // Mid Android
    const Size(412, 915),  // Pixel / Samsung Galaxy
    const Size(600, 960),  // 7-inch tablet
  ];

  for (final res in testResolutions) {
    testWidgets('ServicesScreen renders without overflow on ${res.width}x${res.height}', (tester) async {
      tester.view.physicalSize = res;
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(createTestApp(const ServicesScreen()));
      await tester.pumpAndSettle();

      // Verify no yellow/black overflow error occurred
      expect(tester.takeException(), isNull);
    });

    testWidgets('HomeScreen renders without overflow on ${res.width}x${res.height}', (tester) async {
      tester.view.physicalSize = res;
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(createTestApp(const HomeScreen()));
      await tester.pump(const Duration(milliseconds: 500));

      expect(tester.takeException(), isNull);
    });
  }
}
