import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/repositories/local_storage_repository.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_service_screen.dart';

Widget createTestWidget({String? initialCondition}) {
  return MultiProvider(
    providers: [
      ChangeNotifierProvider<BookingProvider>(create: (_) => BookingProvider()),
      ChangeNotifierProvider<CartProvider>(create: (_) => CartProvider()),
    ],
    child: MaterialApp(
      home: PhysiotherapyServiceScreen(initialCondition: initialCondition),
    ),
  );
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('Physiotherapy Booking Flow Tests', () {
    testWidgets('Screen 1 Landing renders correctly with Hero and CTA', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pump();

      expect(find.text('Physiotherapy at Home'), findsWidgets);
      expect(find.text('Book Now'), findsOneWidget);
      expect(find.text('Why Choose Our Home Physiotherapy?'), findsOneWidget);
      expect(find.text('Other Services'), findsOneWidget);
      expect(find.text('Doctor at Home'), findsOneWidget);
      expect(find.text('Nursing at Home'), findsOneWidget);
    });

    testWidgets('Full 9-Step Journey Navigation from Landing to Confirmation', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pump();

      // STEP 1 -> STEP 2: Tap Book Now
      await tester.tap(find.text('Book Now'));
      await tester.pumpAndSettle();

      // Screen 2: Choose Department
      expect(find.text('Select Department'), findsOneWidget);
      expect(find.text('Orthopedic'), findsOneWidget);
      expect(find.text('Neurological'), findsOneWidget);
      expect(find.text('Sports Injury'), findsOneWidget);
      expect(find.text('Women\'s Health'), findsOneWidget);
      expect(find.text('Geriatric'), findsOneWidget);
      expect(find.text('Post-Surgical'), findsOneWidget);
      expect(find.text('Not Sure? Help Me Choose'), findsOneWidget);

      // STEP 2 -> STEP 3: Tap Orthopedic
      await tester.tap(find.text('Orthopedic'));
      await tester.pumpAndSettle();

      // Screen 3: Select Problem with Auto Slider
      expect(find.text('Knee Pain'), findsOneWidget);
      expect(find.text('Shoulder Pain'), findsOneWidget);
      expect(find.text('Back Pain'), findsOneWidget);
      expect(find.text('Related Problems (Auto Slider)'), findsOneWidget);

      // STEP 3 -> STEP 4: Tap Knee Pain
      await tester.tap(find.text('Knee Pain'));
      await tester.pumpAndSettle();

      // Screen 4: Service Details
      expect(find.text('Knee Pain Physiotherapy'), findsOneWidget);
      expect(find.text('What\'s Included?'), findsOneWidget);
      expect(find.text('Select Package'), findsOneWidget);

      // STEP 4 -> STEP 5: Tap Select Package
      await tester.tap(find.text('Select Package'));
      await tester.pumpAndSettle();

      // Screen 5: Choose Package or Custom
      expect(find.text('Choose Package'), findsWidgets);
      expect(find.text('1 Session'), findsOneWidget);
      expect(find.text('7 Days (7 Sessions)'), findsOneWidget);
      expect(find.text('15 Days (15 Sessions)'), findsOneWidget);
      expect(find.text('30 Days (30 Sessions)'), findsOneWidget);
      expect(find.text('Custom Package'), findsOneWidget);

      // STEP 5 -> STEP 6: Tap Book Now (moves to Cart)
      await tester.tap(find.text('Book Now'));
      await tester.pumpAndSettle();

      // Screen 6: Your Cart
      expect(find.textContaining('Your Cart'), findsWidgets);
      expect(find.text('+ Add Another Service'), findsOneWidget);
      expect(find.text('Proceed to Payment'), findsOneWidget);

      // STEP 6 -> STEP 7: Tap Proceed to Payment
      await tester.tap(find.text('Proceed to Payment'));
      await tester.pumpAndSettle();

      // Screen 7: Payment Options
      expect(find.text('Payment Options'), findsWidgets);
      expect(find.text('Full Payment'), findsOneWidget);
      expect(find.text('Partial Payment'), findsOneWidget);
      expect(find.text('Offline Payment'), findsOneWidget);
      expect(find.text('Online Payment'), findsOneWidget);
      expect(find.text('Pay Now (Advance):'), findsOneWidget);
      expect(find.text('Remaining Amount:'), findsOneWidget);

      // STEP 7 -> STEP 8: Tap Continue
      await tester.tap(find.text('Continue'));
      await tester.pumpAndSettle();

      // Screen 8: Terms & Conditions
      expect(find.text('Terms & Conditions'), findsWidgets);
      expect(find.text('Service Policy'), findsOneWidget);
      expect(find.text('Cancellation & Refund'), findsOneWidget);
      expect(find.text('Privacy Policy'), findsOneWidget);
      expect(find.text('Confirm Booking'), findsOneWidget);

      // Checkbox is initially unchecked -> button disabled
      // Tap checkbox to agree
      await tester.tap(find.byType(Checkbox));
      await tester.pumpAndSettle();

      // STEP 8 -> STEP 9: Tap Confirm Booking
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle();

      // Screen 9: Booking Confirmed
      expect(find.text('Booking Confirmed!'), findsWidgets);
      expect(find.textContaining('DJM-'), findsWidgets);
      expect(find.text('Track Appointment'), findsOneWidget);
      expect(find.text('View Full Details / Return Home'), findsOneWidget);
    });

    testWidgets('Back Navigation unwinds each step properly', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pump();

      // Go to Step 2
      await tester.tap(find.text('Book Now'));
      await tester.pumpAndSettle();
      expect(find.text('Select Department'), findsOneWidget);

      // Go to Step 3
      await tester.tap(find.text('Orthopedic'));
      await tester.pumpAndSettle();
      expect(find.text('Knee Pain'), findsOneWidget);

      // Back to Step 2
      await tester.tap(find.byIcon(Icons.arrow_back_ios_new_rounded));
      await tester.pumpAndSettle();
      expect(find.text('Select Department'), findsOneWidget);

      // Back to Step 1 (Landing)
      await tester.tap(find.byIcon(Icons.arrow_back_ios_new_rounded));
      await tester.pumpAndSettle();
      expect(find.text('Physiotherapy at Home'), findsWidgets);
    });

    testWidgets('initialCondition shortcut opens Service Details directly', (tester) async {
      await tester.pumpWidget(createTestWidget(initialCondition: 'Knee Pain / Osteoarthritis'));
      await tester.pumpAndSettle();

      // Should be directly on Service Details (Step 4)
      expect(find.text('Knee Pain Physiotherapy'), findsOneWidget);
      expect(find.text('Select Package'), findsOneWidget);
    });

    testWidgets('Smart Resume Banner appears when draft exists and restores step', (tester) async {
      // Pre-save draft
      final draft = {
        'stepIndex': 3,
        'departmentId': 'orthopedic',
        'problemId': 'knee_pain',
        'packageId': 'pkg_15_days',
        'isCustomPackage': false,
        'customSessions': 15,
        'patientName': 'Sunita Verma',
      };
      await LocalStorageRepository.instance.savePhysioDraft(draft);

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      // Banner should be visible
      expect(find.text('Resume Booking (Smart Save)'), findsOneWidget);

      // Tap Resume Booking
      await tester.tap(find.text('Resume Booking'));
      await tester.pumpAndSettle();

      // Should restore Step 4: Service Details
      expect(find.text('Knee Pain Physiotherapy'), findsOneWidget);
    });
  });
}
