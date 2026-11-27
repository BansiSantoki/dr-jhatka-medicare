import 'dart:math';
import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/models/cart_item_model.dart';
import 'package:dr_jatka_medicare/repositories/local_storage_repository.dart';

class BookingProvider extends ChangeNotifier {
  List<BookingModel> _bookings = [];
  BookingModel? _latestBooking;
  bool _isLoading = false;

  List<BookingModel> get bookings => List.unmodifiable(_bookings);
  BookingModel? get latestBooking => _latestBooking ?? (_bookings.isNotEmpty ? _bookings.first : null);
  bool get isLoading => _isLoading;

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();
    _bookings = await LocalStorageRepository.instance.getBookings();
    if (_bookings.isNotEmpty) {
      _latestBooking = _bookings.first;
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<BookingModel> createBooking({
    required List<CartItemModel> items,
    required double totalAmount,
    required DateTime scheduledDate,
    required String scheduledTime,
    required String patientName,
    required String patientAge,
    required String patientGender,
    required String patientPhone,
    required String address,
    required String city,
    required String paymentMethod,
  }) async {
    _isLoading = true;
    notifyListeners();

    final bookingId = 'DMM${Random().nextInt(90000) + 10000}';
    final primaryItem = items.isNotEmpty ? items.first : null;

    final booking = BookingModel(
      id: bookingId,
      serviceName: primaryItem?.service.name ?? 'Healthcare Service',
      serviceImage: primaryItem?.service.image ?? 'assets/images/physiotherapy.png',
      packageTitle: primaryItem?.selectedPackage?.title,
      quantity: items.fold(0, (sum, i) => sum + i.quantity),
      amountPaid: totalAmount,
      bookingDate: DateTime.now(),
      scheduledDate: scheduledDate,
      scheduledTime: scheduledTime,
      patientName: patientName.isEmpty ? 'Aditya Dodiya' : patientName,
      patientAge: patientAge.isEmpty ? '28' : patientAge,
      patientGender: patientGender.isEmpty ? 'Male' : patientGender,
      patientPhone: patientPhone.isEmpty ? '+91 98765 43210' : patientPhone,
      address: address.isEmpty ? 'B-402, Shivalik Heights, SG Highway' : address,
      city: city.isEmpty ? 'Ahmedabad' : city,
      paymentMethod: paymentMethod,
      status: 'Booking Confirmed',
      partnerName: 'Dr. Rajesh Sharma',
      partnerPhone: '+91 98765 12340',
      partnerRole: 'Healthcare Specialist',
      partnerEta: '12 Mins away',
    );

    _bookings.insert(0, booking);
    _latestBooking = booking;

    await LocalStorageRepository.instance.addBooking(booking);

    _isLoading = false;
    notifyListeners();
    return booking;
  }

  Future<void> addBooking(BookingModel booking) async {
    _bookings.insert(0, booking);
    _latestBooking = booking;
    await LocalStorageRepository.instance.addBooking(booking);
    notifyListeners();
  }

  void selectBooking(BookingModel booking) {
    _latestBooking = booking;
    notifyListeners();
  }

  void updateBookingStatus(String bookingId, String newStatus) {
    final index = _bookings.indexWhere((b) => b.id == bookingId);
    if (index >= 0) {
      final old = _bookings[index];
      final updated = BookingModel(
        id: old.id,
        serviceName: old.serviceName,
        serviceImage: old.serviceImage,
        packageTitle: old.packageTitle,
        quantity: old.quantity,
        amountPaid: old.amountPaid,
        bookingDate: old.bookingDate,
        scheduledDate: old.scheduledDate,
        scheduledTime: old.scheduledTime,
        patientName: old.patientName,
        patientAge: old.patientAge,
        patientGender: old.patientGender,
        patientPhone: old.patientPhone,
        address: old.address,
        city: old.city,
        paymentMethod: old.paymentMethod,
        status: newStatus,
        partnerName: old.partnerName,
        partnerPhone: old.partnerPhone,
        partnerRole: old.partnerRole,
        partnerEta: old.partnerEta,
      );
      _bookings[index] = updated;
      if (_latestBooking?.id == bookingId) {
        _latestBooking = updated;
      }
      LocalStorageRepository.instance.saveBookings(_bookings);
      notifyListeners();
    }
  }
}
