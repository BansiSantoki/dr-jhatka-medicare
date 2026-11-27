import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/models/user_model.dart';

class LocalStorageRepository {
  static const String _bookingsKey = 'djm_saved_bookings';
  static const String _userKey = 'djm_user_profile';
  static const String _cityKey = 'djm_selected_city';
  static const String _onboardedKey = 'djm_has_onboarded';
  static const String _isLoggedInKey = 'djm_is_logged_in';
  static const String _physioDraftKey = 'djm_physio_booking_draft';

  // Singleton instance
  static final LocalStorageRepository instance = LocalStorageRepository._internal();
  LocalStorageRepository._internal();

  SharedPreferences? _prefs;

  Future<void> init() async {
    _prefs ??= await SharedPreferences.getInstance();
  }

  // Bookings Persistence
  Future<List<BookingModel>> getBookings() async {
    await init();
    final jsonString = _prefs?.getString(_bookingsKey);
    if (jsonString == null || jsonString.isEmpty) {
      // Return a default demo initial booking matching Screen 12 & 13
      final initialBookings = [
        BookingModel(
          id: 'DMM12345',
          serviceName: 'Physiotherapy Session',
          serviceImage: 'assets/images/physiotherapy.png',
          packageTitle: '1 Session Trial',
          quantity: 1,
          amountPaid: 499,
          bookingDate: DateTime.now().subtract(const Duration(minutes: 45)),
          scheduledDate: DateTime.now(),
          scheduledTime: '10:00 AM',
          patientName: 'Aditya Dodiya',
          patientAge: '28',
          patientGender: 'Male',
          patientPhone: '+91 98765 43210',
          address: 'B-402, Shivalik Heights, SG Highway',
          city: 'Ahmedabad',
          paymentMethod: 'UPI (PhonePe)',
          status: 'Partner Assigned',
          partnerName: 'Dr. Rajesh Sharma',
          partnerPhone: '+91 98765 12340',
          partnerRole: 'Senior Physiotherapist',
          partnerEta: '12 Mins away',
        ),
      ];
      await saveBookings(initialBookings);
      return initialBookings;
    }

    try {
      final List<dynamic> list = jsonDecode(jsonString);
      return list.map((item) => BookingModel.fromJson(item as Map<String, dynamic>)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> saveBookings(List<BookingModel> bookings) async {
    await init();
    final jsonList = bookings.map((b) => b.toJson()).toList();
    await _prefs?.setString(_bookingsKey, jsonEncode(jsonList));
  }

  Future<void> addBooking(BookingModel newBooking) async {
    final list = await getBookings();
    list.insert(0, newBooking); // Most recent first
    await saveBookings(list);
  }

  // User Profile Persistence
  Future<UserModel> getUser() async {
    await init();
    final jsonString = _prefs?.getString(_userKey);
    if (jsonString != null && jsonString.isNotEmpty) {
      try {
        return UserModel.fromJson(jsonDecode(jsonString));
      } catch (_) {}
    }
    return UserModel(
      name: 'Patient',
      email: '',
      phone: '+91 9876543210',
      city: 'Lucknow',
      address: 'Lucknow, Uttar Pradesh',
    );
  }

  Future<void> saveUser(UserModel user) async {
    await init();
    await _prefs?.setString(_userKey, jsonEncode(user.toJson()));
  }

  // Selected City Persistence
  Future<String> getSelectedCity() async {
    await init();
    return _prefs?.getString(_cityKey) ?? 'Lucknow';
  }

  Future<void> saveSelectedCity(String city) async {
    await init();
    await _prefs?.setString(_cityKey, city);
  }

  // Onboarding & Login Status
  Future<bool> hasOnboarded() async {
    await init();
    return _prefs?.getBool(_onboardedKey) ?? false;
  }

  Future<void> setOnboarded(bool value) async {
    await init();
    await _prefs?.setBool(_onboardedKey, value);
  }

  Future<bool> isLoggedIn() async {
    await init();
    return _prefs?.getBool(_isLoggedInKey) ?? false;
  }

  Future<void> setLoggedIn(bool value) async {
    await init();
    await _prefs?.setBool(_isLoggedInKey, value);
  }

  // Smart Resume Booking Persistence (Physiotherapy Flow)
  Future<void> savePhysioDraft(Map<String, dynamic> draft) async {
    await init();
    draft['timestamp'] = DateTime.now().millisecondsSinceEpoch;
    await _prefs?.setString(_physioDraftKey, jsonEncode(draft));
  }

  Future<Map<String, dynamic>?> getPhysioDraft() async {
    await init();
    final jsonStr = _prefs?.getString(_physioDraftKey);
    if (jsonStr == null || jsonStr.isEmpty) return null;
    try {
      final map = jsonDecode(jsonStr) as Map<String, dynamic>;
      final timestamp = map['timestamp'] as int? ?? 0;
      if (DateTime.now().millisecondsSinceEpoch - timestamp > 24 * 60 * 60 * 1000) {
        await clearPhysioDraft();
        return null;
      }
      return map;
    } catch (_) {
      return null;
    }
  }

  Future<void> clearPhysioDraft() async {
    await init();
    await _prefs?.remove(_physioDraftKey);
  }
}
