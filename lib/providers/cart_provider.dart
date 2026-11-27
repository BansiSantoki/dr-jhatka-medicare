import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/cart_item_model.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';

class CartProvider extends ChangeNotifier {
  final List<CartItemModel> _items = [];
  String? _appliedCoupon = 'JHATKA50';
  double _couponDiscount = 700.0; // Initial discount matching reference screenshot Total ₹798

  CartProvider() {
    _initDemoCart();
  }

  void _initDemoCart() {
    // Matches Screen 9: My Cart (2)
    final physio = HealthcareRepository.getServiceById('physio_1');
    final doctor = HealthcareRepository.getServiceById('doc_visit_1');

    if (physio != null) {
      _items.add(CartItemModel(
        id: 'cart_physio',
        service: physio,
        quantity: 1,
        selectedPackage: physio.packages.isNotEmpty ? physio.packages.first : null,
      ));
    }
    if (doctor != null) {
      _items.add(CartItemModel(
        id: 'cart_doctor',
        service: doctor,
        quantity: 1,
        selectedPackage: doctor.packages.isNotEmpty ? doctor.packages.first : null,
      ));
    }
  }

  List<CartItemModel> get items => List.unmodifiable(_items);
  int get itemCount => _items.fold(0, (sum, item) => sum + item.quantity);
  int get uniqueItemCount => _items.length;
  String? get appliedCoupon => _appliedCoupon;
  double get couponDiscount => _couponDiscount;

  double get subtotal {
    return _items.fold(0.0, (sum, item) => sum + item.totalPrice);
  }

  double get totalAmount {
    final net = subtotal - _couponDiscount;
    return net > 0 ? net : 0.0;
  }

  void addItem(ServiceModel service, {ServicePackage? package, int quantity = 1}) {
    final existingIndex = _items.indexWhere(
      (item) => item.service.id == service.id && item.selectedPackage?.id == package?.id,
    );

    if (existingIndex >= 0) {
      _items[existingIndex].quantity += quantity;
    } else {
      _items.add(CartItemModel(
        id: 'cart_${service.id}_${DateTime.now().millisecondsSinceEpoch}',
        service: service,
        selectedPackage: package,
        quantity: quantity,
      ));
    }
    _recalculateDiscount();
    notifyListeners();
  }

  void updateQuantity(String cartItemId, int newQuantity) {
    final index = _items.indexWhere((item) => item.id == cartItemId);
    if (index >= 0) {
      if (newQuantity <= 0) {
        _items.removeAt(index);
      } else {
        _items[index].quantity = newQuantity;
      }
      _recalculateDiscount();
      notifyListeners();
    }
  }

  void removeItem(String cartItemId) {
    _items.removeWhere((item) => item.id == cartItemId);
    _recalculateDiscount();
    notifyListeners();
  }

  void clearCart() {
    _items.clear();
    _appliedCoupon = null;
    _couponDiscount = 0.0;
    notifyListeners();
  }

  bool applyCoupon(String code) {
    final upper = code.trim().toUpperCase();
    if (upper == 'JHATKA20') {
      _appliedCoupon = upper;
      _couponDiscount = subtotal * 0.20;
      notifyListeners();
      return true;
    } else if (upper == 'JHATKA50') {
      _appliedCoupon = upper;
      _couponDiscount = 700.0;
      notifyListeners();
      return true;
    } else if (upper == 'WELCOME100') {
      _appliedCoupon = upper;
      _couponDiscount = 100.0;
      notifyListeners();
      return true;
    }
    return false;
  }

  void removeCoupon() {
    _appliedCoupon = null;
    _couponDiscount = 0.0;
    notifyListeners();
  }

  void _recalculateDiscount() {
    if (_appliedCoupon == 'JHATKA20') {
      _couponDiscount = subtotal * 0.20;
    } else if (_appliedCoupon == 'JHATKA50') {
      _couponDiscount = subtotal > 700 ? 700.0 : subtotal;
    } else if (_appliedCoupon == 'WELCOME100') {
      _couponDiscount = subtotal > 100 ? 100.0 : subtotal;
    } else {
      _couponDiscount = 0.0;
    }
  }
}
