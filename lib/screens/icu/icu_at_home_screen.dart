import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';

class IcuAtHomeScreen extends StatefulWidget {
  final String? initialCareTier;

  const IcuAtHomeScreen({super.key, this.initialCareTier});

  @override
  State<IcuAtHomeScreen> createState() => _IcuAtHomeScreenState();
}

class _IcuAtHomeScreenState extends State<IcuAtHomeScreen> {
  int _selectedTierIndex = 0;
  String _selectedNurseShift = '24 Hours Residential Nurse';
  DateTime _assessmentDate = DateTime.now().add(const Duration(days: 1));

  final _formKey = GlobalKey<FormState>();
  final TextEditingController _nameController = TextEditingController(text: 'Aditya Dodiya');
  final TextEditingController _ageController = TextEditingController(text: '68');
  final TextEditingController _phoneController = TextEditingController(text: '+91 98765 43210');
  final TextEditingController _addressController = TextEditingController(text: 'B-402, Shivalik Heights, SG Highway');
  final TextEditingController _diagnosisController = TextEditingController(text: 'Post-stroke recovery, tracheostomy care');
  String _gender = 'Male';

  // Selected equipment needs
  final Map<String, bool> _equipmentChecklist = {
    'ICU Ventilator (Invasive/BiPAP)': true,
    'Multipara Cardiac Monitor (5-Para)': true,
    'Medical Oxygen Concentrator (10L)': true,
    'Electric Suction Machine': true,
    'Motorized 5-Function Hospital Bed': true,
    'Syringe & Infusion Pump': false,
    'DVT Compression Pump': false,
    'Alpha Air Mattress (Anti-Bedsore)': true,
  };

  final List<Map<String, dynamic>> _careTiers = [
    {
      'title': 'Basic ICU Care',
      'price': 1999.0,
      'unit': '/ day',
      'subtitle': 'Vital monitoring, oxygen support & daily tele-ICU',
      'icon': Icons.monitor_heart_rounded,
      'features': [
        '5-Parameter cardiac monitor',
        'Oxygen cylinder / concentrator support',
        '12h Dedicated nurse shift',
        'Daily intensivist tele-rounds',
      ],
    },
    {
      'title': 'Critical Care',
      'price': 3499.0,
      'unit': '/ day',
      'subtitle': 'Full critical nursing, infusion pumps & doctor supervision',
      'icon': Icons.healing_rounded,
      'features': [
        'Motorized 5-function hospital bed & air mattress',
        '24x7 ICU certified nursing caregiver',
        'Emergency medication & suction apparatus',
        'Senior doctor home assessment rounds',
      ],
    },
    {
      'title': 'Ventilator Support',
      'price': 4999.0,
      'unit': '/ day',
      'subtitle': 'Invasive/Non-invasive ventilator with respiratory therapy',
      'icon': Icons.air_rounded,
      'features': [
        'Hospital grade ventilator (Philips/Hamilton)',
        'Tracheostomy & ABG blood gas monitoring',
        '24 Hours specialized critical care nurse',
        'Biomedical engineer 24/7 on call for machines',
      ],
    },
    {
      'title': 'Post-ICU Recovery',
      'price': 2499.0,
      'unit': '/ day',
      'subtitle': 'Step-down rehabilitation for recovering hospital patients',
      'icon': Icons.accessibility_new_rounded,
      'features': [
        'Gradual ventilator/oxygen weaning plan',
        'Physiotherapy and mobility rehabilitation',
        'Dietician & clinical nutrition support',
        'Medication administration & vitals charting',
      ],
    },
    {
      'title': 'Palliative Care',
      'price': 2199.0,
      'unit': '/ day',
      'subtitle': 'Compassionate symptom & pain relief at home',
      'icon': Icons.favorite_rounded,
      'features': [
        'Pain management & palliative nursing care',
        'Emotional and family counseling support',
        'Comfort care & pressure ulcer management',
        'On-call physician consultation',
      ],
    },
  ];

  final List<Map<String, String>> _faqs = [
    {
      'q': 'How quickly can the ICU setup be installed at home?',
      'a': 'Our biomedical team delivers and installs all hospital-grade ICU equipment within 4 to 6 hours of clinical approval in your city.',
    },
    {
      'q': 'What qualifications do the ICU nurses have?',
      'a': 'All Dr Jhatka Medicare ICU nurses are GNM or B.Sc Nursing certified with minimum 2+ years of hospital ICU or critical care experience, trained in BLS/ACLS.',
    },
    {
      'q': 'How does doctor supervision work?',
      'a': 'A senior MD critical care specialist reviews patient vitals twice daily via our tele-ICU dashboard and visits in person for clinical assessments.',
    },
    {
      'q': 'What happens during a power outage?',
      'a': 'Every critical device (ventilators, monitors, suction pumps) comes with heavy-duty internal battery backups and dedicated power inverter support.',
    },
    {
      'q': 'What is the starting price on drjhatka.com?',
      'a': 'Our basic ICU care starts at ₹1,999/day. A finalized custom quotation is prepared transparently after our intensivist evaluates the patient condition.',
    },
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _ageController.dispose();
    _phoneController.dispose();
    _addressController.dispose();
    _diagnosisController.dispose();
    super.dispose();
  }

  void _onBookAssessment() {
    if (!_formKey.currentState!.validate()) return;

    final tier = _careTiers[_selectedTierIndex];
    final selectedCity = context.read<LocationProvider>().selectedCity;

    final newBooking = BookingModel(
      id: 'ICU${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
      serviceName: 'ICU at Home - ${tier['title']}',
      serviceImage: AppAssets.icuPromo,
      packageTitle: 'Clinical Home Assessment & Machine Setup (${tier['title']})',
      quantity: 1,
      amountPaid: tier['price'] as double,
      bookingDate: DateTime.now(),
      scheduledDate: _assessmentDate,
      scheduledTime: '11:00 AM (Assessment Visit)',
      patientName: _nameController.text.trim(),
      patientAge: _ageController.text.trim(),
      patientGender: _gender,
      patientPhone: _phoneController.text.trim(),
      address: _addressController.text.trim(),
      city: selectedCity,
      paymentMethod: 'Pay on Assessment / UPI',
      status: 'Partner Assigned',
      partnerName: 'Dr. Vivek Mehra (Critical Care Specialist)',
      partnerPhone: '+91 98765 22334',
      partnerRole: 'Intensivist & Biomedical Head',
      partnerEta: 'Scheduled for tomorrow',
    );

    context.read<BookingProvider>().addBooking(newBooking);

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ConfirmationScreen(booking: newBooking),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeTier = _careTiers[_selectedTierIndex];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'ICU at Home',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textDark,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_rounded, color: AppColors.primaryDark),
            tooltip: 'Share ICU at Home Service',
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Dr Jhatka Medicare ICU at Home link copied: https://www.drjhatka.com/services/icu-at-home')),
              );
            },
          ),
        ],
      ),
      body: SafeArea(
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            padding: const EdgeInsets.only(bottom: 120),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 1. ORIGINAL IMAGE 2 BANNER
                Container(
                  width: double.infinity,
                  margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(18),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.primaryDark.withValues(alpha: 0.12),
                        blurRadius: 14,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: AspectRatio(
                      aspectRatio: 16 / 9,
                      child: Image.asset(
                        AppAssets.icuPromo,
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) => Container(
                          color: AppColors.mintBackground,
                          child: const Center(
                            child: Icon(Icons.bedroom_child_rounded, size: 60, color: AppColors.primaryDark),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),

                // Pricing Highlight Strip
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.mintBorder),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: const [
                            Text('Transparent Website Pricing', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                            Text(
                              'Starts at ₹1,999 / day',
                              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      ElevatedButton(
                        onPressed: () {
                          // Scroll down to assessment form
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Fill the assessment form below to schedule clinical evaluation.')),
                          );
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primaryDark,
                          foregroundColor: Colors.white,
                          minimumSize: Size.zero,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                        ),
                        child: const Text('Book Assessment', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                      ),
                    ],
                  ),
                ),

                // 2. ABOUT ICU AT HOME
                const Padding(
                  padding: EdgeInsets.fromLTRB(16, 16, 16, 8),
                  child: Text(
                    'About ICU at Home',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Dr Jhatka Medicare brings hospital-grade critical care infrastructure right into the warmth of your home. Patients recover faster surrounded by family, with near-zero risk of hospital-acquired infections (HAIs) and up to 70% lower costs than hospital ICU admissions.',
                    style: TextStyle(fontSize: 13, color: AppColors.textMedium, height: 1.5),
                  ),
                ),

                const SizedBox(height: 16),

                // 3. WHO NEEDS ICU AT HOME
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Who Needs ICU at Home?',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: const [
                      _ConditionPill(label: 'Tracheostomy Care', icon: Icons.air_rounded),
                      _ConditionPill(label: 'Ventilator Dependent', icon: Icons.precision_manufacturing_rounded),
                      _ConditionPill(label: 'Stroke & Paralysis', icon: Icons.accessibility_rounded),
                      _ConditionPill(label: 'Post-Cardiac Surgery', icon: Icons.favorite_rounded),
                      _ConditionPill(label: 'Coma / Semi-Coma', icon: Icons.bed_rounded),
                      _ConditionPill(label: 'Elderly Critical Care', icon: Icons.elderly_rounded),
                      _ConditionPill(label: 'Oncology Palliative', icon: Icons.shield_rounded),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // 4. CARE TIERS SELECTION
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Select ICU Care Tier',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 8),
                SizedBox(
                  height: 170,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                    itemCount: _careTiers.length,
                    separatorBuilder: (context, index) => const SizedBox(width: 12),
                    itemBuilder: (context, index) {
                      final tier = _careTiers[index];
                      final isSelected = _selectedTierIndex == index;

                      return GestureDetector(
                        onTap: () => setState(() => _selectedTierIndex = index),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          width: 220,
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: isSelected ? AppColors.mintBackground : Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isSelected ? AppColors.primaryDark : AppColors.border,
                              width: isSelected ? 2 : 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: isSelected ? AppColors.primaryDark.withValues(alpha: 0.1) : Colors.black.withValues(alpha: 0.03),
                                blurRadius: 8,
                                offset: const Offset(0, 3),
                              ),
                            ],
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  CircleAvatar(
                                    radius: 18,
                                    backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg,
                                    child: Icon(tier['icon'] as IconData, size: 20, color: isSelected ? Colors.white : AppColors.primaryDark),
                                  ),
                                  Text(
                                    '₹${(tier['price'] as double).toInt()}${tier['unit']}',
                                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                                  ),
                                ],
                              ),
                              Text(tier['title'].toString(), style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                              Text(
                                tier['subtitle'].toString(),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),

                // Active Tier Feature List
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'What is included in ${activeTier['title']}:',
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textDark),
                      ),
                      const SizedBox(height: 8),
                      ...(activeTier['features'] as List<String>).map(
                        (f) => Padding(
                          padding: const EdgeInsets.symmetric(vertical: 3),
                          child: Row(
                            children: [
                              const Icon(Icons.check_circle_rounded, size: 16, color: AppColors.primaryDark),
                              const SizedBox(width: 8),
                              Expanded(child: Text(f, style: const TextStyle(fontSize: 12, color: AppColors.textDark))),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 16),

                // 5. ICU EQUIPMENT CHECKLIST
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Hospital-Grade ICU Equipment Checklist',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  child: const Text('Select equipment required for your home setup:', style: TextStyle(fontSize: 12, color: AppColors.textMedium)),
                ),
                ..._equipmentChecklist.keys.map((eq) {
                  return CheckboxListTile(
                    title: Text(eq, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                    value: _equipmentChecklist[eq],
                    activeColor: AppColors.primaryDark,
                    dense: true,
                    onChanged: (val) {
                      setState(() => _equipmentChecklist[eq] = val ?? false);
                    },
                  );
                }),

                const SizedBox(height: 16),

                // 6. HOW IT WORKS (4 STEPS)
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'How ICU at Home Works',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 10),
                const _StepItem(step: '1', title: 'Clinical Assessment', desc: 'Our intensivist reviews medical records and evaluates home setup readiness.'),
                const _StepItem(step: '2', title: 'Equipment Setup (4-6 Hours)', desc: 'Biomedical engineers transport and install all ICU devices, bed & power backup.'),
                const _StepItem(step: '3', title: 'Deployment of ICU Team', desc: 'Critical care trained nurse takes charge with sterile protocols and chart monitoring.'),
                const _StepItem(step: '4', title: '24/7 Monitoring & Rounds', desc: 'Continuous vital streaming to tele-ICU command with daily specialist doctor visits.'),

                const SizedBox(height: 20),

                // 7. BOOK ICU ASSESSMENT FORM
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 16),
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppColors.mintBorder, width: 1.5),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.primaryDark.withValues(alpha: 0.05),
                        blurRadius: 10,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: const BoxDecoration(
                              color: AppColors.mintIconBg,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.assignment_rounded, color: AppColors.primaryDark, size: 20),
                          ),
                          const SizedBox(width: 10),
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Book Home ICU Assessment', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                                Text('Doctor visit & technical feasibility check', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const Divider(height: 24, color: AppColors.mintBorder),

                      TextFormField(
                        controller: _nameController,
                        decoration: InputDecoration(
                          labelText: 'Patient Full Name',
                          prefixIcon: const Icon(Icons.person_outline_rounded),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: TextFormField(
                              controller: _ageController,
                              keyboardType: TextInputType.number,
                              decoration: InputDecoration(
                                labelText: 'Age',
                                prefixIcon: const Icon(Icons.cake_outlined),
                                border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                              ),
                              validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: DropdownButtonFormField<String>(
                              isExpanded: true,
                              initialValue: _gender,
                              decoration: InputDecoration(
                                labelText: 'Gender',
                                border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                              ),
                              items: const [
                                DropdownMenuItem(value: 'Male', child: Text('Male')),
                                DropdownMenuItem(value: 'Female', child: Text('Female')),
                                DropdownMenuItem(value: 'Other', child: Text('Other')),
                              ],
                              onChanged: (val) {
                                if (val != null) setState(() => _gender = val);
                              },
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      TextFormField(
                        controller: _phoneController,
                        keyboardType: TextInputType.phone,
                        decoration: InputDecoration(
                          labelText: 'Contact Phone Number',
                          prefixIcon: const Icon(Icons.phone_rounded),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                      ),
                      const SizedBox(height: 12),
                      TextFormField(
                        controller: _diagnosisController,
                        decoration: InputDecoration(
                          labelText: 'Patient Medical Condition / Diagnosis',
                          prefixIcon: const Icon(Icons.medical_information_outlined),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                      ),
                      const SizedBox(height: 12),
                      DropdownButtonFormField<String>(
                        isExpanded: true,
                        initialValue: _selectedNurseShift,
                        decoration: InputDecoration(
                          labelText: 'Nursing Shift Required',
                          prefixIcon: const Icon(Icons.access_time_rounded),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        items: const [
                          DropdownMenuItem(value: '12 Hours Day Shift', child: Text('12 Hours Day Shift')),
                          DropdownMenuItem(value: '12 Hours Night Shift', child: Text('12 Hours Night Shift')),
                          DropdownMenuItem(value: '24 Hours Residential Nurse', child: Text('24 Hours Residential Nurse')),
                        ],
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedNurseShift = val);
                        },
                      ),
                      const SizedBox(height: 12),
                      TextFormField(
                        controller: _addressController,
                        decoration: InputDecoration(
                          labelText: 'Home Installation Address',
                          prefixIcon: const Icon(Icons.home_outlined),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                      ),
                      const SizedBox(height: 12),
                      OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showDatePicker(
                            context: context,
                            initialDate: _assessmentDate,
                            firstDate: DateTime.now(),
                            lastDate: DateTime.now().add(const Duration(days: 30)),
                          );
                          if (picked != null) setState(() => _assessmentDate = picked);
                        },
                        icon: const Icon(Icons.calendar_today_rounded, size: 18),
                        label: Text('Assessment Date: ${DateFormat('dd MMM yyyy').format(_assessmentDate)}'),
                        style: OutlinedButton.styleFrom(
                          minimumSize: const Size(double.infinity, 50),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // 8. FAQS (COLLAPSIBLE)
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Frequently Asked Questions',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 6),
                ..._faqs.map((faq) => ExpansionTile(
                      title: Text(faq['q']!, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
                      children: [
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                          child: Text(faq['a']!, style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.4)),
                        ),
                      ],
                    )),

                const SizedBox(height: 10),

                // Official website note
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.info_outline_rounded, size: 20, color: AppColors.textMedium),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Verified Dr Jhatka Medicare ICU Service. Official pricing starts at ₹1,999/day: https://www.drjhatka.com/services/icu-at-home',
                          style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.08),
              blurRadius: 10,
              offset: const Offset(0, -3),
            ),
          ],
        ),
        child: SafeArea(
          child: Row(
            children: [
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Selected Care Plan', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                    FittedBox(
                      alignment: Alignment.centerLeft,
                      fit: BoxFit.scaleDown,
                      child: Row(
                        children: [
                          Text(
                            '₹${(activeTier['price'] as double).toInt()}',
                            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                          ),
                          Text(
                            activeTier['unit'].toString(),
                            style: const TextStyle(fontSize: 11, color: AppColors.textLight),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              ElevatedButton.icon(
                onPressed: _onBookAssessment,
                icon: const Icon(Icons.calendar_month_rounded, size: 18),
                label: const Text('Book ICU Setup', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primaryDark,
                  foregroundColor: Colors.white,
                  minimumSize: Size.zero,
                  padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                  elevation: 0,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ConditionPill extends StatelessWidget {
  final String label;
  final IconData icon;

  const _ConditionPill({required this.label, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppColors.mintBackground,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.mintBorder),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: AppColors.primaryDark),
          const SizedBox(width: 6),
          Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryDark)),
        ],
      ),
    );
  }
}

class _StepItem extends StatelessWidget {
  final String step;
  final String title;
  final String desc;

  const _StepItem({required this.step, required this.title, required this.desc});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 14,
            backgroundColor: AppColors.primaryDark,
            child: Text(step, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textDark)),
                const SizedBox(height: 2),
                Text(desc, style: const TextStyle(fontSize: 11, color: AppColors.textMedium)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
