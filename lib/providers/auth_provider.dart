import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/user_model.dart';
import 'package:dr_jatka_medicare/repositories/local_storage_repository.dart';

class AuthProvider extends ChangeNotifier {
  UserModel _user = UserModel();
  bool _isLoggedIn = true; // demo default ready
  bool _isLoading = false;

  UserModel get user => _user;
  bool get isLoggedIn => _isLoggedIn;
  bool get isLoading => _isLoading;

  Future<void> init() async {
    _user = await LocalStorageRepository.instance.getUser();
    _isLoggedIn = await LocalStorageRepository.instance.isLoggedIn();
    notifyListeners();
  }

  Future<bool> sendOtp(String mobileNumber) async {
    _isLoading = true;
    notifyListeners();
    // Simulate network delay
    await Future.delayed(const Duration(milliseconds: 600));
    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<bool> verifyOtp(String identifier, String otp) async {
    _isLoading = true;
    notifyListeners();
    await Future.delayed(const Duration(milliseconds: 600));

    _isLoggedIn = true;
    final isEmail = identifier.contains('@');
    final clean = identifier.trim();
    final formattedPhone = isEmail
        ? ''
        : (clean.startsWith('+91') ? clean : '+91 $clean');

    _user = UserModel(
      name: isEmail
          ? (clean.split('@').first.isNotEmpty
              ? clean.split('@').first[0].toUpperCase() + clean.split('@').first.substring(1)
              : 'Patient')
          : 'Patient ${clean.length >= 4 ? clean.substring(clean.length - 4) : ""}',
      email: isEmail ? clean : '',
      phone: formattedPhone,
      city: 'Lucknow',
      address: 'Lucknow, Uttar Pradesh',
    );

    await LocalStorageRepository.instance.setLoggedIn(true);
    await LocalStorageRepository.instance.saveUser(_user);

    _isLoading = false;
    notifyListeners();
    return true;
  }

  Future<void> logout() async {
    _isLoggedIn = false;
    await LocalStorageRepository.instance.setLoggedIn(false);
    notifyListeners();
  }

  Future<void> updateUser(UserModel updatedUser) async {
    _user = updatedUser;
    await LocalStorageRepository.instance.saveUser(_user);
    notifyListeners();
  }
}
