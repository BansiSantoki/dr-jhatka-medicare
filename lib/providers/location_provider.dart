import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/city_model.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/repositories/local_storage_repository.dart';

class LocationProvider extends ChangeNotifier {
  String _selectedCity = 'Lucknow';
  String _searchQuery = '';

  String get selectedCity => _selectedCity;
  String get searchQuery => _searchQuery;

  List<CityModel> get filteredCities {
    if (_searchQuery.trim().isEmpty) {
      return HealthcareRepository.cities;
    }
    final q = _searchQuery.toLowerCase().trim();
    return HealthcareRepository.cities
        .where((c) => c.name.toLowerCase().contains(q) || c.state.toLowerCase().contains(q))
        .toList();
  }

  Future<void> init() async {
    _selectedCity = await LocalStorageRepository.instance.getSelectedCity();
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  Future<void> selectCity(String city) async {
    _selectedCity = city;
    await LocalStorageRepository.instance.saveSelectedCity(city);
    notifyListeners();
  }
}
