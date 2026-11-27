import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';

class ServiceCard extends StatelessWidget {
  final ServiceModel service;
  final VoidCallback onTap;
  final VoidCallback? onBookTap;
  final bool isGridMode;

  const ServiceCard({
    super.key,
    required this.service,
    required this.onTap,
    this.onBookTap,
    this.isGridMode = false,
  });

  String _getDuration() {
    if (service.duration != null && service.duration!.isNotEmpty) {
      return service.duration!;
    }
    final name = service.name.toLowerCase();
    final cat = service.category.toLowerCase();
    if (name.contains('ambulance') || cat.contains('ambulance')) return '24x7';
    if (name.contains('physio') || cat.contains('physio')) return '60 mins';
    if (name.contains('doctor') || cat.contains('doctor')) return '60 mins';
    if (name.contains('icu') || cat.contains('icu')) return '60 mins';
    if (name.contains('card') || cat.contains('health card')) return 'Instant';
    if (name.contains('nursing') || cat.contains('nursing')) return '45 mins';
    if (name.contains('first aid')) return '30 mins';
    if (name.contains('diag') || name.contains('lab')) return '60 mins';
    if (name.contains('home care')) return '24x7 Care';
    return '45 mins';
  }

  IconData _getServiceIcon() {
    final name = service.name.toLowerCase();
    final cat = service.category.toLowerCase();
    if (name.contains('doctor') || cat.contains('doctor')) return Icons.medical_services_rounded;
    if (name.contains('physio')) return Icons.accessibility_new_rounded;
    if (name.contains('icu')) return Icons.monitor_heart_rounded;
    if (name.contains('oxygen')) return Icons.emergency_rounded;
    if (name.contains('ambulance')) return Icons.airport_shuttle_rounded;
    if (name.contains('card')) return Icons.badge_rounded;
    if (name.contains('nurs')) return Icons.health_and_safety_rounded;
    if (name.contains('first aid') || name.contains('aid')) return Icons.healing_rounded;
    if (name.contains('diag') || name.contains('lab')) return Icons.biotech_rounded;
    if (name.contains('home care')) return Icons.elderly_rounded;
    return service.iconData;
  }

  @override
  Widget build(BuildContext context) {
    final duration = _getDuration();
    final iconData = _getServiceIcon();

    if (isGridMode) {
      // 2-Column Responsive Card (exact match to user reference design)
      return Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(20),
          child: Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: const Color(0xFFF1F5F9), width: 1.2),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.04),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 1. Large rectangular photograph with rounded corners
                Expanded(
                  child: ClipRRect(
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(19)),
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        Image.asset(
                          service.image,
                          width: double.infinity,
                          height: double.infinity,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) => Container(
                            color: AppColors.mintBackground,
                            child: Center(
                              child: Icon(iconData, color: AppColors.primaryDark, size: 36),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                // 2. Bottom Content Row: Circular Icon + Title/Duration + Circular Arrow
                Padding(
                  padding: const EdgeInsets.fromLTRB(8, 8, 8, 8),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      // A. Circular Green Service Icon
                      Container(
                        width: 34,
                        height: 34,
                        decoration: const BoxDecoration(
                          color: Color(0xFF007A3D),
                          shape: BoxShape.circle,
                        ),
                        child: Center(
                          child: Icon(
                            iconData,
                            color: Colors.white,
                            size: 18,
                          ),
                        ),
                      ),

                      const SizedBox(width: 6),

                      // B. Service Title & Duration
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              service.name,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w700,
                                color: Color(0xFF0F172A),
                                height: 1.15,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(
                                  Icons.bolt_rounded,
                                  size: 13,
                                  color: Color(0xFFF59E0B), // bright yellow lightning icon
                                ),
                                const SizedBox(width: 2),
                                Flexible(
                                  child: Text(
                                    duration,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: Color(0xFF64748B),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(width: 4),

                      // C. Circular Green Arrow Button
                      Container(
                        width: 26,
                        height: 26,
                        decoration: const BoxDecoration(
                          color: Color(0xFF007A3D),
                          shape: BoxShape.circle,
                        ),
                        child: const Center(
                          child: Icon(
                            Icons.arrow_forward_rounded,
                            color: Colors.white,
                            size: 15,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    // Horizontal Popular / Recommended Card (Home Screen)
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(18),
        child: Container(
          width: 150,
          margin: const EdgeInsets.only(right: 12),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: const Color(0xFFF1F5F9)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.04),
                blurRadius: 8,
                offset: const Offset(0, 3),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              ClipRRect(
                borderRadius: const BorderRadius.vertical(top: Radius.circular(17)),
                child: SizedBox(
                  height: 100,
                  width: double.infinity,
                  child: Image.asset(
                    service.image,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) => Container(
                      color: AppColors.mintBackground,
                      child: Center(
                        child: Icon(iconData, color: AppColors.primaryDark, size: 28),
                      ),
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 8, 8, 8),
                child: Row(
                  children: [
                    Container(
                      width: 28,
                      height: 28,
                      decoration: const BoxDecoration(
                        color: Color(0xFF007A3D),
                        shape: BoxShape.circle,
                      ),
                      child: Center(
                        child: Icon(iconData, color: Colors.white, size: 15),
                      ),
                    ),
                    const SizedBox(width: 6),
                    Expanded(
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
                          Row(
                            children: [
                              const Icon(
                                Icons.bolt_rounded,
                                size: 12,
                                color: Color(0xFFF59E0B),
                              ),
                              const SizedBox(width: 2),
                              Flexible(
                                child: Text(
                                  duration,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.textMedium,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
