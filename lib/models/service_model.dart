import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';

class ServiceModel {
  final String id;
  final String name;
  final String category;
  final String shortDescription;
  final String fullDescription;
  final double rating;
  final int reviewCount;
  final double basePrice;
  final double originalPrice;
  final String unit; // e.g. "Session", "Visit", "Day", "Trip"
  final String image;
  final IconData iconData;
  final bool isPopular;
  final bool isRecommended;
  final List<String> benefits;
  final List<ServicePackage> packages;
  final List<String> relatedServiceIds;
  final List<String> diseaseTags;
  final String? duration;

  const ServiceModel({
    required this.id,
    required this.name,
    required this.category,
    required this.shortDescription,
    required this.fullDescription,
    required this.rating,
    required this.reviewCount,
    required this.basePrice,
    required this.originalPrice,
    required this.unit,
    required this.image,
    required this.iconData,
    this.isPopular = false,
    this.isRecommended = false,
    this.benefits = const [],
    this.packages = const [],
    this.relatedServiceIds = const [],
    this.diseaseTags = const [],
    this.duration,
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'category': category,
    'shortDescription': shortDescription,
    'fullDescription': fullDescription,
    'rating': rating,
    'reviewCount': reviewCount,
    'basePrice': basePrice,
    'originalPrice': originalPrice,
    'unit': unit,
    'image': image,
    'isPopular': isPopular,
    'isRecommended': isRecommended,
    'benefits': benefits,
    'packages': packages.map((p) => p.toJson()).toList(),
    'relatedServiceIds': relatedServiceIds,
    'diseaseTags': diseaseTags,
  };
}
