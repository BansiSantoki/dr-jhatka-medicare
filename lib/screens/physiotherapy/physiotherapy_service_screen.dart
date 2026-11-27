import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/repositories/healthcare_repository.dart';
import 'package:dr_jatka_medicare/repositories/local_storage_repository.dart';
import 'package:dr_jatka_medicare/screens/physiotherapy/physiotherapy_flow_models.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';

class PhysiotherapyServiceScreen extends StatefulWidget {
  final String? initialCondition;

  const PhysiotherapyServiceScreen({super.key, this.initialCondition});

  @override
  State<PhysiotherapyServiceScreen> createState() => _PhysiotherapyServiceScreenState();
}

class _PhysiotherapyServiceScreenState extends State<PhysiotherapyServiceScreen> {
  // Step indicator (0: Landing, 1: Department, 2: Problem, 3: Details, 4: Package, 5: Cart, 6: Payment, 7: Terms, 8: Confirmed)
  int _currentStep = 0;

  // Selected State
  PhysioDepartment _selectedDepartment = PhysiotherapyData.departments.first;
  PhysioProblem _selectedProblem = PhysiotherapyData.departments.first.problems.first;
  PhysioPackage _selectedPackage = PhysiotherapyData.standardPackages[2]; // Default: 15 Days (Most Popular)

  // Custom Package state
  bool _isCustomPackage = false;
  int _customSessions = 10;

  // Payment Option (full, partial, offline, online)
  String _selectedPaymentOption = 'partial'; // Default matching reference screenshot

  // Partial Payment configuration
  static const double _partialAdvanceAmount = 1999.0;

  // Terms and conditions acceptance
  bool _agreedToTerms = false;

  // Expandable state for Step 8 policies
  final Map<String, bool> _policyExpanded = {
    'terms': false,
    'service': false,
    'cancellation': false,
    'privacy': false,
  };

  // Step 4 Tab index (0: Overview, 1: Details, 2: FAQs)
  int _detailsTabIndex = 0;
  bool _isOverviewExpanded = false;

  // Step 5 Tab index (0: Packages, 1: Custom)
  int _packageTabIndex = 0;

  // Patient & Schedule Details
  final TextEditingController _nameController = TextEditingController(text: 'Sunita Verma');
  final TextEditingController _phoneController = TextEditingController(text: '9876501234');
  final TextEditingController _ageController = TextEditingController(text: '54');
  final TextEditingController _addressController = TextEditingController(text: 'B-12, Sector 4, Vikas Nagar, Lucknow');
  final String _selectedDate = 'Tomorrow';
  final String _selectedTimeSlot = '10:00 AM - 11:00 AM';

  // Smart Resume Draft
  Map<String, dynamic>? _savedDraft;

  // Auto Slider for Step 3 Related Problems
  PageController? _relatedSliderController;
  Timer? _relatedSliderTimer;
  int _currentSliderIndex = 0;

  // Confirmed Booking ID & Model
  String _confirmedBookingId = 'DJM-0145';
  BookingModel? _confirmedBooking;
  double _lastTotal = 5499.0;
  double _lastPaid = 1999.0;
  double _lastRemaining = 3500.0;

  @override
  void initState() {
    super.initState();
    _relatedSliderController = PageController(viewportFraction: 0.88);
    _startAutoSlider();
    _checkSavedDraft();
    _handleInitialCondition();
  }

  @override
  void dispose() {
    _relatedSliderTimer?.cancel();
    _relatedSliderController?.dispose();
    _nameController.dispose();
    _phoneController.dispose();
    _ageController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  void _startAutoSlider() {
    _relatedSliderTimer?.cancel();
    _relatedSliderTimer = Timer.periodic(const Duration(seconds: 4), (timer) {
      if (!mounted || _currentStep != 2) return;
      if (_relatedSliderController != null && _relatedSliderController!.hasClients) {
        final relatedList = _getRelatedProblems();
        if (relatedList.isNotEmpty) {
          _currentSliderIndex = (_currentSliderIndex + 1) % relatedList.length;
          _relatedSliderController!.animateToPage(
            _currentSliderIndex,
            duration: const Duration(milliseconds: 600),
            curve: Curves.easeInOut,
          );
        }
      }
    });
  }

  void _handleInitialCondition() {
    if (widget.initialCondition != null && widget.initialCondition!.isNotEmpty) {
      final cond = widget.initialCondition!.toLowerCase();
      for (final dept in PhysiotherapyData.departments) {
        for (final prob in dept.problems) {
          if (cond.contains(prob.name.toLowerCase()) ||
              cond.contains(prob.hindiName.toLowerCase()) ||
              (cond.contains('knee') && prob.id.contains('knee')) ||
              (cond.contains('back') && prob.id.contains('back')) ||
              (cond.contains('shoulder') && prob.id.contains('shoulder')) ||
              (cond.contains('paralysis') && prob.id.contains('paralysis')) ||
              (cond.contains('surgery') && prob.id.contains('tkr'))) {
            _selectedDepartment = dept;
            _selectedProblem = prob;
            _currentStep = 3; // Jump directly to Service Details
            return;
          }
        }
      }
    }
  }

  Future<void> _checkSavedDraft() async {
    try {
      final draft = await LocalStorageRepository.instance.getPhysioDraft();
      if (mounted) {
        setState(() {
          _savedDraft = draft;
        });
      }
    } catch (_) {}
  }

  Future<void> _saveDraftState() async {
    final draft = {
      'stepIndex': _currentStep,
      'departmentId': _selectedDepartment.id,
      'problemId': _selectedProblem.id,
      'packageId': _selectedPackage.id,
      'isCustomPackage': _isCustomPackage,
      'customSessions': _customSessions,
      'patientName': _nameController.text.trim(),
      'patientPhone': _phoneController.text.trim(),
      'address': _addressController.text.trim(),
    };
    await LocalStorageRepository.instance.savePhysioDraft(draft);
  }

  void _restoreDraft() {
    if (_savedDraft == null) return;
    try {
      final deptId = _savedDraft!['departmentId'] as String?;
      final probId = _savedDraft!['problemId'] as String?;
      final pkgId = _savedDraft!['packageId'] as String?;
      final step = _savedDraft!['stepIndex'] as int? ?? 1;

      if (deptId != null) {
        final d = PhysiotherapyData.getDepartmentById(deptId);
        if (d != null) _selectedDepartment = d;
      }
      if (probId != null) {
        final p = PhysiotherapyData.getProblemById(probId);
        if (p != null) _selectedProblem = p;
      }
      if (pkgId != null) {
        for (final pkg in PhysiotherapyData.standardPackages) {
          if (pkg.id == pkgId) {
            _selectedPackage = pkg;
            break;
          }
        }
      }

      _isCustomPackage = _savedDraft!['isCustomPackage'] as bool? ?? false;
      _customSessions = _savedDraft!['customSessions'] as int? ?? 10;
      if (_savedDraft!['patientName'] != null) {
        _nameController.text = _savedDraft!['patientName'] as String;
      }
      if (_savedDraft!['patientPhone'] != null) {
        _phoneController.text = _savedDraft!['patientPhone'] as String;
      }
      if (_savedDraft!['address'] != null) {
        _addressController.text = _savedDraft!['address'] as String;
      }

      setState(() {
        _savedDraft = null;
        _currentStep = (step >= 0 && step < 8) ? step : 1;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Resumed booking for ${_selectedProblem.name}'),
          backgroundColor: AppColors.primary,
          duration: const Duration(seconds: 2),
        ),
      );
    } catch (_) {
      setState(() {
        _savedDraft = null;
      });
    }
  }

  void _discardDraft() {
    LocalStorageRepository.instance.clearPhysioDraft();
    setState(() {
      _savedDraft = null;
    });
  }

  void _goToStep(int step) {
    ScaffoldMessenger.of(context).hideCurrentSnackBar();
    setState(() {
      _currentStep = step;
    });
    _saveDraftState();
  }

  void _onBackPressed() {
    if (_currentStep > 0) {
      if (_currentStep == 8) {
        // From confirmed screen, back navigates to home/exit
        Navigator.of(context).pop();
      } else {
        _goToStep(_currentStep - 1);
      }
    } else {
      Navigator.of(context).pop();
    }
  }

  double get _currentEffectivePrice {
    if (_isCustomPackage) {
      return PhysiotherapyData.calculateCustomPrice(_customSessions);
    }
    return _selectedPackage.price;
  }

  List<PhysioProblem> _getRelatedProblems() {
    final related = <PhysioProblem>[];
    for (final id in _selectedProblem.relatedProblemIds) {
      final p = PhysiotherapyData.getProblemById(id);
      if (p != null && p.id != _selectedProblem.id) {
        related.add(p);
      }
    }
    if (related.isEmpty) {
      for (final p in _selectedDepartment.problems) {
        if (p.id != _selectedProblem.id) related.add(p);
      }
    }
    return related;
  }

  void _addCurrentServiceToCart({bool showSnackBar = true}) {
    final cart = Provider.of<CartProvider>(context, listen: false);

    // Create a ServiceModel representation for the selected problem
    final physioService = ServiceModel(
      id: 'physio_${_selectedProblem.id}',
      name: 'Physiotherapy (${_selectedProblem.name})',
      category: 'Physiotherapy',
      shortDescription: _selectedProblem.shortDescription,
      fullDescription: _selectedProblem.overview,
      rating: _selectedProblem.rating,
      reviewCount: _selectedProblem.reviewsCount,
      basePrice: _currentEffectivePrice,
      originalPrice: _isCustomPackage ? _currentEffectivePrice * 1.25 : (_selectedPackage.originalPrice ?? _selectedPackage.price),
      unit: _isCustomPackage ? '$_customSessions Sessions' : _selectedPackage.title,
      image: _selectedProblem.image,
      iconData: Icons.accessibility_new_rounded,
      packages: [
        ServicePackage(
          id: _isCustomPackage ? 'custom_$_customSessions' : _selectedPackage.id,
          title: _isCustomPackage ? 'Custom ($_customSessions Sessions)' : _selectedPackage.title,
          duration: _isCustomPackage ? '$_customSessions Daily Sessions' : '${_selectedPackage.sessionsCount} Sessions',
          price: _currentEffectivePrice,
          originalPrice: _isCustomPackage ? _currentEffectivePrice * 1.25 : (_selectedPackage.originalPrice ?? _selectedPackage.price),
          features: _selectedProblem.included,
        ),
      ],
    );

    final pkg = physioService.packages.first;
    cart.addItem(physioService, package: pkg);

    if (showSnackBar) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${_selectedProblem.name} added to cart!'),
          backgroundColor: AppColors.primary,
          action: SnackBarAction(
            label: 'View Cart',
            textColor: Colors.white,
            onPressed: () => _goToStep(5),
          ),
        ),
      );
    }
  }

  Future<void> _confirmBookingAction() async {
    final bookingProvider = Provider.of<BookingProvider>(context, listen: false);
    final cart = Provider.of<CartProvider>(context, listen: false);

    final double total = cart.items.isNotEmpty ? cart.totalAmount : _currentEffectivePrice;
    _lastTotal = total;

    if (_selectedPaymentOption == 'partial') {
      _lastPaid = min(_partialAdvanceAmount, total);
      _lastRemaining = max(0.0, total - _lastPaid);
    } else if (_selectedPaymentOption == 'full' || _selectedPaymentOption == 'online') {
      _lastPaid = total;
      _lastRemaining = 0.0;
    } else {
      // Offline payment
      _lastPaid = 0.0;
      _lastRemaining = total;
    }

    final randomIdNum = Random().nextInt(9000) + 1000;
    _confirmedBookingId = 'DJM-0$randomIdNum';

    final scheduledDateTime = DateTime.now().add(const Duration(days: 1));

    final booking = BookingModel(
      id: _confirmedBookingId,
      serviceName: 'Physiotherapy (${_selectedProblem.name})',
      serviceImage: _selectedProblem.image,
      packageTitle: _isCustomPackage ? '$_customSessions Sessions Plan' : _selectedPackage.title,
      quantity: 1,
      amountPaid: _lastPaid,
      bookingDate: DateTime.now(),
      scheduledDate: scheduledDateTime,
      scheduledTime: _selectedTimeSlot,
      patientName: _nameController.text.trim().isEmpty ? 'Sunita Verma' : _nameController.text.trim(),
      patientAge: _ageController.text.trim().isEmpty ? '54' : _ageController.text.trim(),
      patientGender: 'Female',
      patientPhone: _phoneController.text.trim().isEmpty ? '+91 98765 01234' : _phoneController.text.trim(),
      address: _addressController.text.trim().isEmpty ? 'B-12, Sector 4, Vikas Nagar, Lucknow' : _addressController.text.trim(),
      city: 'Lucknow',
      paymentMethod: _selectedPaymentOption == 'partial'
          ? 'Partial Advance (Paid ₹${_lastPaid.toInt()}, Due ₹${_lastRemaining.toInt()})'
          : (_selectedPaymentOption == 'offline' ? 'Pay on Arrival (Cash/UPI)' : 'Online Payment (UPI/Cards)'),
      status: 'Booking Confirmed',
      partnerName: 'Dr. Vivek Srivastava',
      partnerPhone: '+91 80050 12345',
      partnerRole: 'Senior Clinical Physiotherapist',
      partnerEta: 'Confirmed for Tomorrow',
    );

    _confirmedBooking = booking;
    await bookingProvider.addBooking(booking);

    // Clear cart and draft
    cart.clearCart();
    await LocalStorageRepository.instance.clearPhysioDraft();

    setState(() {
      _currentStep = 8; // Step 9: Confirmed
    });
  }

  void _showHelpMeChooseModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.mintIconBg,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.support_agent_rounded, color: AppColors.primary, size: 28),
                ),
                const SizedBox(width: 14),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Physiotherapy Helpdesk',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textDark),
                      ),
                      Text(
                        'Dr Jhatka Medicare Clinical Support',
                        style: TextStyle(fontSize: 13, color: AppColors.textMedium),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded),
                  onPressed: () => Navigator.pop(ctx),
                ),
              ],
            ),
            const SizedBox(height: 20),
            const Text(
              'What symptoms are you experiencing?',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: AppColors.textDark),
            ),
            const SizedBox(height: 12),
            _buildHelperChip(ctx, 'Knee, Shoulder or Back Pain', 'orthopedic'),
            _buildHelperChip(ctx, 'Stroke, Paralysis or Numbness', 'neurological'),
            _buildHelperChip(ctx, 'Sports Injury or Muscle Sprain', 'sports_injury'),
            _buildHelperChip(ctx, 'Post-Pregnancy or Pelvic Care', 'womens_health'),
            _buildHelperChip(ctx, 'Elderly Balance & Fall Prevention', 'geriatric'),
            _buildHelperChip(ctx, 'Knee / Spine Surgery Recovery (TKR)', 'post_surgical'),
            const SizedBox(height: 16),
            const Divider(),
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const CircleAvatar(
                backgroundColor: Color(0xFFE8F5E9),
                child: Icon(Icons.phone_in_talk_rounded, color: AppColors.primary),
              ),
              title: const Text('Call Lucknow Physio Desk', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
              subtitle: const Text('+91 80050 12345 (24x7 Helpline)', style: TextStyle(fontSize: 12)),
              trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 14),
              onTap: () {
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Connecting to Dr Jhatka Lucknow Desk: +91 80050 12345')),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHelperChip(BuildContext ctx, String label, String deptId) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        onTap: () {
          Navigator.pop(ctx);
          final dept = PhysiotherapyData.getDepartmentById(deptId);
          if (dept != null) {
            setState(() {
              _selectedDepartment = dept;
              _selectedProblem = dept.problems.first;
            });
            _goToStep(2);
          }
        },
        borderRadius: BorderRadius.circular(12),
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          decoration: BoxDecoration(
            color: AppColors.mintBackground,
            border: Border.all(color: AppColors.mintBorder),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            children: [
              const Icon(Icons.check_circle_outline_rounded, color: AppColors.primary, size: 18),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  label,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textDark),
                ),
              ),
              const Icon(Icons.chevron_right_rounded, color: AppColors.primary, size: 20),
            ],
          ),
        ),
      ),
    );
  }

  void _showAddAnotherServiceModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Add Another Service',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textDark),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded),
                  onPressed: () => Navigator.pop(ctx),
                ),
              ],
            ),
            const Text(
              'Bundle additional healthcare services in the same visit:',
              style: TextStyle(fontSize: 13, color: AppColors.textMedium),
            ),
            const SizedBox(height: 16),
            _buildQuickAddTile(
              ctx,
              id: 'doc_visit_1',
              title: 'Doctor Visit at Home',
              subtitle: 'Consultation & Physical Exam',
              price: 799,
              icon: Icons.medical_services_rounded,
            ),
            _buildQuickAddTile(
              ctx,
              id: 'nursing_1',
              title: 'Nursing Services at Home',
              subtitle: 'Vitals, Injection & Dressing Care',
              price: 699,
              icon: Icons.personal_injury_rounded,
            ),
            _buildQuickAddTile(
              ctx,
              id: 'lab_1',
              title: 'Full Body Blood Diagnostics',
              subtitle: 'Sample collection from home',
              price: 499,
              icon: Icons.biotech_rounded,
            ),
            _buildQuickAddTile(
              ctx,
              id: 'amb_1',
              title: 'Normal Ambulance Service',
              subtitle: 'Emergency home transfer',
              price: 1199,
              icon: Icons.airport_shuttle_rounded,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickAddTile(
    BuildContext ctx, {
    required String id,
    required String title,
    required String subtitle,
    required double price,
    required IconData icon,
  }) {
    final cart = Provider.of<CartProvider>(context, listen: false);
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.mintBackground,
        border: Border.all(color: AppColors.mintBorder),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: AppColors.primary, size: 24),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                Text(subtitle, style: const TextStyle(color: AppColors.textMedium, fontSize: 11)),
                const SizedBox(height: 2),
                Text('₹${price.toInt()}', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold, fontSize: 13)),
              ],
            ),
          ),
          ElevatedButton(
            onPressed: () {
              final s = HealthcareRepository.getServiceById(id) ??
                  ServiceModel(
                    id: id,
                    name: title,
                    category: 'Healthcare',
                    shortDescription: subtitle,
                    fullDescription: subtitle,
                    rating: 4.8,
                    reviewCount: 320,
                    basePrice: price,
                    originalPrice: price * 1.3,
                    unit: 'Visit',
                    image: AppAssets.doctorVisitPromo,
                    iconData: icon,
                  );
              cart.addItem(s);
              Navigator.pop(ctx);
              setState(() {});
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text('$title added to cart!'),
                  backgroundColor: AppColors.primary,
                  duration: const Duration(seconds: 1),
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              minimumSize: Size.zero,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
            child: const Text('Add', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: _currentStep == 0,
      onPopInvokedWithResult: (didPop, result) {
        if (didPop) return;
        _onBackPressed();
      },
      child: Scaffold(
        backgroundColor: Colors.white,
        appBar: _buildAppBar(),
        body: SafeArea(
          child: _buildCurrentScreen(),
        ),
      ),
    );
  }

  PreferredSizeWidget _buildAppBar() {
    String title = 'Physiotherapy';
    if (_currentStep == 0) {
      title = 'Physiotherapy at Home';
    } else if (_currentStep == 1) {
      title = 'Choose Department';
    } else if (_currentStep == 2) {
      title = _selectedDepartment.name;
    } else if (_currentStep == 3) {
      title = '${_selectedProblem.name} Care';
    } else if (_currentStep == 4) {
      title = 'Choose Package';
    } else if (_currentStep == 5) {
      title = 'Your Cart';
    } else if (_currentStep == 6) {
      title = 'Payment Options';
    } else if (_currentStep == 7) {
      title = 'Terms & Conditions';
    } else if (_currentStep == 8) {
      title = 'Booking Confirmed';
    }

    return AppBar(
      backgroundColor: Colors.white,
      elevation: 0,
      leading: IconButton(
        icon: const Icon(Icons.arrow_back_ios_new_rounded, color: AppColors.textDark, size: 20),
        onPressed: _onBackPressed,
      ),
      title: Text(
        title,
        style: const TextStyle(
          color: AppColors.textDark,
          fontWeight: FontWeight.bold,
          fontSize: 18,
        ),
      ),
      actions: [
        if (_currentStep < 8)
          IconButton(
            icon: const Icon(Icons.phone_in_talk_rounded, color: AppColors.primary, size: 22),
            tooltip: 'Call Lucknow Physio Desk',
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Physiotherapy Desk: +91 80050 12345 (Lucknow HQ)')),
              );
            },
          ),
      ],
      bottom: PreferredSize(
        preferredSize: const Size.fromHeight(4),
        child: _currentStep < 8
            ? LinearProgressIndicator(
                value: (_currentStep + 1) / 8.0,
                backgroundColor: AppColors.mintBorder,
                valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
                minHeight: 3,
              )
            : const SizedBox.shrink(),
      ),
    );
  }

  Widget _buildCurrentScreen() {
    switch (_currentStep) {
      case 0:
        return _buildScreen1Landing();
      case 1:
        return _buildScreen2Departments();
      case 2:
        return _buildScreen3Problems();
      case 3:
        return _buildScreen4Details();
      case 4:
        return _buildScreen5Packages();
      case 5:
        return _buildScreen6Cart();
      case 6:
        return _buildScreen7Payment();
      case 7:
        return _buildScreen8Terms();
      case 8:
        return _buildScreen9Confirmed();
      default:
        return _buildScreen1Landing();
    }
  }

  // ==========================================
  // SCREEN 1: Home / Services (Entry Point)
  // ==========================================
  Widget _buildScreen1Landing() {
    return SingleChildScrollView(
      physics: const BouncingScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Smart Resume Banner (if draft exists)
          if (_savedDraft != null) _buildResumeBookingBanner(),

          // Hero Card (matches Phone 1 in reference)
          Container(
            width: double.infinity,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF00562D), Color(0xFF007A3D)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.25),
                  blurRadius: 16,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: Stack(
              children: [
                Positioned(
                  right: -30,
                  top: -30,
                  child: Container(
                    width: 140,
                    height: 140,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: Colors.white.withValues(alpha: 0.08),
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Badge
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.verified_rounded, color: Colors.white, size: 14),
                            SizedBox(width: 4),
                            Flexible(
                              child: Text(
                                'Certified Clinical Physiotherapists',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Physiotherapy\nat Home',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 26,
                          fontWeight: FontWeight.bold,
                          height: 1.15,
                        ),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Pain Relief, Better Mobility & Independent Living.',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 13,
                          fontWeight: FontWeight.w400,
                        ),
                      ),
                      const SizedBox(height: 16),
                      // Key bullets
                      _buildHeroBullet(Icons.check_circle_rounded, 'Pain Relief & Joint Mobility'),
                      _buildHeroBullet(Icons.check_circle_rounded, 'Recovery After Injury / Surgery'),
                      _buildHeroBullet(Icons.check_circle_rounded, '60 Mins Dedicated Home Session'),
                      const SizedBox(height: 20),
                      // Book Now CTA
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: () => _goToStep(1),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.white,
                            foregroundColor: AppColors.primaryDark,
                            elevation: 0,
                            padding: const EdgeInsets.symmetric(vertical: 14),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                          child: const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                'Book Now',
                                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                              ),
                              SizedBox(width: 8),
                              Icon(Icons.arrow_forward_rounded, size: 18),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Features Grid
          const Text(
            'Why Choose Our Home Physiotherapy?',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.textDark),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(child: _buildFeatureCard(Icons.medical_services_rounded, 'Licensed Doctors', 'BPT & MPT Specialists')),
              const SizedBox(width: 10),
              Expanded(child: _buildFeatureCard(Icons.home_work_rounded, 'At Your Home', 'No travel or waiting')),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(child: _buildFeatureCard(Icons.electric_bolt_rounded, 'Modern Modalities', 'IFT, TENS & Ultrasound')),
              const SizedBox(width: 10),
              Expanded(child: _buildFeatureCard(Icons.currency_rupee_rounded, 'Affordable Care', 'From ₹499/session')),
            ],
          ),
          const SizedBox(height: 24),

          // Other Services Row (bottom of Phone 1 in diagram)
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Text(
                  'Other Services',
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.textDark),
                ),
              ),
              const SizedBox(width: 8),
              Text(
                'Dr Jhatka Medicare',
                style: TextStyle(fontSize: 12, color: AppColors.primary.withValues(alpha: 0.8), fontWeight: FontWeight.w600),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildOtherServiceTile(
                  title: 'Doctor at Home',
                  icon: Icons.medical_services_rounded,
                  color: const Color(0xFF0284C7),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildOtherServiceTile(
                  title: 'Nursing at Home',
                  icon: Icons.personal_injury_rounded,
                  color: const Color(0xFF0D9488),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildOtherServiceTile(
                  title: 'Lab Test at Home',
                  icon: Icons.biotech_rounded,
                  color: const Color(0xFF7C3AED),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  Widget _buildResumeBookingBanner() {
    final probName = _savedDraft!['problemId'] != null
        ? (PhysiotherapyData.getProblemById(_savedDraft!['problemId'] as String)?.name ?? 'Physiotherapy')
        : 'Physiotherapy';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFF0FDF4),
        border: Border.all(color: const Color(0xFF86EFAC)),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.history_rounded, color: AppColors.primary, size: 20),
              const SizedBox(width: 8),
              const Expanded(
                child: Text(
                  'Resume Booking (Smart Save)',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.primaryDark),
                ),
              ),
              IconButton(
                icon: const Icon(Icons.close_rounded, size: 18, color: AppColors.textMedium),
                onPressed: _discardDraft,
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            'You have an unfinished booking for $probName. Continue where you left off?',
            style: const TextStyle(fontSize: 12, color: AppColors.textMedium),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              ElevatedButton.icon(
                onPressed: _restoreDraft,
                icon: const Icon(Icons.play_arrow_rounded, size: 16),
                label: const Text('Resume Booking', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  minimumSize: Size.zero,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                ),
              ),
              const SizedBox(width: 10),
              TextButton(
                onPressed: _discardDraft,
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.textMedium,
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  minimumSize: Size.zero,
                ),
                child: const Text('Start Fresh', style: TextStyle(fontSize: 12)),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildHeroBullet(IconData icon, String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        children: [
          Icon(icon, color: const Color(0xFF86EFAC), size: 16),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFeatureCard(IconData icon, String title, String subtitle) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.mintBackground,
        border: Border.all(color: AppColors.mintBorder),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: AppColors.primary, size: 24),
          const SizedBox(height: 8),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.textDark)),
          Text(subtitle, style: const TextStyle(fontSize: 11, color: AppColors.textMedium)),
        ],
      ),
    );
  }

  Widget _buildOtherServiceTile({
    required String title,
    required IconData icon,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          CircleAvatar(
            backgroundColor: color.withValues(alpha: 0.12),
            radius: 18,
            child: Icon(icon, color: color, size: 18),
          ),
          const SizedBox(height: 6),
          Text(
            title,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.textDark),
          ),
        ],
      ),
    );
  }

  // ==========================================
  // SCREEN 2: Choose Department (Icon-based)
  // ==========================================
  Widget _buildScreen2Departments() {
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Select Department',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.textDark),
                ),
                const SizedBox(height: 2),
                const Text(
                  'अपनी जरूरत चुनें (6 Specialized Categories)',
                  style: TextStyle(fontSize: 13, color: AppColors.textMedium),
                ),
                const SizedBox(height: 18),

                // 6 Department Cards (2-column grid matching Phone 2)
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 0.98,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                  ),
                  itemCount: PhysiotherapyData.departments.length,
                  itemBuilder: (ctx, index) {
                    final dept = PhysiotherapyData.departments[index];
                    final isSelected = _selectedDepartment.id == dept.id;

                    return InkWell(
                      onTap: () {
                        setState(() {
                          _selectedDepartment = dept;
                          _selectedProblem = dept.problems.first;
                        });
                        _goToStep(2); // Advance to Step 3 (Problems)
                      },
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                        decoration: BoxDecoration(
                          color: isSelected ? const Color(0xFFECFDF5) : Colors.white,
                          border: Border.all(
                            color: isSelected ? AppColors.primary : AppColors.border,
                            width: isSelected ? 2 : 1,
                          ),
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.03),
                              blurRadius: 8,
                              offset: const Offset(0, 3),
                            ),
                          ],
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: isSelected ? AppColors.primary : AppColors.mintIconBg,
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                dept.icon,
                                color: isSelected ? Colors.white : AppColors.primary,
                                size: 28,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              dept.name,
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.bold,
                                color: isSelected ? AppColors.primaryDark : AppColors.textDark,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              dept.hindiName,
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 11,
                                color: isSelected ? AppColors.primary : AppColors.textMedium,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 20),

                // Not Sure? Help Me Choose Button (Phone 2 bottom in diagram)
                InkWell(
                  onTap: _showHelpMeChooseModal,
                  borderRadius: BorderRadius.circular(16),
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                    decoration: BoxDecoration(
                      color: AppColors.mintBackground,
                      border: Border.all(color: AppColors.mintBorder),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Row(
                      children: [
                        CircleAvatar(
                          backgroundColor: Colors.white,
                          radius: 18,
                          child: Icon(Icons.headset_mic_rounded, color: AppColors.primary, size: 20),
                        ),
                        SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Not Sure? Help Me Choose',
                                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.primaryDark),
                              ),
                              Text(
                                'Click here to find your exact therapy department',
                                style: TextStyle(fontSize: 11, color: AppColors.textMedium),
                              ),
                            ],
                          ),
                        ),
                        Icon(Icons.arrow_forward_ios_rounded, color: AppColors.primary, size: 16),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),
      ],
    );
  }

  // ==========================================
  // SCREEN 3: Select Problem (with Auto Slider)
  // ==========================================
  Widget _buildScreen3Problems() {
    final problems = _selectedDepartment.problems;
    final relatedProblems = _getRelatedProblems();

    return Column(
      children: [
        // Tabs Header: Problems | Related Services
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          color: Colors.white,
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  'Problems (${problems.length})',
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.mintBackground,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.mintBorder),
                ),
                child: const Text(
                  'Related Services',
                  style: TextStyle(color: AppColors.textMedium, fontWeight: FontWeight.w600, fontSize: 12),
                ),
              ),
            ],
          ),
        ),
        const Divider(height: 1),

        // Problems List + Auto-Slider
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Problem Cards
                ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: problems.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (ctx, index) {
                    final problem = problems[index];
                    final isSelected = _selectedProblem.id == problem.id;

                    return InkWell(
                      onTap: () {
                        setState(() {
                          _selectedProblem = problem;
                        });
                        _goToStep(3); // Advance to Step 4 (Service Details)
                      },
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: isSelected ? const Color(0xFFF0FDF4) : Colors.white,
                          border: Border.all(
                            color: isSelected ? AppColors.primary : AppColors.border,
                            width: isSelected ? 2 : 1,
                          ),
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.03),
                              blurRadius: 6,
                              offset: const Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Row(
                          children: [
                            // Problem Thumbnail
                            ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.asset(
                                problem.image,
                                width: 72,
                                height: 72,
                                fit: BoxFit.cover,
                                errorBuilder: (_, __, ___) => Container(
                                  width: 72,
                                  height: 72,
                                  color: AppColors.mintBackground,
                                  child: const Icon(Icons.healing_rounded, color: AppColors.primary),
                                ),
                              ),
                            ),
                            const SizedBox(width: 14),
                            // Details
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    problem.name,
                                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.textDark),
                                  ),
                                  Text(
                                    '(${problem.hindiName})',
                                    style: const TextStyle(fontSize: 12, color: AppColors.textMedium),
                                  ),
                                  const SizedBox(height: 6),
                                  Row(
                                    children: [
                                      const Icon(Icons.star_rounded, color: AppColors.starGold, size: 16),
                                      const SizedBox(width: 3),
                                      Text(
                                        '${problem.rating}',
                                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        '| ${problem.bookingsCount}',
                                        style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            // Arrow
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: isSelected ? AppColors.primary : AppColors.mintBackground,
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                Icons.chevron_right_rounded,
                                color: isSelected ? Colors.white : AppColors.primary,
                                size: 18,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 24),

                // Related Problems (Auto Slider) Section
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFEE2E2),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: const Icon(Icons.autorenew_rounded, color: Color(0xFFDC2626), size: 16),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Related Problems (Auto Slider)',
                      style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.textDark),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                const Text(
                  'जिस Problem पर click होगा, उसी से related problems automatically नीचे slider में दिखेंगी:',
                  style: TextStyle(fontSize: 12, color: AppColors.textMedium),
                ),
                const SizedBox(height: 12),

                // Auto Slider PageView
                SizedBox(
                  height: 115,
                  child: PageView.builder(
                    controller: _relatedSliderController,
                    itemCount: relatedProblems.length,
                    itemBuilder: (ctx, index) {
                      final relProblem = relatedProblems[index];
                      return Container(
                        margin: const EdgeInsets.only(right: 12),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.mintBackground,
                          border: Border.all(color: AppColors.mintBorder),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: InkWell(
                          onTap: () {
                            setState(() {
                              _selectedProblem = relProblem;
                            });
                            _goToStep(3); // Navigate directly to details of selected related problem
                          },
                          child: Row(
                            children: [
                              ClipRRect(
                                borderRadius: BorderRadius.circular(10),
                                child: Image.asset(
                                  relProblem.image,
                                  width: 60,
                                  height: 60,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, __, ___) => Container(
                                    width: 60,
                                    height: 60,
                                    color: Colors.white,
                                    child: const Icon(Icons.healing_rounded, color: AppColors.primary),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Text(
                                      relProblem.name,
                                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.textDark),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    Text(
                                      relProblem.hindiName,
                                      style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                                    ),
                                    const SizedBox(height: 4),
                                    Row(
                                      children: [
                                        const Icon(Icons.star_rounded, color: AppColors.starGold, size: 14),
                                        const SizedBox(width: 2),
                                        Text('${relProblem.rating}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                                        const SizedBox(width: 6),
                                        Text(relProblem.bookingsCount, style: const TextStyle(fontSize: 10, color: AppColors.textMedium)),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                              const Icon(Icons.arrow_forward_ios_rounded, color: AppColors.primary, size: 14),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),
      ],
    );
  }

  // ==========================================
  // SCREEN 4: Service Details (Short + Full Details)
  // ==========================================
  Widget _buildScreen4Details() {
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Hero Image with badges
                Stack(
                  children: [
                    Image.asset(
                      _selectedProblem.image,
                      width: double.infinity,
                      height: 210,
                      fit: BoxFit.cover,
                      errorBuilder: (_, __, ___) => Container(
                        width: double.infinity,
                        height: 210,
                        color: AppColors.mintBackground,
                        child: const Icon(Icons.healing_rounded, size: 48, color: AppColors.primary),
                      ),
                    ),
                    Positioned(
                      bottom: 12,
                      left: 16,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.75),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.star_rounded, color: AppColors.starGold, size: 16),
                            const SizedBox(width: 4),
                            Text(
                              '${_selectedProblem.rating} (${_selectedProblem.reviewsCount} Reviews)',
                              style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              '• ${_selectedProblem.bookingsCount}',
                              style: const TextStyle(color: Colors.white70, fontSize: 11),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),

                // Details Content
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${_selectedProblem.name} Physiotherapy',
                        style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.textDark),
                      ),
                      Text(
                        '(${_selectedProblem.hindiName})',
                        style: const TextStyle(fontSize: 14, color: AppColors.textMedium, fontWeight: FontWeight.w500),
                      ),
                      const SizedBox(height: 14),

                      // Tabs: Overview | Details | FAQs
                      Container(
                        decoration: BoxDecoration(
                          color: AppColors.mintBackground,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          children: [
                            Expanded(child: _buildDetailsTabItem(0, 'Overview')),
                            Expanded(child: _buildDetailsTabItem(1, 'Details')),
                            Expanded(child: _buildDetailsTabItem(2, 'FAQs')),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Tab Content
                      if (_detailsTabIndex == 0) _buildOverviewTabContent(),
                      if (_detailsTabIndex == 1) _buildClinicalDetailsTabContent(),
                      if (_detailsTabIndex == 2) _buildFaqsTabContent(),

                      const SizedBox(height: 20),

                      // "What's Included?" (Phone 4 in diagram)
                      const Text(
                        "What's Included?",
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.textDark),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          border: Border.all(color: AppColors.border),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Column(
                          children: _selectedProblem.included.map((item) {
                            return Padding(
                              padding: const EdgeInsets.symmetric(vertical: 4),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.check_circle_rounded, color: AppColors.primary, size: 18),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Text(
                                      item,
                                      style: const TextStyle(fontSize: 13, color: AppColors.textDark, fontWeight: FontWeight.w500),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),

        // Bottom CTA Bar
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: Row(
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('Starts from', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                  Text(
                    '₹499 / session',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                  ),
                ],
              ),
              const Spacer(),
              ElevatedButton(
                onPressed: () => _goToStep(4), // Advance to Step 5 (Choose Package)
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                child: const Row(
                  children: [
                    Text('Select Package', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                    SizedBox(width: 6),
                    Icon(Icons.arrow_forward_rounded, size: 18),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildDetailsTabItem(int index, String label) {
    final isSelected = _detailsTabIndex == index;
    return InkWell(
      onTap: () {
        setState(() {
          _detailsTabIndex = index;
        });
      },
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 13,
            color: isSelected ? Colors.white : AppColors.textMedium,
          ),
        ),
      ),
    );
  }

  Widget _buildOverviewTabContent() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Short Description (Phone 4 in diagram)
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.mintBackground,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.mintBorder),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.info_outline_rounded, color: AppColors.primary, size: 18),
                  const SizedBox(width: 8),
                  const Text(
                    'Short Description',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.primaryDark),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                _selectedProblem.shortDescription,
                style: const TextStyle(fontSize: 13, height: 1.4, color: AppColors.textDark, fontWeight: FontWeight.w500),
              ),
            ],
          ),
        ),
        const SizedBox(height: 10),

        // "View Full Details ->" expandable toggle
        InkWell(
          onTap: () {
            setState(() {
              _isOverviewExpanded = !_isOverviewExpanded;
            });
          },
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(
              children: [
                Text(
                  _isOverviewExpanded ? 'Hide Details' : 'View Full Details',
                  style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold, fontSize: 13),
                ),
                const SizedBox(width: 4),
                Icon(
                  _isOverviewExpanded ? Icons.keyboard_arrow_up_rounded : Icons.keyboard_arrow_down_rounded,
                  color: AppColors.primary,
                  size: 18,
                ),
              ],
            ),
          ),
        ),
        if (_isOverviewExpanded) ...[
          const SizedBox(height: 6),
          Text(
            _selectedProblem.overview,
            style: const TextStyle(fontSize: 13, color: AppColors.textMedium, height: 1.5),
          ),
        ],
      ],
    );
  }

  Widget _buildClinicalDetailsTabContent() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: _selectedProblem.details.map((detail) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.arrow_right_rounded, color: AppColors.primary, size: 22),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  detail,
                  style: const TextStyle(fontSize: 13, color: AppColors.textDark, height: 1.35),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildFaqsTabContent() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: _selectedProblem.faqs.map((faq) {
        return Container(
          margin: const EdgeInsets.only(bottom: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(12),
          ),
          child: ExpansionTile(
            tilePadding: const EdgeInsets.symmetric(horizontal: 14),
            title: Text(
              faq['question'] ?? '',
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.textDark),
            ),
            childrenPadding: const EdgeInsets.fromLTRB(14, 0, 14, 12),
            children: [
              Text(
                faq['answer'] ?? '',
                style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.4),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  // ==========================================
  // SCREEN 5: Choose Package or Custom
  // ==========================================
  Widget _buildScreen5Packages() {
    return Column(
      children: [
        // Tab Switcher: Packages | Custom (Phone 5 in diagram)
        Container(
          margin: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(
            color: AppColors.mintBackground,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            children: [
              Expanded(
                child: InkWell(
                  onTap: () {
                    setState(() {
                      _packageTabIndex = 0;
                      _isCustomPackage = false;
                    });
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: _packageTabIndex == 0 ? AppColors.primary : Colors.transparent,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      'Packages',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                        color: _packageTabIndex == 0 ? Colors.white : AppColors.textMedium,
                      ),
                    ),
                  ),
                ),
              ),
              Expanded(
                child: InkWell(
                  onTap: () {
                    setState(() {
                      _packageTabIndex = 1;
                      _isCustomPackage = true;
                    });
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: _packageTabIndex == 1 ? AppColors.primary : Colors.transparent,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      'Custom Package',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                        color: _packageTabIndex == 1 ? Colors.white : AppColors.textMedium,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),

        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: _packageTabIndex == 0 ? _buildStandardPackagesList() : _buildCustomPackageSection(),
          ),
        ),

        // Bottom CTA Buttons (Add to Cart + Book Now)
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _addCurrentServiceToCart,
                      icon: const Icon(Icons.add_shopping_cart_rounded, size: 18),
                      label: const Text('Add to Cart', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: AppColors.primary,
                        side: const BorderSide(color: AppColors.primary, width: 1.5),
                        padding: const EdgeInsets.symmetric(vertical: 13),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        // Adds to cart and moves forward to cart review without overlapping SnackBar
                        _addCurrentServiceToCart(showSnackBar: false);
                        _goToStep(5);
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 13),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text('Book Now', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                          SizedBox(width: 6),
                          Icon(Icons.arrow_forward_rounded, size: 18),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildStandardPackagesList() {
    return Column(
      children: PhysiotherapyData.standardPackages.map((pkg) {
        final isSelected = !_isCustomPackage && _selectedPackage.id == pkg.id;

        return InkWell(
          onTap: () {
            setState(() {
              _selectedPackage = pkg;
              _isCustomPackage = false;
            });
          },
          borderRadius: BorderRadius.circular(16),
          child: Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: isSelected ? const Color(0xFFF0FDF4) : Colors.white,
              border: Border.all(
                color: isSelected ? AppColors.primary : AppColors.border,
                width: isSelected ? 2 : 1,
              ),
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.03),
                  blurRadius: 6,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      isSelected ? Icons.radio_button_checked_rounded : Icons.radio_button_off_rounded,
                      color: isSelected ? AppColors.primary : AppColors.textLight,
                      size: 22,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        pkg.title,
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: AppColors.textDark),
                      ),
                    ),
                    if (pkg.badge != null)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: pkg.badge!.contains('Popular') ? const Color(0xFFDCFCE7) : const Color(0xFFFEF3C7),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          pkg.badge!,
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: pkg.badge!.contains('Popular') ? AppColors.primaryDark : const Color(0xFFD97706),
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.only(left: 32),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            '₹${pkg.price.toInt()}',
                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                          ),
                          if (pkg.originalPrice != null) ...[
                            const SizedBox(width: 8),
                            Text(
                              '₹${pkg.originalPrice!.toInt()}',
                              style: const TextStyle(
                                fontSize: 13,
                                color: AppColors.textLight,
                                decoration: TextDecoration.lineThrough,
                              ),
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        pkg.description,
                        style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.3),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildCustomPackageSection() {
    final customTotal = PhysiotherapyData.calculateCustomPrice(_customSessions);
    final perSession = (customTotal / _customSessions).round();

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Create Your Custom Therapy Plan',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.textDark),
          ),
          const SizedBox(height: 4),
          const Text(
            'Choose the exact number of sessions prescribed by your doctor:',
            style: TextStyle(fontSize: 12, color: AppColors.textMedium),
          ),
          const SizedBox(height: 20),

          // Stepper
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              IconButton.filledTonal(
                onPressed: () {
                  if (_customSessions > 1) {
                    setState(() {
                      _customSessions--;
                    });
                  }
                },
                icon: const Icon(Icons.remove_rounded),
                style: IconButton.styleFrom(backgroundColor: AppColors.mintBackground),
              ),
              const SizedBox(width: 24),
              Column(
                children: [
                  Text(
                    '$_customSessions',
                    style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                  ),
                  const Text('Sessions', style: TextStyle(fontSize: 12, color: AppColors.textMedium)),
                ],
              ),
              const SizedBox(width: 24),
              IconButton.filledTonal(
                onPressed: () {
                  if (_customSessions < 60) {
                    setState(() {
                      _customSessions++;
                    });
                  }
                },
                icon: const Icon(Icons.add_rounded),
                style: IconButton.styleFrom(backgroundColor: AppColors.mintBackground),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Slider
          SliderTheme(
            data: SliderTheme.of(context).copyWith(
              activeTrackColor: AppColors.primary,
              inactiveTrackColor: AppColors.mintBorder,
              thumbColor: AppColors.primary,
              trackHeight: 6,
            ),
            child: Slider(
              value: _customSessions.toDouble(),
              min: 1,
              max: 60,
              divisions: 59,
              onChanged: (val) {
                setState(() {
                  _customSessions = val.round();
                });
              },
            ),
          ),
          const SizedBox(height: 16),

          // Price Summary Box
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AppColors.mintBackground,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.mintBorder),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Total Plan Price', style: TextStyle(fontSize: 12, color: AppColors.textMedium)),
                    Text(
                      '₹${customTotal.toInt()}',
                      style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                    ),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.mintBorder),
                  ),
                  child: Text(
                    '₹$perSession / session',
                    style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary, fontSize: 12),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ==========================================
  // SCREEN 6: Add to Cart (Multiple Services)
  // ==========================================
  Widget _buildScreen6Cart() {
    final cart = Provider.of<CartProvider>(context);

    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header (Phone 6 in diagram)
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Your Cart (${cart.itemCount} Services)',
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textDark),
                    ),
                    if (cart.items.isNotEmpty)
                      TextButton(
                        onPressed: cart.clearCart,
                        child: const Text('Clear All', style: TextStyle(color: AppColors.error, fontSize: 12)),
                      ),
                  ],
                ),
                const SizedBox(height: 12),

                // Cart Items
                if (cart.items.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(32),
                    alignment: Alignment.center,
                    child: Column(
                      children: [
                        const Icon(Icons.shopping_cart_outlined, size: 64, color: AppColors.textLight),
                        const SizedBox(height: 12),
                        const Text('Your cart is empty', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                        const SizedBox(height: 6),
                        const Text('Add physiotherapy or other home healthcare services.', style: TextStyle(color: AppColors.textMedium, fontSize: 12)),
                        const SizedBox(height: 16),
                        ElevatedButton(
                          onPressed: () => _goToStep(4),
                          style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary),
                          child: const Text('Add Physiotherapy', style: TextStyle(color: Colors.white)),
                        ),
                      ],
                    ),
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: cart.items.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (ctx, index) {
                      final item = cart.items[index];
                      return Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          border: Border.all(color: AppColors.border),
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.02),
                              blurRadius: 6,
                              offset: const Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Row(
                          children: [
                            // Thumbnail
                            ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.asset(
                                item.service.image,
                                width: 64,
                                height: 64,
                                fit: BoxFit.cover,
                                errorBuilder: (_, __, ___) => Container(
                                  width: 64,
                                  height: 64,
                                  color: AppColors.mintBackground,
                                  child: const Icon(Icons.medical_services_rounded, color: AppColors.primary),
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            // Info
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    item.service.name,
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.textDark),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                  if (item.selectedPackage != null)
                                    Text(
                                      item.selectedPackage!.title,
                                      style: const TextStyle(fontSize: 12, color: AppColors.primary, fontWeight: FontWeight.w600),
                                    ),
                                  const SizedBox(height: 4),
                                  Text(
                                    '₹${item.totalPrice.toInt()}',
                                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                                  ),
                                ],
                              ),
                            ),
                            // Stepper & Delete
                            Row(
                              children: [
                                Container(
                                  decoration: BoxDecoration(
                                    color: AppColors.mintBackground,
                                    borderRadius: BorderRadius.circular(8),
                                    border: Border.all(color: AppColors.mintBorder),
                                  ),
                                  child: Row(
                                    children: [
                                      InkWell(
                                        onTap: () => cart.updateQuantity(item.id, item.quantity - 1),
                                        child: const Padding(
                                          padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                          child: Icon(Icons.remove_rounded, size: 16, color: AppColors.primary),
                                        ),
                                      ),
                                      Text('${item.quantity}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                      InkWell(
                                        onTap: () => cart.updateQuantity(item.id, item.quantity + 1),
                                        child: const Padding(
                                          padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                          child: Icon(Icons.add_rounded, size: 16, color: AppColors.primary),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                IconButton(
                                  icon: const Icon(Icons.delete_outline_rounded, color: AppColors.error, size: 20),
                                  onPressed: () => cart.removeItem(item.id),
                                ),
                              ],
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                const SizedBox(height: 16),

                // "+ Add Another Service" Button (Phone 6 in diagram)
                OutlinedButton.icon(
                  onPressed: _showAddAnotherServiceModal,
                  icon: const Icon(Icons.add_rounded),
                  label: const Text('+ Add Another Service', style: TextStyle(fontWeight: FontWeight.bold)),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.primary,
                    side: const BorderSide(color: AppColors.primary),
                    minimumSize: const Size.fromHeight(48),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                const SizedBox(height: 20),

                // Bill Summary
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.mintBorder),
                  ),
                  child: Column(
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Subtotal', style: TextStyle(color: AppColors.textMedium, fontSize: 13)),
                          Text('₹${cart.subtotal.toInt()}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                        ],
                      ),
                      if (cart.couponDiscount > 0) ...[
                        const SizedBox(height: 6),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text('Discount / Coupon', style: TextStyle(color: AppColors.success, fontSize: 13)),
                            Text('-₹${cart.couponDiscount.toInt()}', style: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.success, fontSize: 13)),
                          ],
                        ),
                      ],
                      const Divider(height: 18),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Cart Total', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: AppColors.textDark)),
                          Text(
                            '₹${cart.totalAmount.toInt()}',
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.primaryDark),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),

        // Proceed to Payment CTA
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () => _goToStep(6), // Advance to Step 7 (Payment Options)
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('Proceed to Payment', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  SizedBox(width: 8),
                  Icon(Icons.arrow_forward_rounded, size: 18),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  // ==========================================
  // SCREEN 7: Payment Options (Flexible)
  // ==========================================
  Widget _buildScreen7Payment() {
    final cart = Provider.of<CartProvider>(context);
    final double total = cart.items.isNotEmpty ? cart.totalAmount : _currentEffectivePrice;
    final double advance = min(_partialAdvanceAmount, total);
    final double remaining = max(0.0, total - advance);

    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Payment Options',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.textDark),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Choose how you want to pay for your healthcare session:',
                  style: TextStyle(fontSize: 13, color: AppColors.textMedium),
                ),
                const SizedBox(height: 16),

                // Option 1: Full Payment
                _buildPaymentOptionTile(
                  key: 'full',
                  title: 'Full Payment',
                  subtitle: '(Pay total amount now)',
                  badge: '100% SECURE',
                  content: Text('Pay full amount ₹${total.toInt()} via UPI, Cards or Net Banking.', style: const TextStyle(fontSize: 12, color: AppColors.textMedium)),
                ),
                const SizedBox(height: 12),

                // Option 2: Partial Payment (Advance ₹1,999, Remaining ₹3,500)
                _buildPaymentOptionTile(
                  key: 'partial',
                  title: 'Partial Payment',
                  subtitle: '(Pay advance now, remaining later)',
                  badge: 'MOST FLEXIBLE',
                  content: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: AppColors.mintBorder),
                    ),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text('Pay Now (Advance):', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.primaryDark)),
                            Text('₹${advance.toInt()}', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryDark)),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text('Remaining Amount:', style: TextStyle(fontSize: 13, color: AppColors.textMedium)),
                            Text('₹${remaining.toInt()}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.textDark)),
                          ],
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'Remaining balance payable at therapist home arrival (Cash/UPI).',
                          style: TextStyle(fontSize: 11, color: AppColors.textMedium),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),

                // Option 3: Offline Payment
                _buildPaymentOptionTile(
                  key: 'offline',
                  title: 'Offline Payment',
                  subtitle: '(Pay at service time - Cash/UPI)',
                  badge: 'NO ADVANCE',
                  content: const Text(
                    'No advance required. Pay full amount to your certified physical therapist upon arrival.',
                    style: TextStyle(fontSize: 12, color: AppColors.textMedium),
                  ),
                ),
                const SizedBox(height: 12),

                // Option 4: Online Payment
                _buildPaymentOptionTile(
                  key: 'online',
                  title: 'Online Payment',
                  subtitle: '(UPI / Cards / NetBanking)',
                  badge: 'INSTANT CONFIRMATION',
                  content: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: const Text('UPI (GPay / PhonePe)', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: const Text('Cards / NetBanking', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                // Schedule and Address Review
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.mintBorder),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Appointment Schedule & Address',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.primaryDark),
                      ),
                      const SizedBox(height: 6),
                      Text('📅 $_selectedDate • $_selectedTimeSlot', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                      Text('📍 ${_addressController.text}', style: const TextStyle(fontSize: 12, color: AppColors.textMedium)),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),

        // Continue Button
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () => _goToStep(7), // Advance to Step 8 (Terms & Conditions)
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('Continue', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  SizedBox(width: 8),
                  Icon(Icons.arrow_forward_rounded, size: 18),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildPaymentOptionTile({
    required String key,
    required String title,
    required String subtitle,
    required String badge,
    required Widget content,
  }) {
    final isSelected = _selectedPaymentOption == key;

    return InkWell(
      onTap: () {
        setState(() {
          _selectedPaymentOption = key;
        });
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFF0FDF4) : Colors.white,
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.border,
            width: isSelected ? 2 : 1,
          ),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  isSelected ? Icons.radio_button_checked_rounded : Icons.radio_button_off_rounded,
                  color: isSelected ? AppColors.primary : AppColors.textLight,
                  size: 22,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.textDark)),
                      Text(subtitle, style: const TextStyle(fontSize: 11, color: AppColors.textMedium)),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    badge,
                    style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: AppColors.primary),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Padding(
              padding: const EdgeInsets.only(left: 32),
              child: content,
            ),
          ],
        ),
      ),
    );
  }

  // ==========================================
  // SCREEN 8: Terms & Conditions (Accept & Book)
  // ==========================================
  Widget _buildScreen8Terms() {
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Terms & Conditions',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.textDark),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Please review and agree to our clinical policies before booking:',
                  style: TextStyle(fontSize: 13, color: AppColors.textMedium),
                ),
                const SizedBox(height: 16),

                // 4 Policy Cards (Phone 8 in diagram)
                _buildPolicyExpandableTile(
                  key: 'terms',
                  icon: Icons.description_rounded,
                  title: 'Terms & Conditions',
                  content:
                      '1. All physiotherapy sessions are conducted by licensed BPT/MPT physiotherapists.\n2. Patients must provide true clinical medical history and previous diagnosis documents.\n3. The therapist reserves the right to modify exercise intensity based on clinical vitals.',
                ),
                const SizedBox(height: 10),
                _buildPolicyExpandableTile(
                  key: 'service',
                  icon: Icons.verified_user_rounded,
                  title: 'Service Policy',
                  content:
                      '1. Therapist will arrive within the selected time window (±15 mins).\n2. Sanitized certified electrotherapy modalities will be brought directly to your home.\n3. A responsible family member or attendant should be present during home sessions.',
                ),
                const SizedBox(height: 10),
                _buildPolicyExpandableTile(
                  key: 'cancellation',
                  icon: Icons.currency_exchange_rounded,
                  title: 'Cancellation & Refund',
                  content:
                      '1. Free cancellation or rescheduling up to 2 hours before the scheduled appointment slot.\n2. If canceled within 2 hours, a nominal visit fee of ₹150 applies.\n3. Unutilized package sessions are refundable on a pro-rata basis.',
                ),
                const SizedBox(height: 10),
                _buildPolicyExpandableTile(
                  key: 'privacy',
                  icon: Icons.lock_outline_rounded,
                  title: 'Privacy Policy',
                  content:
                      '1. Patient health records and diagnostic reports are strictly confidential under HIPAA & Indian Digital Health guidelines.\n2. Data is never shared with third parties without patient authorization.',
                ),
                const SizedBox(height: 20),

                // Agreement Checkbox (Phone 8 in diagram)
                InkWell(
                  onTap: () {
                    setState(() {
                      _agreedToTerms = !_agreedToTerms;
                    });
                  },
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: _agreedToTerms ? const Color(0xFFF0FDF4) : Colors.white,
                      border: Border.all(color: _agreedToTerms ? AppColors.primary : AppColors.border),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Checkbox(
                          value: _agreedToTerms,
                          activeColor: AppColors.primary,
                          onChanged: (val) {
                            setState(() {
                              _agreedToTerms = val ?? false;
                            });
                          },
                        ),
                        const SizedBox(width: 8),
                        const Expanded(
                          child: Text(
                            'I have read and agree to the Terms & Conditions and all applicable policies.',
                            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textDark, height: 1.3),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),

        // Confirm Booking CTA Button
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _agreedToTerms ? _confirmBookingAction : null,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                disabledBackgroundColor: Colors.grey.shade300,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('Confirm Booking', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  SizedBox(width: 8),
                  Icon(Icons.check_circle_rounded, size: 20),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildPolicyExpandableTile({
    required String key,
    required IconData icon,
    required String title,
    required String content,
  }) {
    final isExpanded = _policyExpanded[key] ?? false;

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        children: [
          InkWell(
            onTap: () {
              setState(() {
                _policyExpanded[key] = !isExpanded;
              });
            },
            borderRadius: BorderRadius.circular(14),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Icon(icon, color: AppColors.primary, size: 20),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      title,
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.textDark),
                    ),
                  ),
                  Icon(
                    isExpanded ? Icons.keyboard_arrow_up_rounded : Icons.keyboard_arrow_down_rounded,
                    color: AppColors.textMedium,
                  ),
                ],
              ),
            ),
          ),
          if (isExpanded) ...[
            const Divider(height: 1),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Text(
                content,
                style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.45),
              ),
            ),
          ],
        ],
      ),
    );
  }

  // ==========================================
  // SCREEN 9: Booking Confirmed (With Tracking)
  // ==========================================
  Widget _buildScreen9Confirmed() {
    return SingleChildScrollView(
      physics: const BouncingScrollPhysics(),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const SizedBox(height: 16),
          // Success animated badge
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: const Color(0xFFDCFCE7),
              shape: BoxShape.circle,
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.2),
                  blurRadius: 20,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: const Icon(Icons.check_circle_rounded, color: AppColors.primary, size: 64),
          ),
          const SizedBox(height: 16),
          const Text(
            'Booking Confirmed!',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.textDark),
          ),
          const SizedBox(height: 4),
          Text(
            'Booking ID: $_confirmedBookingId',
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
          ),
          const SizedBox(height: 24),

          // Summary Card (Phone 9 in diagram)
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.mintBackground,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.mintBorder),
            ),
            child: Column(
              children: [
                _buildConfirmedRow('Service', 'Physiotherapy'),
                _buildConfirmedRow('Problem', _selectedProblem.name),
                _buildConfirmedRow('Package', _isCustomPackage ? '$_customSessions Sessions Plan' : _selectedPackage.title),
                _buildConfirmedRow('Scheduled Slot', '$_selectedDate ($_selectedTimeSlot)'),
                const Divider(height: 20),
                _buildConfirmedRow('Total Amount', '₹${_lastTotal.toInt()}', isBold: true),
                _buildConfirmedRow('Paid Amount', '₹${_lastPaid.toInt()}', valueColor: AppColors.success, isBold: true),
                _buildConfirmedRow('Remaining Due', '₹${_lastRemaining.toInt()}', valueColor: _lastRemaining > 0 ? const Color(0xFFD97706) : AppColors.textMedium, isBold: true),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Action Buttons (Phone 9 in diagram)
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: () {
                if (_confirmedBooking != null) {
                  Navigator.of(context).pushReplacement(
                    MaterialPageRoute(
                      builder: (_) => ConfirmationScreen(booking: _confirmedBooking!),
                    ),
                  );
                } else {
                  Navigator.of(context).pop();
                }
              },
              icon: const Icon(Icons.location_on_rounded),
              label: const Text('Track Appointment', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.textDark,
                side: const BorderSide(color: AppColors.border),
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              child: const Text('View Full Details / Return Home', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  Widget _buildConfirmedRow(String label, String value, {bool isBold = false, Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textMedium)),
          Text(
            value,
            style: TextStyle(
              fontSize: 13,
              fontWeight: isBold ? FontWeight.bold : FontWeight.w500,
              color: valueColor ?? AppColors.textDark,
            ),
          ),
        ],
      ),
    );
  }
}
