import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/widgets/service_card.dart';
import 'package:dr_jatka_medicare/screens/service_details/service_details_screen.dart';
import 'package:dr_jatka_medicare/screens/ambulance/ambulance_service_screen.dart';
import 'package:dr_jatka_medicare/screens/icu/icu_at_home_screen.dart';
import 'package:dr_jatka_medicare/screens/health_card/health_card_screen.dart';
import 'package:dr_jatka_medicare/screens/doctor_visit/doctor_visit_service_screen.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_service_screen.dart';

class ServicesScreen extends StatefulWidget {
  const ServicesScreen({super.key});

  @override
  State<ServicesScreen> createState() => _ServicesScreenState();
}

class _ServicesScreenState extends State<ServicesScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedCategory = 'All';

  final List<String> _categories = [
    'All',
    'Ambulance',
    'ICU at Home',
    'Health Card',
    'Doctor Visit',
    'Physiotherapy',
    'Nursing',
    'Diagnostics',
    'First Aid',
    'Home Care',
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openDetails(ServiceModel service) {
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

  List<ServiceModel> _getFilteredServices() {
    var list = HealthcareRepository.services;

    if (_selectedCategory != 'All') {
      final filter = _selectedCategory.toLowerCase();
      list = list.where((s) {
        final cat = s.category.toLowerCase();
        final name = s.name.toLowerCase();
        if (filter == 'ambulance') return cat.contains('ambulance') || name.contains('ambulance');
        if (filter == 'icu at home') return cat.contains('icu') || name.contains('icu');
        if (filter == 'health card') return cat.contains('health card') || name.contains('card');
        if (filter == 'doctor visit') return cat.contains('doctor') || name.contains('doctor');
        if (filter == 'physiotherapy') return cat.contains('physio') || name.contains('physio');
        if (filter == 'nursing') return cat.contains('nurs') || name.contains('nurs');
        if (filter == 'diagnostics') return cat.contains('diag') || cat.contains('lab') || name.contains('diag');
        if (filter == 'first aid') return cat.contains('first aid') || name.contains('first aid');
        if (filter == 'home care') return cat.contains('home care') || name.contains('home care');
        return cat == filter;
      }).toList();
    }

    if (_searchQuery.trim().isNotEmpty) {
      final q = _searchQuery.toLowerCase().trim();
      list = list.where((s) {
        return s.name.toLowerCase().contains(q) ||
            s.category.toLowerCase().contains(q) ||
            s.shortDescription.toLowerCase().contains(q) ||
            s.diseaseTags.any((tag) => tag.toLowerCase().contains(q));
      }).toList();
    }

    return list;
  }

  @override
  Widget build(BuildContext context) {
    final services = _getFilteredServices();

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Column(
          children: [
            // 1. Top Header (Services Title + Notification Bell with Badge '2')
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 6),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Services',
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF00582B),
                      letterSpacing: -0.5,
                    ),
                  ),
                  Stack(
                    clipBehavior: Clip.none,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(6),
                        child: const Icon(
                          Icons.notifications_rounded,
                          color: Color(0xFF007A3D),
                          size: 28,
                        ),
                      ),
                      Positioned(
                        right: 4,
                        top: 2,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                          decoration: const BoxDecoration(
                            color: Color(0xFFEF4444), // red notification badge
                            shape: BoxShape.circle,
                          ),
                          child: const Text(
                            '2',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              height: 1.0,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

            // 2. Search Bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              child: Container(
                height: 48,
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(24),
                ),
                child: TextField(
                  controller: _searchController,
                  onChanged: (val) {
                    setState(() => _searchQuery = val);
                  },
                  decoration: InputDecoration(
                    hintText: 'Search services...',
                    hintStyle: const TextStyle(
                      color: Color(0xFF94A3B8),
                      fontSize: 14,
                      fontWeight: FontWeight.w400,
                    ),
                    prefixIcon: const Icon(
                      Icons.search_rounded,
                      color: Color(0xFF64748B),
                      size: 22,
                    ),
                    suffixIcon: _searchQuery.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear_rounded, size: 18, color: Color(0xFF64748B)),
                            onPressed: () {
                              _searchController.clear();
                              setState(() => _searchQuery = '');
                            },
                          )
                        : null,
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                ),
              ),
            ),

            // 3. Category Filter Chips (Horizontal)
            SizedBox(
              height: 44,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                itemCount: _categories.length,
                separatorBuilder: (context, index) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final cat = _categories[index];
                  final isSelected = _selectedCategory == cat;

                  return GestureDetector(
                    onTap: () {
                      setState(() {
                        _selectedCategory = cat;
                      });
                    },
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 6),
                      decoration: BoxDecoration(
                        color: isSelected ? const Color(0xFF006837) : const Color(0xFFF0FDF4),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isSelected ? const Color(0xFF006837) : const Color(0xFF86EFAC),
                          width: 1.2,
                        ),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        cat,
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
                          color: isSelected ? Colors.white : const Color(0xFF006837),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 6),

            // 4. Responsive 2-Column Services Grid (Exact Match to Reference Design)
            Expanded(
              child: services.isEmpty
                  ? const Center(
                      child: Text(
                        'No services found matching your criteria',
                        style: TextStyle(
                          color: Color(0xFF94A3B8),
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    )
                  : LayoutBuilder(
                      builder: (context, constraints) {
                        final width = constraints.maxWidth;
                        // Exactly 2 service cards side by side
                        const crossAxisCount = 2;
                        final childAspectRatio = width < 360 ? 0.78 : 0.82;

                        return GridView.builder(
                          physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: crossAxisCount,
                            crossAxisSpacing: 14,
                            mainAxisSpacing: 14,
                            childAspectRatio: childAspectRatio,
                          ),
                          itemCount: services.length,
                          itemBuilder: (context, index) {
                            final service = services[index];
                            return ServiceCard(
                              service: service,
                              isGridMode: true,
                              onTap: () => _openDetails(service),
                            );
                          },
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
