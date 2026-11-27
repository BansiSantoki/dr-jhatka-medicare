import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dr_jatka_medicare/models/health_card_model.dart';

class HealthCardProvider extends ChangeNotifier {
  static const String _storageKey = 'djm_health_card_data';

  HealthCardModel? _card;
  bool _isLoading = false;

  HealthCardModel? get card => _card;
  bool get hasCard => _card != null;
  bool get isLoading => _isLoading;

  Future<void> init() async {
    _isLoading = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      final jsonStr = prefs.getString(_storageKey);
      if (jsonStr != null && jsonStr.isNotEmpty) {
        final Map<String, dynamic> data = jsonDecode(jsonStr);
        _card = HealthCardModel.fromJson(data);
      } else {
        // Initialize with default demo card matching promo IMAGE 3
        _card = HealthCardModel.createDemo();
        await _saveToPrefs();
      }
    } catch (e) {
      debugPrint('Error loading health card: $e');
      _card = HealthCardModel.createDemo();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> registerCard({
    required String name,
    required String phone,
    required int age,
    required String gender,
    required String bloodGroup,
    DateTime? dob,
    String address = 'SG Highway',
    String city = 'Ahmedabad',
    List<HealthCardFamilyMember> initialMembers = const [],
  }) async {
    final randomDigits = 10000 + Random().nextInt(90000);
    final patientId = 'DJM-PT-$randomDigits';

    _card = HealthCardModel(
      patientId: patientId,
      name: name,
      phone: phone,
      age: age,
      gender: gender,
      bloodGroup: bloodGroup,
      dob: dob,
      address: address,
      city: city,
      issueDate: DateTime.now(),
      validUntil: DateTime.now().add(const Duration(days: 365 * 10)),
      isVerified: true,
      familyMembers: initialMembers,
      healthRecords: [
        HealthRecordItem(
          id: 'rec_welcome',
          title: 'Health Card Registration',
          category: 'Digital Card',
          date: DateTime.now(),
          doctorOrLab: 'Dr Jhatka Medicare Portal',
          notes: 'Digital Health Card verified and activated for lifetime home care benefits.',
        ),
      ],
    );

    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> addFamilyMember({
    required String name,
    required String relation,
    required int age,
    required String gender,
    String bloodGroup = 'Unknown',
  }) async {
    if (_card == null) return;

    final newMember = HealthCardFamilyMember(
      id: 'fam_${DateTime.now().millisecondsSinceEpoch}',
      name: name,
      relation: relation,
      age: age,
      gender: gender,
      bloodGroup: bloodGroup,
    );

    final updatedMembers = List<HealthCardFamilyMember>.from(_card!.familyMembers)..add(newMember);
    _card = _card!.copyWith(familyMembers: updatedMembers);

    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> removeFamilyMember(String memberId) async {
    if (_card == null) return;
    final updatedMembers = _card!.familyMembers.where((m) => m.id != memberId).toList();
    _card = _card!.copyWith(familyMembers: updatedMembers);

    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> addHealthRecord({
    required String title,
    required String category,
    required String doctorOrLab,
    String notes = '',
  }) async {
    if (_card == null) return;

    final newRecord = HealthRecordItem(
      id: 'rec_${DateTime.now().millisecondsSinceEpoch}',
      title: title,
      category: category,
      date: DateTime.now(),
      doctorOrLab: doctorOrLab,
      notes: notes,
    );

    final updatedRecords = List<HealthRecordItem>.from(_card!.healthRecords)..insert(0, newRecord);
    _card = _card!.copyWith(healthRecords: updatedRecords);

    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> resetToDemo() async {
    _card = HealthCardModel.createDemo();
    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> _saveToPrefs() async {
    if (_card == null) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_storageKey, jsonEncode(_card!.toJson()));
    } catch (e) {
      debugPrint('Error saving health card: $e');
    }
  }
}
