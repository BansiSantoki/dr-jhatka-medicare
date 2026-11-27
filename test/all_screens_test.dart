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
import 'package:dr_jatka_medicare/screens/booking/booking_screen.dart';
import 'package:dr_jatka_medicare/screens/cart/cart_screen.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';
import 'package:dr_jatka_medicare/screens/payment/payment_screen.dart';
import 'package:dr_jatka_medicare/screens/profile/profile_screen.dart';
import 'package:dr_jatka_medicare/screens/service_details/service_details_screen.dart';
import 'package:dr_jatka_medicare/screens/tracking/tracking_screen.dart';

Widget createTestApp(Widget child) {
  return MultiProvider(
    providers: [
      ChangeNotifierProvider(create: (_) => AppProvider()),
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
  final sampleService = HealthcareRepository.services.first;
  final sampleBooking = BookingModel(
    id: 'BK-TEST1234',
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

  testWidgets('ServiceDetailsScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(ServiceDetailsScreen(service: sampleService)));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('BookingScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(BookingScreen(service: sampleService)));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('CartScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(const CartScreen(showBackButton: true)));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('PaymentScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(PaymentScreen(
      items: const [],
      totalAmount: 499,
      appointmentDate: DateTime.now(),
      appointmentTime: '10:00 AM',
      patientName: 'Test Patient',
      patientAge: '30',
      patientGender: 'Male',
      patientPhone: '+91 9999999999',
      address: '123 Test Street',
      city: 'Ahmedabad',
    )));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('ConfirmationScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(ConfirmationScreen(booking: sampleBooking)));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('TrackingScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(TrackingScreen(booking: sampleBooking)));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('ProfileScreen renders without overflow', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(createTestApp(const ProfileScreen()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
