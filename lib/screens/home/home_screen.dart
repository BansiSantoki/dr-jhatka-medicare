import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/providers/app_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/screens/location/select_location_screen.dart';
import 'package:dr_jatka_medicare/screens/service_details/service_details_screen.dart';
import 'package:dr_jatka_medicare/screens/ambulance/ambulance_service_screen.dart';
import 'package:dr_jatka_medicare/screens/icu/icu_at_home_screen.dart';
import 'package:dr_jatka_medicare/screens/health_card/health_card_screen.dart';
import 'package:dr_jatka_medicare/screens/doctor_visit/doctor_visit_service_screen.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_service_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchFilter = '';

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openServiceDetails(ServiceModel service) {
    final name = service.name.toLowerCase();
    final cat = service.category.toLowerCase();

    if (service.id == 'health_card_1' || cat.contains('health card') || name.contains('health card')) {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => const HealthCardScreen()),
      );
    } else if (service.id == 'icu_home_1' || cat.contains('icu') || name.contains('icu')) {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => const IcuAtHomeScreen()),
      );
    } else if (cat.contains('ambulance') || service.id.startsWith('amb_') || name.contains('ambulance')) {
      final initialCat = name.contains('oxygen') ? 'Oxygen Ambulance' : 'Normal Ambulance';
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => AmbulanceServiceScreen(initialCategory: initialCat)),
      );
    } else if (service.id == 'doc_visit_1' || cat.contains('doctor') || name.contains('doctor')) {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => const DoctorVisitServiceScreen()),
      );
    } else if (service.id == 'physio_1' || cat.contains('physio') || name.contains('physio')) {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => const PhysiotherapyServiceScreen()),
      );
    } else {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => ServiceDetailsScreen(service: service)),
      );
    }
  }

  void _showEmergencyCallDialog() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.phone_in_talk_rounded, color: Color(0xFFEF4444), size: 28),
            SizedBox(width: 10),
            Text('24x7 Emergency Help', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Call Dr Jhatka Medicare 24x7 Emergency Ambulance & Helpline in Lucknow:',
              style: TextStyle(fontSize: 14, color: Color(0xFF475569), height: 1.4),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFFEF2F2),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFFECACA)),
              ),
              child: const Row(
                children: [
                  Icon(Icons.call, color: Color(0xFFEF4444), size: 22),
                  SizedBox(width: 10),
                  Text(
                    '+91 80050 12345',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFFB91C1C)),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Close'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(ctx).pop();
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Dialing +91 80050 12345 (24x7 Emergency Helpline)...'),
                  backgroundColor: Color(0xFF007A3D),
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF007A3D),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Call Now'),
          ),
        ],
      ),
    );
  }

  void _showArticleDetails(HealthArticleItem article) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => DraggableScrollableSheet(
        initialChildSize: 0.7,
        maxChildSize: 0.95,
        minChildSize: 0.5,
        expand: false,
        builder: (_, scrollCtrl) => SingleChildScrollView(
          controller: scrollCtrl,
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(color: Colors.grey[300], borderRadius: BorderRadius.circular(2)),
                ),
              ),
              const SizedBox(height: 16),
              ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: Image.asset(article.image, height: 180, width: double.infinity, fit: BoxFit.cover),
              ),
              const SizedBox(height: 14),
              Text(article.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF00582B))),
              const SizedBox(height: 6),
              Text('Published: ${article.date} • Dr Jhatka Medicare Medical Editorial', style: const TextStyle(fontSize: 12, color: Color(0xFF64748B))),
              const Divider(height: 24),
              Text(
                '${article.description}\n\nOur certified physicians and physiotherapists in Lucknow recommend regular guided exercise, proper posture, and timely clinical intervention. If you or your family members experience persistent pain or discomfort, book a home visit with Dr Jhatka Medicare for personalized assessment.',
                style: const TextStyle(fontSize: 14, color: Color(0xFF334155), height: 1.5),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.of(ctx).pop();
                    context.read<AppProvider>().setTabIndex(1);
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF007A3D),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: const Text('Consult Specialist Now', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final locationProvider = context.watch<LocationProvider>();
    final appProvider = context.read<AppProvider>();

    final filteredServices = _searchFilter.trim().isNotEmpty
        ? HealthcareRepository.searchServices(_searchFilter)
        : null;

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // ========================================================
              // 1. HEADER, LOCATION, EMERGENCY CALL & SEARCH
              // ========================================================
              _buildHeaderSection(context, locationProvider, appProvider),

              // Search Filter Mode
              if (filteredServices != null) ...[
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  child: Text(
                    'Search Results (${filteredServices.length})',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: Color(0xFF00582B)),
                  ),
                ),
                if (filteredServices.isEmpty)
                  const Padding(
                    padding: EdgeInsets.all(32),
                    child: Center(
                      child: Text('No healthcare services matching your search', style: TextStyle(color: Color(0xFF94A3B8))),
                    ),
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    itemCount: filteredServices.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, index) {
                      final service = filteredServices[index];
                      return ListTile(
                        onTap: () => _openServiceDetails(service),
                        tileColor: const Color(0xFFF0FDF4),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                          side: const BorderSide(color: Color(0xFF86EFAC)),
                        ),
                        leading: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Image.asset(service.image, width: 50, height: 50, fit: BoxFit.cover),
                        ),
                        title: Text(service.name, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                        subtitle: Text('⚡ ${service.duration ?? "60 mins"}', style: const TextStyle(fontSize: 12, color: Color(0xFF64748B))),
                        trailing: const Icon(Icons.arrow_forward_rounded, color: Color(0xFF007A3D)),
                      );
                    },
                  ),
                const SizedBox(height: 30),
              ] else ...[
                // ========================================================
                // 2. HERO AUTO-ROTATING BANNER SLIDER (Ambulance + Physio)
                // ========================================================
                const HomeAutoBannerSlider(),

                // ========================================================
                // 3. POPULAR HEALTH PROBLEMS
                // ========================================================
                _buildPopularHealthProblemsSection(context),

                // ========================================================
                // 4. PATIENT REVIEWS ("What Our Patients Say")
                // ========================================================
                _buildPatientReviewsSection(context),

                // ========================================================
                // 5. HEALTH TIPS & ARTICLES
                // ========================================================
                _buildHealthArticlesSection(context),

                // ========================================================
                // 6. BOOK YOUR SERVICE BANNER ("Book Your Service Now")
                // ========================================================
                _buildBookYourServiceNowSection(context, appProvider),

                // ========================================================
                // 7. OUR SERVICE LOCATIONS IN LUCKNOW
                // ========================================================
                _buildServiceLocationsSection(context, locationProvider),

                // ========================================================
                // 8. OUR PARTNERS & NETWORK
                // ========================================================
                _buildPartnersSection(context),

                // ========================================================
                // 9. EXPLORE MORE
                // ========================================================
                _buildExploreMoreSection(context),

                // ========================================================
                // 10. COMPLETE HEALTHCARE SUPPORT BANNER
                // ========================================================
                _buildHealthcareSupportBannerSection(context),

                // ========================================================
                // 11. EMERGENCY ASSISTANCE ("Need Immediate Assistance?")
                // ========================================================
                _buildEmergencyAssistanceSection(context),

                const SizedBox(height: 24),
              ],
            ],
          ),
        ),
      ),
    );
  }

  // =========================================================================
  // SECTION 1: HEADER, LOCATION, EMERGENCY CALL & SEARCH
  // =========================================================================
  Widget _buildHeaderSection(BuildContext context, LocationProvider locationProvider, AppProvider appProvider) {
    return Container(
      color: const Color(0xFF00582B),
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 14),
      child: Column(
        children: [
          // Row 1: Hamburger Menu + Logo & Title + Notification + Profile
          Row(
            children: [
              IconButton(
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(),
                icon: const Icon(Icons.menu_rounded, color: Colors.white, size: 28),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Dr Jhatka Medicare — Lucknow Care Network'),
                      duration: Duration(seconds: 1),
                    ),
                  );
                },
              ),
              const SizedBox(width: 10),
              // Logo & Brand Name
              Expanded(
                child: Row(
                  children: [
                    Image.asset(
                      AppAssets.logoWhite,
                      height: 30,
                      errorBuilder: (_, __, ___) => Image.asset(AppAssets.dmLogo, height: 30),
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          FittedBox(
                            fit: BoxFit.scaleDown,
                            alignment: Alignment.centerLeft,
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: const [
                                Text(
                                  'Dr Jhatka',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 16,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Text('™', style: TextStyle(color: Colors.white, fontSize: 10)),
                                SizedBox(width: 3),
                                Text(
                                  'MEDICARE',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 11,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: 1.2,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const FittedBox(
                            fit: BoxFit.scaleDown,
                            alignment: Alignment.centerLeft,
                            child: Text(
                              'Speed, Care & Trust — All in One.',
                              style: TextStyle(
                                color: Color(0xFFDCFCE7),
                                fontSize: 9.5,
                                fontStyle: FontStyle.italic,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              // Notification Bell with Badge
              Stack(
                clipBehavior: Clip.none,
                children: [
                  IconButton(
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                    icon: const Icon(Icons.notifications_rounded, color: Colors.white, size: 26),
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('All ambulance & doctor teams in Lucknow are on active duty.'),
                          backgroundColor: Color(0xFF007A3D),
                        ),
                      );
                    },
                  ),
                  Positioned(
                    right: -2,
                    top: -2,
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: const BoxDecoration(color: Color(0xFFEF4444), shape: BoxShape.circle),
                      child: const Text('1', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w700)),
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 8),
              // Profile Avatar
              GestureDetector(
                onTap: () => appProvider.setTabIndex(4),
                child: const Icon(Icons.account_circle_rounded, color: Colors.white, size: 28),
              ),
            ],
          ),

          const SizedBox(height: 10),

          // Row 2: Location (Lucknow) & Emergency Call Shortcut
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: GestureDetector(
                  onTap: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const SelectLocationScreen(isChangingLocation: true)),
                    );
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.location_on_rounded, color: Color(0xFF86EFAC), size: 14),
                        const SizedBox(width: 2),
                        Flexible(
                          child: Text(
                            '${locationProvider.selectedCity}, UP',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w700),
                          ),
                        ),
                        const Icon(Icons.keyboard_arrow_down_rounded, color: Colors.white, size: 16),
                      ],
                    ),
                  ),
                ),
              ),

              const SizedBox(width: 6),

              Flexible(
                child: GestureDetector(
                  onTap: _showEmergencyCallDialog,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFFEF4444),
                      borderRadius: BorderRadius.circular(16),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.2),
                          blurRadius: 4,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.phone_in_talk_rounded, color: Colors.white, size: 13),
                        SizedBox(width: 3),
                        Flexible(
                          child: Text(
                            '24x7 Emergency',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w800),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),

          // Row 3: Search Bar
          Container(
            height: 46,
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.08),
                  blurRadius: 8,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: TextField(
              controller: _searchController,
              onChanged: (val) {
                setState(() => _searchFilter = val);
              },
              decoration: InputDecoration(
                hintText: 'Search services, doctors, lab tests...',
                hintStyle: const TextStyle(color: Color(0xFF94A3B8), fontSize: 13.5),
                prefixIcon: const Icon(Icons.search_rounded, color: Color(0xFF007A3D), size: 22),
                suffixIcon: _searchFilter.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear_rounded, size: 18, color: Color(0xFF64748B)),
                        onPressed: () {
                          _searchController.clear();
                          setState(() => _searchFilter = '');
                        },
                      )
                    : null,
                border: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(vertical: 13),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // =========================================================================
  // SECTION 2: POPULAR HEALTH PROBLEMS
  // =========================================================================
  Widget _buildPopularHealthProblemsSection(BuildContext context) {
    final problems = HealthcareRepository.healthProblems;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 18, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Row(
                  children: const [
                    Icon(Icons.show_chart_rounded, color: Color(0xFF007A3D), size: 20),
                    SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        'Popular Health Problems',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                      ),
                    ),
                  ],
                ),
              ),
              GestureDetector(
                onTap: () => context.read<AppProvider>().setTabIndex(1),
                child: const Row(
                  children: [
                    Text('View All', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF007A3D))),
                    Icon(Icons.arrow_forward_rounded, color: Color(0xFF007A3D), size: 16),
                  ],
                ),
              ),
            ],
          ),
        ),

        // 6 Problems Horizontally Scrollable (exact match to image 1)
        SizedBox(
          height: 105,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: problems.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, index) {
              final prob = problems[index];
              return GestureDetector(
                onTap: () {
                  final target = HealthcareRepository.getServiceById(prob.targetServiceId);
                  if (target != null) _openServiceDetails(target);
                },
                child: Container(
                  width: 85,
                  padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFF1F5F9), width: 1.2),
                    boxShadow: [
                      BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 6, offset: const Offset(0, 2)),
                    ],
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(10),
                        child: Image.asset(
                          prob.image,
                          width: 50,
                          height: 50,
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => Icon(prob.icon, color: const Color(0xFF007A3D), size: 36),
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        prob.title,
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: Color(0xFF0F172A), height: 1.1),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  // =========================================================================
  // SECTION 11: PATIENT REVIEWS
  // =========================================================================
  Widget _buildPatientReviewsSection(BuildContext context) {
    final reviews = HealthcareRepository.patientReviews;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Row(
                  children: [
                    Icon(Icons.chat_bubble_rounded, color: Color(0xFF007A3D), size: 20),
                    SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        'What Our Patients Say',
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                      ),
                    ),
                  ],
                ),
              ),
              const Row(
                children: [
                  Text('View All', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF007A3D))),
                  Icon(Icons.arrow_forward_rounded, color: Color(0xFF007A3D), size: 16),
                ],
              ),
            ],
          ),
        ),

        // Horizontal Review Cards Carousel (exact match to image 1)
        SizedBox(
          height: 110,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: reviews.length,
            separatorBuilder: (_, __) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final r = reviews[index];
              return Container(
                width: 250,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFFF1F5F9)),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 6, offset: const Offset(0, 2)),
                  ],
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    ClipOval(
                      child: Image.asset(r.avatar, width: 44, height: 44, fit: BoxFit.cover),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(r.patientName, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: Color(0xFF0F172A))),
                          Row(
                            children: List.generate(
                              5,
                              (_) => const Icon(Icons.star_rounded, size: 13, color: Color(0xFFF59E0B)),
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            r.review,
                            style: const TextStyle(fontSize: 10.5, color: Color(0xFF475569), height: 1.2),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),

        // Pagination Dots
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(width: 8, height: 8, decoration: const BoxDecoration(color: Color(0xFF007A3D), shape: BoxShape.circle)),
            const SizedBox(width: 6),
            Container(width: 6, height: 6, decoration: BoxDecoration(color: Colors.grey[300], shape: BoxShape.circle)),
            const SizedBox(width: 6),
            Container(width: 6, height: 6, decoration: BoxDecoration(color: Colors.grey[300], shape: BoxShape.circle)),
          ],
        ),
      ],
    );
  }

  // =========================================================================
  // SECTION 12: HEALTH TIPS & ARTICLES
  // =========================================================================
  Widget _buildHealthArticlesSection(BuildContext context) {
    final articles = HealthcareRepository.healthArticles;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Row(
                  children: [
                    Icon(Icons.menu_book_rounded, color: Color(0xFF007A3D), size: 20),
                    SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        'Health Tips & Articles',
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                      ),
                    ),
                  ],
                ),
              ),
              const Row(
                children: [
                  Text('View All', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF007A3D))),
                  Icon(Icons.arrow_forward_rounded, color: Color(0xFF007A3D), size: 16),
                ],
              ),
            ],
          ),
        ),

        // Horizontal Articles Cards Carousel (exact match to image 1)
        SizedBox(
          height: 155,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: articles.length,
            separatorBuilder: (_, __) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final art = articles[index];
              return GestureDetector(
                onTap: () => _showArticleDetails(art),
                child: Container(
                  width: 175,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFF1F5F9)),
                    boxShadow: [
                      BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 6, offset: const Offset(0, 2)),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      ClipRRect(
                        borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
                        child: Image.asset(art.image, height: 75, width: double.infinity, fit: BoxFit.cover),
                      ),
                      Padding(
                        padding: const EdgeInsets.fromLTRB(8, 6, 8, 6),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              art.title,
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFF0F172A), height: 1.15),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '📅 ${art.date}',
                              style: const TextStyle(fontSize: 9.5, color: Color(0xFF64748B), fontWeight: FontWeight.w500),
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
      ],
    );
  }

  // =========================================================================
  // SECTION 13: BOOK YOUR SERVICE NOW
  // =========================================================================
  Widget _buildBookYourServiceNowSection(BuildContext context, AppProvider appProvider) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        decoration: BoxDecoration(
          color: const Color(0xFFF0FDF4),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: const Color(0xFF86EFAC), width: 1.2),
        ),
        child: Row(
          children: [
            const Icon(Icons.edit_calendar_rounded, size: 30, color: Color(0xFF007A3D)),
            const SizedBox(width: 8),
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Book Your\nService Now',
                    style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: Color(0xFF0F172A), height: 1.15),
                  ),
                  SizedBox(height: 3),
                  Text('✓ Select Service\n✓ Choose Date & Time\n✓ Instant Confirmation', style: TextStyle(fontSize: 9.5, color: Color(0xFF15803D), height: 1.25)),
                ],
              ),
            ),
            const SizedBox(width: 6),
            ElevatedButton(
              onPressed: () => appProvider.setTabIndex(1),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF007A3D),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                minimumSize: Size.zero,
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                elevation: 0,
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('Book Now', style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800)),
                  SizedBox(width: 4),
                  Icon(Icons.arrow_forward_rounded, size: 13),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // =========================================================================
  // SECTION 7: OUR SERVICE LOCATIONS IN LUCKNOW
  // =========================================================================
  Widget _buildServiceLocationsSection(BuildContext context, LocationProvider locationProvider) {
    final locations = HealthcareRepository.lucknowLocations;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Row(
                  children: [
                    Icon(Icons.location_on_rounded, color: AppColors.primary, size: 22),
                    SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        'Our Service Locations in Lucknow',
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: Color(0xFF0F172A),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              GestureDetector(
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => const SelectLocationScreen(isChangingLocation: true),
                    ),
                  );
                },
                child: const Row(
                  children: [
                    Text(
                      'View All',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primary,
                      ),
                    ),
                    Icon(Icons.arrow_forward_rounded, color: AppColors.primary, size: 16),
                  ],
                ),
              ),
            ],
          ),
        ),
        SizedBox(
          height: 110,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: locations.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, index) {
              final loc = locations[index];
              final isCurrent = locationProvider.selectedCity.toLowerCase().contains(loc.name.toLowerCase());

              return GestureDetector(
                onTap: () {
                  locationProvider.selectCity(loc.name);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text('Serving ${loc.name}, Lucknow with 24x7 Dr Jhatka Medicare teams!'),
                      backgroundColor: AppColors.primary,
                      duration: const Duration(seconds: 2),
                    ),
                  );
                },
                child: Container(
                  width: 90,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: isCurrent ? AppColors.primary : const Color(0xFFF1F5F9),
                      width: isCurrent ? 1.5 : 1.2,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.04),
                        blurRadius: 6,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      ClipRRect(
                        borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
                        child: Image.asset(
                          loc.image,
                          height: 60,
                          width: double.infinity,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) => Container(
                            height: 60,
                            color: AppColors.mintBackground,
                            child: const Icon(Icons.location_city_rounded, color: AppColors.primary, size: 28),
                          ),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.fromLTRB(4, 8, 4, 6),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.location_pin, size: 12, color: Color(0xFFEF4444)),
                            const SizedBox(width: 2),
                            Flexible(
                              child: Text(
                                loc.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w700,
                                  color: Color(0xFF0F172A),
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
      ],
    );
  }

  // =========================================================================
  // SECTION 9: OUR PARTNERS & NETWORK
  // =========================================================================
  Widget _buildPartnersSection(BuildContext context) {
    final partners = [
      {
        'title': 'Hospitals\nPartners',
        'icon': Icons.local_hospital_rounded,
        'info': '15+ Top NABH Accredited Partner Hospitals in Lucknow with priority admission.',
      },
      {
        'title': 'Lab\nPartners',
        'icon': Icons.science_rounded,
        'info': 'NABL Accredited Diagnostics & Pathology Network in Lucknow.',
      },
      {
        'title': 'Doctor\nNetwork',
        'icon': Icons.medical_services_rounded,
        'info': '50+ Verified Senior Specialists & Home Visit Doctors in Lucknow.',
      },
      {
        'title': 'Physiotherapist\nNetwork',
        'icon': Icons.accessibility_new_rounded,
        'info': 'Certified BPT & MPT Physiotherapists for home rehabilitation in Lucknow.',
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Row(
                  children: [
                    Icon(Icons.handshake_rounded, color: AppColors.primary, size: 22),
                    SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        'Our Partners & Network',
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: Color(0xFF0F172A),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              GestureDetector(
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Dr Jhatka Medicare — Certified Lucknow Healthcare Network'),
                      backgroundColor: AppColors.primary,
                    ),
                  );
                },
                child: const Row(
                  children: [
                    Text(
                      'View All',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primary,
                      ),
                    ),
                    Icon(Icons.arrow_forward_rounded, color: AppColors.primary, size: 16),
                  ],
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: partners.map((p) {
              return Expanded(
                child: GestureDetector(
                  onTap: () {
                    final title = (p['title'] as String).replaceAll('\n', ' ');
                    if (title.contains('Doctor')) {
                      Navigator.of(context).push(
                        MaterialPageRoute(builder: (_) => const DoctorVisitServiceScreen()),
                      );
                    } else if (title.contains('Physio')) {
                      Navigator.of(context).push(
                        MaterialPageRoute(builder: (_) => const PhysiotherapyServiceScreen()),
                      );
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(p['info'] as String),
                          backgroundColor: AppColors.primary,
                        ),
                      );
                    }
                  },
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFF1F5F9), width: 1.2),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.04),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: const BoxDecoration(
                            color: Color(0xFFE8F7ED),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            p['icon'] as IconData,
                            color: AppColors.primary,
                            size: 22,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          p['title'] as String,
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF0F172A),
                            height: 1.15,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  // =========================================================================
  // SECTION 10: EXPLORE MORE
  // =========================================================================
  Widget _buildExploreMoreSection(BuildContext context) {
    final items = [
      {
        'title': 'Family\nProfile',
        'icon': Icons.people_rounded,
        'action': () => context.read<AppProvider>().setTabIndex(4),
      },
      {
        'title': 'Add\nFamily Member',
        'icon': Icons.person_add_alt_1_rounded,
        'action': () {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Opening Add Family Member form...'),
              backgroundColor: AppColors.primary,
            ),
          );
        },
      },
      {
        'title': 'My\nReports',
        'icon': Icons.description_rounded,
        'action': () => context.read<AppProvider>().setTabIndex(3),
      },
      {
        'title': 'Health\nRecords',
        'icon': Icons.health_and_safety_rounded,
        'action': () {
          Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => const HealthCardScreen()),
          );
        },
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            children: [
              Icon(Icons.grid_view_rounded, color: AppColors.primary, size: 20),
              SizedBox(width: 8),
              Text(
                'Explore More',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: Color(0xFF0F172A),
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: items.map((it) {
              return Expanded(
                child: GestureDetector(
                  onTap: it['action'] as VoidCallback,
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFF1F5F9), width: 1.2),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.04),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: const BoxDecoration(
                            color: Color(0xFFE8F7ED),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            it['icon'] as IconData,
                            color: AppColors.primary,
                            size: 22,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          it['title'] as String,
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF0F172A),
                            height: 1.15,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  // =========================================================================
  // SECTION 11: COMPLETE HEALTHCARE SUPPORT BANNER
  // =========================================================================
  Widget _buildHealthcareSupportBannerSection(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 6),
      child: GestureDetector(
        onTap: () => context.read<AppProvider>().setTabIndex(1),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(18),
          child: Image.asset(
            AppAssets.homeBannerCare,
            width: double.infinity,
            fit: BoxFit.cover,
            errorBuilder: (context, error, stackTrace) => Container(
              height: 140,
              decoration: BoxDecoration(
                color: const Color(0xFF00582B),
                borderRadius: BorderRadius.circular(18),
              ),
              padding: const EdgeInsets.all(16),
              child: const Center(
                child: Text(
                  'Complete Healthcare Support for You & Your Family\nAt Home | On Time | With Care',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  // =========================================================================
  // SECTION 12: EMERGENCY ASSISTANCE ("Need Immediate Assistance?")
  // =========================================================================
  Widget _buildEmergencyAssistanceSection(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
        decoration: BoxDecoration(
          color: const Color(0xFFF0FDF4),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFF86EFAC)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(7),
              decoration: const BoxDecoration(
                color: Color(0xFFDCFCE7),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.phone_in_talk_rounded,
                color: AppColors.primary,
                size: 20,
              ),
            ),
            const SizedBox(width: 8),
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Need Immediate Assistance?',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF0F172A),
                    ),
                  ),
                  SizedBox(height: 2),
                  Text(
                    'Talk to our care team now.',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 10,
                      color: Color(0xFF64748B),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            GestureDetector(
              onTap: _showEmergencyCallDialog,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(14),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.primary.withValues(alpha: 0.3),
                      blurRadius: 4,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.call, color: Colors.white, size: 13),
                    SizedBox(width: 4),
                    Text(
                      '+91 80050 12345',
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

}

// ===========================================================================
// TOP AUTO-ROTATING BANNER SLIDER (2-Slide Rotating Carousel)
// ===========================================================================
class HomeAutoBannerSlider extends StatefulWidget {
  const HomeAutoBannerSlider({super.key});

  @override
  State<HomeAutoBannerSlider> createState() => _HomeAutoBannerSliderState();
}

class _HomeAutoBannerSliderState extends State<HomeAutoBannerSlider> {
  late final PageController _pageController;
  Timer? _timer;
  int _currentPage = 0;
  bool _isUserInteracting = false;

  @override
  void initState() {
    super.initState();
    _pageController = PageController(initialPage: 0);
    _startAutoSlide();
  }

  void _startAutoSlide() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 4500), (_) {
      if (!_isUserInteracting && _pageController.hasClients) {
        final nextPage = (_currentPage + 1) % 2;
        _pageController.animateToPage(
          nextPage,
          duration: const Duration(milliseconds: 550),
          curve: Curves.easeInOutCubic,
        );
      }
    });
  }

  void _pauseAutoSlide() {
    _isUserInteracting = true;
    _timer?.cancel();
  }

  void _resumeAutoSlide() {
    _isUserInteracting = false;
    _startAutoSlide();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 6),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Listener(
            onPointerDown: (_) => _pauseAutoSlide(),
            onPointerUp: (_) => _resumeAutoSlide(),
            onPointerCancel: (_) => _resumeAutoSlide(),
            child: SizedBox(
              height: 145,
              child: PageView(
                controller: _pageController,
                onPageChanged: (index) {
                  setState(() {
                    _currentPage = index;
                  });
                },
                children: [
                  // Slide 1: 24x7 Ambulance Service (Default Initial Slide)
                  _buildBannerCard(
                    context,
                    imagePath: AppAssets.homeBannerAmbulance,
                    fallbackTitle: '24x7 Ambulance Service',
                    fallbackSubtitle: 'Normal, Oxygen & ICU Ambulance',
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => const AmbulanceServiceScreen(initialCategory: 'Normal Ambulance'),
                        ),
                      );
                    },
                  ),
                  // Slide 2: Physiotherapy at Home
                  _buildBannerCard(
                    context,
                    imagePath: AppAssets.homeBannerPhysio,
                    fallbackTitle: 'Physiotherapy at Home',
                    fallbackSubtitle: 'Pain Relief | Better Mobility | Recovery at Home',
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => const PhysiotherapyServiceScreen(),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          // Small Pagination Indicator Dots
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(2, (index) {
              final isActive = _currentPage == index;
              return AnimatedContainer(
                duration: const Duration(milliseconds: 250),
                margin: const EdgeInsets.symmetric(horizontal: 3),
                width: isActive ? 20 : 6,
                height: 6,
                decoration: BoxDecoration(
                  color: isActive ? const Color(0xFF007A3D) : const Color(0xFFCBD5E1),
                  borderRadius: BorderRadius.circular(3),
                ),
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _buildBannerCard(
    BuildContext context, {
    required String imagePath,
    required String fallbackTitle,
    required String fallbackSubtitle,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Image.asset(
          imagePath,
          fit: BoxFit.cover,
          width: double.infinity,
          height: double.infinity,
          errorBuilder: (context, error, stackTrace) => Container(
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF00582B), Color(0xFF007A3D)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(18),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  fallbackTitle,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  fallbackSubtitle,
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.9),
                    fontSize: 12,
                  ),
                ),
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'Book Now',
                        style: TextStyle(
                          color: Color(0xFF007A3D),
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      SizedBox(width: 4),
                      Icon(Icons.arrow_forward_rounded, color: Color(0xFF007A3D), size: 14),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

