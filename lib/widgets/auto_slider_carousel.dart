import 'dart:async';
import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/banner_model.dart';

class AutoSliderCarousel extends StatefulWidget {
  final List<BannerModel> banners;
  final Function(BannerModel banner) onBannerTap;
  final double height;

  const AutoSliderCarousel({
    super.key,
    required this.banners,
    required this.onBannerTap,
    this.height = 160,
  });

  @override
  State<AutoSliderCarousel> createState() => _AutoSliderCarouselState();
}

class _AutoSliderCarouselState extends State<AutoSliderCarousel> {
  late final PageController _pageController;
  Timer? _timer;
  int _currentPage = 0;
  static const int _virtualItemCount = 10000;
  bool _isInteracting = false;

  @override
  void initState() {
    super.initState();
    // Start at a large virtual multiple so the user can swipe in both directions infinitely
    final initialPage = (_virtualItemCount ~/ 2) - ((_virtualItemCount ~/ 2) % widget.banners.length);
    _pageController = PageController(initialPage: initialPage, viewportFraction: 0.94);
    _currentPage = 0;
    _startAutoPlay();
  }

  void _startAutoPlay() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 3600), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (!_isInteracting && _pageController.hasClients && widget.banners.isNotEmpty) {
        // Smoothly advances right-to-left
        _pageController.nextPage(
          duration: const Duration(milliseconds: 650),
          curve: Curves.easeInOutCubic,
        );
      }
    });
  }

  void _stopAutoPlay() {
    _timer?.cancel();
  }

  @override
  void dispose() {
    _stopAutoPlay();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.banners.isEmpty) return const SizedBox.shrink();

    return Column(
      children: [
        SizedBox(
          height: widget.height,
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
                  _currentPage = virtualIndex % widget.banners.length;
                });
              },
              itemBuilder: (context, virtualIndex) {
                final index = virtualIndex % widget.banners.length;
                final banner = widget.banners[index];

                return GestureDetector(
                  onTap: () => widget.onBannerTap(banner),
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.primaryDark.withValues(alpha: 0.12),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(18),
                      child: Stack(
                        children: [
                          Positioned.fill(
                            child: Image.asset(
                              banner.image,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) => Container(
                                decoration: const BoxDecoration(
                                  gradient: AppColors.primaryGradient,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ),
        const SizedBox(height: 8),
        // Pagination Indicators
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: List.generate(widget.banners.length, (index) {
            final isSelected = _currentPage == index;
            return AnimatedContainer(
              duration: const Duration(milliseconds: 300),
              curve: Curves.easeInOut,
              margin: const EdgeInsets.symmetric(horizontal: 3),
              width: isSelected ? 22 : 6,
              height: 6,
              decoration: BoxDecoration(
                color: isSelected ? AppColors.primaryDark : AppColors.mintBorder,
                borderRadius: BorderRadius.circular(3),
              ),
            );
          }),
        ),
      ],
    );
  }
}
