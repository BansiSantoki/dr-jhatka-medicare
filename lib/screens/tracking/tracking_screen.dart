import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/screens/main_navigation_screen.dart';

class TrackingScreen extends StatefulWidget {
  final BookingModel booking;
  final bool isFromConfirmation;

  const TrackingScreen({
    super.key,
    required this.booking,
    this.isFromConfirmation = false,
  });

  @override
  State<TrackingScreen> createState() => _TrackingScreenState();
}

class _TrackingScreenState extends State<TrackingScreen> {
  late String _currentStatus;

  final List<Map<String, String>> _timelineSteps = [
    {
      'title': 'Booking Confirmed',
      'time': '10:30 AM',
      'desc': 'Appointment verified by Dr Jhatka Medicare',
    },
    {
      'title': 'Partner Assigned',
      'time': '10:40 AM',
      'desc': 'Dr. Rajesh Sharma assigned to your visit',
    },
    {
      'title': 'On the Way',
      'time': '11:00 AM',
      'desc': 'Specialist is en-route with medical kit',
    },
    {
      'title': 'Completed',
      'time': '11:30 AM',
      'desc': 'Care session finished & prescription uploaded',
    },
  ];

  @override
  void initState() {
    super.initState();
    _currentStatus = widget.booking.status;
  }

  void _handleBack() {
    if (widget.isFromConfirmation) {
      context.read<AppProvider>().setTabIndex(0);
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const MainNavigationScreen()),
        (route) => false,
      );
    } else {
      Navigator.of(context).pop();
    }
  }

  int _getStatusStepIndex() {
    if (_currentStatus == 'Booking Confirmed') return 0;
    if (_currentStatus == 'Partner Assigned') return 1;
    if (_currentStatus == 'On the Way') return 2;
    if (_currentStatus == 'Completed') return 3;
    return 2; // Default demo is On the Way matching Screen 12
  }

  @override
  Widget build(BuildContext context) {
    final activeStep = _getStatusStepIndex();

    return PopScope(
      canPop: !widget.isFromConfirmation,
      onPopInvokedWithResult: (didPop, result) {
        if (!didPop) {
          _handleBack();
        }
      },
      child: Scaffold(
        backgroundColor: Colors.white,
        appBar: AppBar(
          leading: IconButton(
            icon: const Icon(Icons.arrow_back_rounded),
            onPressed: _handleBack,
          ),
          title: const Text(
            'Track Booking',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: AppColors.textDark,
            ),
          ),
        ),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Booking Header Info
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: AppColors.mintBackground,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AppColors.mintBorder),
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: const BoxDecoration(
                              color: Colors.white,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.verified_rounded, color: AppColors.primaryDark, size: 22),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  widget.booking.serviceName,
                                  style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Booking ID: ${widget.booking.id}',
                                  style: const TextStyle(fontSize: 12, color: AppColors.textMedium, fontWeight: FontWeight.w600),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.primaryDark,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(
                              _timelineSteps[activeStep]['title']!,
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Vertical Progress Timeline (Screen 12)
                    ...List.generate(_timelineSteps.length, (index) {
                      final item = _timelineSteps[index];
                      final isCompleted = index <= activeStep;
                      final isCurrent = index == activeStep;
                      final isLast = index == _timelineSteps.length - 1;

                      return Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Left Indicator Node & Connecting Line
                          Column(
                            children: [
                              Container(
                                width: 22,
                                height: 22,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: isCompleted ? AppColors.primaryDark : Colors.white,
                                  border: Border.all(
                                    color: isCompleted ? AppColors.primaryDark : AppColors.border,
                                    width: 2,
                                  ),
                                ),
                                child: isCompleted
                                    ? const Icon(Icons.check, size: 14, color: Colors.white)
                                    : null,
                              ),
                              if (!isLast)
                                Container(
                                  width: 2.5,
                                  height: 44,
                                  color: index < activeStep ? AppColors.primaryDark : AppColors.border,
                                ),
                            ],
                          ),
                          const SizedBox(width: 14),

                          // Step Title & Time
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.only(top: 1),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Expanded(
                                        child: Text(
                                          item['title']!,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 14,
                                            fontWeight: isCurrent || isCompleted ? FontWeight.w700 : FontWeight.w500,
                                            color: isCompleted ? AppColors.textDark : AppColors.textLight,
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        item['time']!,
                                        style: TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w600,
                                          color: isCompleted ? AppColors.primaryDark : AppColors.textLight,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    item['desc']!,
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: isCompleted ? AppColors.textMedium : AppColors.textLight,
                                    ),
                                  ),
                                  const SizedBox(height: 18),
                                ],
                              ),
                            ),
                          ),
                        ],
                      );
                    }),
                    const SizedBox(height: 12),

                    // Map Placeholder Card (Screen 12)
                    Container(
                      height: 240,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(color: AppColors.border),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.05),
                            blurRadius: 10,
                            offset: const Offset(0, 3),
                          ),
                        ],
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(18),
                        child: Stack(
                          children: [
                            // Map Graphic
                            Positioned.fill(
                              child: Image.asset(
                                AppAssets.mapTracking,
                                fit: BoxFit.cover,
                                errorBuilder: (context, error, stackTrace) => Container(
                                  color: const Color(0xFFE5E7EB),
                                  child: const Center(
                                    child: Icon(Icons.map_rounded, size: 50, color: AppColors.textLight),
                                  ),
                                ),
                              ),
                            ),

                            // Partner Card Overlay at Bottom of Map (Screen 12)
                            Positioned(
                              left: 12,
                              right: 12,
                              bottom: 12,
                              child: Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(14),
                                  boxShadow: [
                                    BoxShadow(
                                      color: Colors.black.withValues(alpha: 0.12),
                                      blurRadius: 10,
                                      offset: const Offset(0, 4),
                                    ),
                                  ],
                                ),
                                child: Row(
                                  children: [
                                    // Partner Avatar
                                    ClipOval(
                                      child: Image.asset(
                                        AppAssets.partnerAvatar,
                                        width: 44,
                                        height: 44,
                                        fit: BoxFit.cover,
                                        errorBuilder: (context, error, stackTrace) => CircleAvatar(
                                          backgroundColor: AppColors.mintIconBg,
                                          radius: 22,
                                          child: Text(
                                            widget.booking.partnerName.substring(0, 2),
                                            style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                                          ),
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 10),

                                    // Partner Info
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Text(
                                            widget.booking.partnerName,
                                            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
                                          ),
                                          Text(
                                            widget.booking.partnerRole,
                                            style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                                          ),
                                        ],
                                      ),
                                    ),

                                    // Call Button
                                    IconButton(
                                      icon: Container(
                                        padding: const EdgeInsets.all(8),
                                        decoration: const BoxDecoration(
                                          color: AppColors.mintIconBg,
                                          shape: BoxShape.circle,
                                        ),
                                        child: const Icon(Icons.phone_rounded, color: AppColors.primaryDark, size: 18),
                                      ),
                                      onPressed: () {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          SnackBar(content: Text('Calling ${widget.booking.partnerName}...')),
                                        );
                                      },
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
  }
}
