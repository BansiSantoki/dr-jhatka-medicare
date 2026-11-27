import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/widgets/related_services_slider.dart';
import 'package:dr_jatka_medicare/screens/booking/booking_screen.dart';
import 'package:dr_jatka_medicare/screens/ambulance/ambulance_service_screen.dart';
import 'package:dr_jatka_medicare/screens/icu/icu_at_home_screen.dart';
import 'package:dr_jatka_medicare/screens/health_card/health_card_screen.dart';
import 'package:dr_jatka_medicare/screens/doctor_visit/doctor_visit_service_screen.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_service_screen.dart';

class ServiceDetailsScreen extends StatefulWidget {
  final ServiceModel service;

  const ServiceDetailsScreen({super.key, required this.service});

  @override
  State<ServiceDetailsScreen> createState() => _ServiceDetailsScreenState();
}

class _ServiceDetailsScreenState extends State<ServiceDetailsScreen> {
  ServicePackage? _selectedPackage;
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    if (widget.service.packages.isNotEmpty) {
      _selectedPackage = widget.service.packages.first;
    }
  }

  void _onBookNow() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => BookingScreen(
          service: widget.service,
          selectedPackage: _selectedPackage,
        ),
      ),
    );
  }

  void _onAddToCart() {
    context.read<CartProvider>().addItem(
      widget.service,
      package: _selectedPackage,
      quantity: 1,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('${widget.service.name} added to cart!'),
        backgroundColor: AppColors.primaryDark,
        action: SnackBarAction(
          label: 'View Cart',
          textColor: Colors.white,
          onPressed: () {
            Navigator.of(context).pop();
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final relatedServices = HealthcareRepository.getRelatedServices(widget.service);
    final activePrice = _selectedPackage != null ? _selectedPackage!.price : widget.service.basePrice;
    final originalPrice = _selectedPackage != null ? _selectedPackage!.originalPrice : widget.service.originalPrice;

    return Scaffold(
      backgroundColor: Colors.white,
      body: Stack(
        children: [
          // Scrollable Body
          SingleChildScrollView(
            padding: const EdgeInsets.only(bottom: 110),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top Hero Image (Screen 7)
                Stack(
                  children: [
                    Image.asset(
                      widget.service.image,
                      height: 250,
                      width: double.infinity,
                      fit: BoxFit.cover,
                      errorBuilder: (context, error, stackTrace) => Container(
                        height: 250,
                        color: AppColors.mintBackground,
                        child: Center(
                          child: Icon(widget.service.iconData, size: 70, color: AppColors.primaryDark),
                        ),
                      ),
                    ),
                    // Back & Favorite Buttons Overlay
                    SafeArea(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            CircleAvatar(
                              backgroundColor: Colors.white.withValues(alpha: 0.9),
                              child: IconButton(
                                icon: const Icon(Icons.arrow_back_rounded, color: AppColors.textDark),
                                onPressed: () => Navigator.of(context).pop(),
                              ),
                            ),
                            CircleAvatar(
                              backgroundColor: Colors.white.withValues(alpha: 0.9),
                              child: IconButton(
                                icon: Icon(
                                  _isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                                  color: _isFavorite ? AppColors.error : AppColors.textDark,
                                ),
                                onPressed: () {
                                  setState(() => _isFavorite = !_isFavorite);
                                },
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),

                // Content Section
                Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Title (Screen 7)
                      Text(
                        widget.service.name,
                        style: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w800,
                          color: AppColors.textDark,
                          letterSpacing: -0.3,
                        ),
                      ),
                      const SizedBox(height: 6),

                      // Rating & Reviews (Screen 7)
                      Row(
                        children: [
                          const Icon(Icons.star_rounded, size: 18, color: AppColors.starGold),
                          const SizedBox(width: 4),
                          Text(
                            '${widget.service.rating} (${(widget.service.reviewCount / 1000).toStringAsFixed(1)}k reviews)',
                            style: const TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textMedium,
                            ),
                          ),
                          const SizedBox(width: 8),
                          const Spacer(),
                          Flexible(
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: AppColors.mintIconBg,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: const Text(
                                'Verified Healthcare',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      // Price (Screen 7)
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.baseline,
                        textBaseline: TextBaseline.alphabetic,
                        children: [
                          Text(
                            '₹${activePrice.toInt()}',
                            style: const TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.w800,
                              color: AppColors.primaryDark,
                            ),
                          ),
                          Text(
                            ' / ${widget.service.unit}',
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textMedium,
                            ),
                          ),
                          const SizedBox(width: 10),
                          if (originalPrice > activePrice)
                            Text(
                              '₹${originalPrice.toInt()}',
                              style: const TextStyle(
                                fontSize: 15,
                                decoration: TextDecoration.lineThrough,
                                color: AppColors.textLight,
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // Disease / Condition Tags
                      if (widget.service.diseaseTags.isNotEmpty) ...[
                        const Text(
                          'Treats & Supports',
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: widget.service.diseaseTags.map((tag) {
                            return Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: AppColors.mintBackground,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: AppColors.mintBorder),
                              ),
                              child: Text(
                                tag,
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                        const SizedBox(height: 20),
                      ],

                      // Packages Selection (if available)
                      if (widget.service.packages.isNotEmpty) ...[
                        const Text(
                          'Available Plans & Packages',
                          style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 10),
                        Column(
                          children: widget.service.packages.map((pkg) {
                            final isSelected = _selectedPackage?.id == pkg.id;
                            return GestureDetector(
                              onTap: () {
                                setState(() => _selectedPackage = pkg);
                              },
                              child: Container(
                                margin: const EdgeInsets.only(bottom: 10),
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: isSelected ? AppColors.mintSurface : Colors.white,
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(
                                    color: isSelected ? AppColors.primaryDark : AppColors.border,
                                    width: isSelected ? 1.5 : 1,
                                  ),
                                ),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 22,
                                      height: 22,
                                      margin: const EdgeInsets.only(right: 12),
                                      decoration: BoxDecoration(
                                        shape: BoxShape.circle,
                                        border: Border.all(
                                          color: isSelected ? AppColors.primaryDark : AppColors.border,
                                          width: 2,
                                        ),
                                      ),
                                      child: isSelected
                                          ? Center(
                                              child: Container(
                                                width: 12,
                                                height: 12,
                                                decoration: const BoxDecoration(
                                                  color: AppColors.primaryDark,
                                                  shape: BoxShape.circle,
                                                ),
                                              ),
                                            )
                                          : null,
                                    ),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            pkg.title,
                                            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
                                          ),
                                          Text(
                                            pkg.duration,
                                            style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Column(
                                      crossAxisAlignment: CrossAxisAlignment.end,
                                      children: [
                                        Text(
                                          '₹${pkg.price.toInt()}',
                                          style: const TextStyle(
                                            fontSize: 15,
                                            fontWeight: FontWeight.w800,
                                            color: AppColors.primaryDark,
                                          ),
                                        ),
                                        Text(
                                          '₹${pkg.originalPrice.toInt()}',
                                          style: const TextStyle(
                                            fontSize: 11,
                                            decoration: TextDecoration.lineThrough,
                                            color: AppColors.textLight,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                        const SizedBox(height: 16),
                      ],

                      // Description
                      const Text(
                        'About Service',
                        style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        widget.service.fullDescription,
                        style: const TextStyle(fontSize: 13, color: AppColors.textMedium, height: 1.5),
                      ),
                      const SizedBox(height: 18),

                      // Key Benefits
                      if (widget.service.benefits.isNotEmpty) ...[
                        const Text(
                          'What’s Included',
                          style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 8),
                        ...widget.service.benefits.map((b) => Padding(
                              padding: const EdgeInsets.symmetric(vertical: 3),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.check_circle_rounded, color: AppColors.primaryDark, size: 16),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      b,
                                      style: const TextStyle(fontSize: 13, color: AppColors.textDark),
                                    ),
                                  ),
                                ],
                              ),
                            )),
                        const SizedBox(height: 20),
                      ],
                    ],
                  ),
                ),

                // RELATED SERVICES SLIDER (CRITICAL FEATURE - Screen 7)
                RelatedServicesSlider(
                  services: relatedServices,
                  title: 'Related Services',
                  onServiceSelected: (related) {
                    if (related.id == 'health_card_1' || related.category == 'Health Card') {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const HealthCardScreen()));
                    } else if (related.id == 'icu_home_1' || related.category == 'ICU at Home') {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const IcuAtHomeScreen()));
                    } else if (related.category == 'Ambulance' || related.id.startsWith('amb_')) {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => AmbulanceServiceScreen(initialCategory: related.name)));
                    } else if (related.id == 'doc_visit_1' || related.category == 'Doctor Visit') {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const DoctorVisitServiceScreen()));
                    } else if (related.id == 'physio_1' || related.category == 'Physiotherapy') {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const PhysiotherapyServiceScreen()));
                    } else {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => ServiceDetailsScreen(service: related),
                        ),
                      );
                    }
                  },
                  onBookNow: (related) {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => BookingScreen(
                          service: related,
                          selectedPackage: related.packages.isNotEmpty ? related.packages.first : null,
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),

          // Sticky Bottom Bar: "Book Now" Button (Screen 7)
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
              decoration: BoxDecoration(
                color: Colors.white,
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.08),
                    blurRadius: 12,
                    offset: const Offset(0, -4),
                  ),
                ],
              ),
              child: SafeArea(
                top: false,
                child: Row(
                  children: [
                    // Add to Cart Button Icon
                    IconButton(
                      onPressed: _onAddToCart,
                      icon: Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: AppColors.mintIconBg,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.mintBorder),
                        ),
                        child: const Icon(Icons.add_shopping_cart_rounded, color: AppColors.primaryDark),
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Book Now Full Button (Screen 7)
                    Expanded(
                      child: SizedBox(
                        height: 52,
                        child: ElevatedButton(
                          onPressed: _onBookNow,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primaryDark,
                            foregroundColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(26),
                            ),
                            elevation: 0,
                          ),
                          child: const Text(
                            'Book Now',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
