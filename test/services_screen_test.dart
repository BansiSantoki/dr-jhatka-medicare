import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/screens/services/services_screen.dart';
import 'package:dr_jatka_medicare/widgets/service_card.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';

void main() {
  Widget createWidgetUnderTest() {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => CartProvider()),
        ChangeNotifierProvider(create: (_) => BookingProvider()..init()),
      ],
      child: const MaterialApp(
        home: ServicesScreen(),
      ),
    );
  }

  testWidgets('ServicesScreen renders header, search, chips, and 2-column grid cards', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createWidgetUnderTest());
    await tester.pumpAndSettle();

    // Verify Title
    expect(find.text('Services'), findsOneWidget);

    // Verify Search hint
    expect(find.text('Search services...'), findsOneWidget);

    // Verify Filter Chips & Service Cards
    expect(find.text('All'), findsOneWidget);
    expect(find.text('Ambulance'), findsOneWidget);
    expect(find.text('Health Card', skipOffstage: false), findsOneWidget);
    expect(find.text('ICU at Home'), findsWidgets);

    // Verify Service Cards rendered
    expect(find.byType(ServiceCard), findsWidgets);
    expect(find.text('Doctor Visit at Home'), findsOneWidget);
    expect(find.text('Physiotherapy at Home'), findsOneWidget);
    expect(find.text('Ambulance Service'), findsOneWidget);
    expect(find.text('Free Health Card'), findsOneWidget);
    expect(find.text('Nursing Services'), findsOneWidget);

    // Verify zero exceptions
    expect(tester.takeException(), isNull);
  });

  testWidgets('ServicesScreen search filters services correctly', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createWidgetUnderTest());
    await tester.pumpAndSettle();

    // Enter search text "ICU"
    await tester.enterText(find.byType(TextField), 'ICU');
    await tester.pumpAndSettle();

    expect(find.text('ICU at Home'), findsWidgets);
    expect(find.text('Doctor Visit at Home'), findsNothing);
  });

  testWidgets('ServicesScreen responsive on small screen (320x480) with zero overflow', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(320, 480);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createWidgetUnderTest());
    await tester.pumpAndSettle();

    expect(find.text('Services'), findsOneWidget);
    expect(find.byType(ServiceCard), findsWidgets);
    expect(tester.takeException(), isNull);
  });

  testWidgets('ServicesScreen responsive on large tablet (800x1280) with zero overflow', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(800, 1280);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(createWidgetUnderTest());
    await tester.pumpAndSettle();

    expect(find.text('Services'), findsOneWidget);
    expect(find.byType(ServiceCard), findsWidgets);
    expect(tester.takeException(), isNull);
  });
}
