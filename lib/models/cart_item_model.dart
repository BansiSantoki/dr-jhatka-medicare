import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';

class CartItemModel {
  final String id;
  final ServiceModel service;
  final ServicePackage? selectedPackage;
  int quantity;
  DateTime? appointmentDate;
  String? appointmentTime;
  String? patientName;

  CartItemModel({
    required this.id,
    required this.service,
    this.selectedPackage,
    this.quantity = 1,
    this.appointmentDate,
    this.appointmentTime,
    this.patientName,
  });

  double get unitPrice => selectedPackage != null ? selectedPackage!.price : service.basePrice;
  double get totalPrice => unitPrice * quantity;

  Map<String, dynamic> toJson() => {
    'id': id,
    'serviceId': service.id,
    'serviceName': service.name,
    'serviceImage': service.image,
    'packageTitle': selectedPackage?.title,
    'quantity': quantity,
    'unitPrice': unitPrice,
    'totalPrice': totalPrice,
    'appointmentDate': appointmentDate?.toIso8601String(),
    'appointmentTime': appointmentTime,
    'patientName': patientName,
  };
}
