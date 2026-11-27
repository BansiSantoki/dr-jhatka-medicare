import 'dart:async';
import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';

class RelatedServicesSlider extends StatefulWidget {
  final List<ServiceModel> services;
  final String title;
  final Function(ServiceModel service) onServiceSelected;
  final Function(ServiceModel service)? onBookNow;

  const RelatedServicesSlider({
    super.key,
    required this.services,
    this.title = 'Related Services',
    required this.onServiceSelected,
    this.onBookNow,
  });

  @override
  State<RelatedServicesSlider> createState() => _RelatedServicesSliderState();
}

class _RelatedServicesSliderState extends State<RelatedServicesSlider> {
  late final PageController _pageController;
  Timer? _timer;
  int _currentPage = 0;
  static const int _virtualItemCount = 10000;
  bool _isInteracting = false;

  @override
  void initState() {
    super.initState();
    final count = widget.services.isNotEmpty ? widget.services.length : 1;
    final initialPage = (_virtualItemCount ~/ 2) - ((_virtualItemCount ~/ 2) % count);
    _pageController = PageController(initialPage: initialPage, viewportFraction: 0.65);
    _startAutoPlay();
  }

  void _startAutoPlay() {
    _timer?.cancel();
    if (widget.services.length <= 1) return;

    _timer = Timer.periodic(const Duration(milliseconds: 3200), (timer) {
      if (!_isInteracting && _pageController.hasClients && widget.services.isNotEmpty) {
        _pageController.nextPage(
          duration: const Duration(milliseconds: 600),
          curve: Curves.easeInOutCubic,
        );
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.services.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                widget.title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textDark,
                ),
              ),
              Row(
                children: List.generate(widget.services.length, (index) {
                  final isSelected = _currentPage == index;
                  return AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    margin: const EdgeInsets.symmetric(horizontal: 2),
                    width: isSelected ? 14 : 5,
                    height: 5,
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.primaryDark : AppColors.mintBorder,
                      borderRadius: BorderRadius.circular(2.5),
                    ),
                  );
                }),
              ),
            ],
          ),
        ),
        SizedBox(
          height: 206,
          child: NotificationListener<ScrollNotification>(
            onNotification: (notification) {
              if (notification is ScrollStartNotification) {
                _isInteracting = true;
              } else if (notification is ScrollEndNotification) {
                _isInteracting = false;
              }
              return false;
            },
            child: PageView.builder(
              controller: _pageController,
              onPageChanged: (virtualIndex) {
                setState(() {
                  _currentPage = virtualIndex % widget.services.length;
                });
              },
              itemBuilder: (context, virtualIndex) {
                final index = virtualIndex % widget.services.length;
                final service = widget.services[index];

                return GestureDetector(
                  onTap: () => widget.onServiceSelected(service),
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.mintBorder),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.primaryDark.withValues(alpha: 0.05),
                          blurRadius: 8,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Service Image
                        ClipRRect(
                          borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
                          child: Stack(
                            children: [
                              Image.asset(
                                service.image,
                                height: 95,
                                width: double.infinity,
                                fit: BoxFit.cover,
                                errorBuilder: (context, error, stackTrace) => Container(
                                  height: 95,
                                  color: AppColors.mintBackground,
                                  child: Icon(service.iconData, color: AppColors.primaryDark, size: 36),
                                ),
                              ),
                              Positioned(
                                top: 6,
                                right: 6,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withValues(alpha: 0.92),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(Icons.star_rounded, size: 13, color: AppColors.starGold),
                                      const SizedBox(width: 2),
                                      Text(
                                        '${service.rating}',
                                        style: const TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.bold,
                                          color: AppColors.textDark,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Service Info
                        Padding(
                          padding: const EdgeInsets.all(8),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                service.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.textDark,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '₹${service.basePrice.toInt()} / ${service.unit}',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                              const SizedBox(height: 6),
                              SizedBox(
                                height: 26,
                                width: double.infinity,
                                child: ElevatedButton(
                                  onPressed: () {
                                    if (widget.onBookNow != null) {
                                      widget.onBookNow!(service);
                                    } else {
                                      widget.onServiceSelected(service);
                                    }
                                  },
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: AppColors.primaryDark,
                                    foregroundColor: Colors.white,
                                    padding: EdgeInsets.zero,
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                  ),
                                  child: const Text(
                                    'Book Now',
                                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ),
      ],
    );
  }
}
