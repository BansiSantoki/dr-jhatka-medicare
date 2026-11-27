import 'package:flutter/material.dart';

class AppProvider extends ChangeNotifier {
  int _currentTabIndex = 0;
  String _homeSearchQuery = '';

  int get currentTabIndex => _currentTabIndex;
  String get homeSearchQuery => _homeSearchQuery;

  void setTabIndex(int index) {
    if (_currentTabIndex != index) {
      _currentTabIndex = index;
      notifyListeners();
    }
  }

  void setHomeSearchQuery(String query) {
    _homeSearchQuery = query;
    notifyListeners();
  }
}
