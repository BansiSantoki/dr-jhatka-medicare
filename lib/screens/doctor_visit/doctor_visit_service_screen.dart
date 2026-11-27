import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';

class DoctorVisitServiceScreen extends StatefulWidget {
  final String? initialOption;

  const DoctorVisitServiceScreen({super.key, this.initialOption});

  @override
  State<DoctorVisitServiceScreen> createState() => _DoctorVisitServiceScreenState();
}

class _DoctorVisitServiceScreenState extends State<DoctorVisitServiceScreen> {
  final _formKey = GlobalKey<FormState>();

  int _selectedOptionIndex = 0;
  String _selectedDate = 'Today';
  String _selectedTimeSlot = 'Morning (09:00 AM - 12:00 PM)';
  String _gender = 'Male';

  final TextEditingController _nameController = TextEditingController(text: 'Ramesh Sharma');
  final TextEditingController _ageController = TextEditingController(text: '48');
  final TextEditingController _phoneController = TextEditingController(text: '9876543210');
  final TextEditingController _symptomsController = TextEditingController(text: 'Fever, cough & body ache since 2 days');
  final TextEditingController _addressController = TextEditingController(text: 'Flat 402, Sunshine Heights, Gomti Nagar');
  final TextEditingController _landmarkController = TextEditingController(text: 'Near City Mall, Lucknow');

  final List<Map<String, dynamic>> _consultationOptions = [
    {
      'title': 'General Physician Visit',
      'tagline': 'MBBS / Senior Resident',
      'price': 999,
      'originalPrice': 1299,
      'description': 'Comprehensive home checkup, vital signs monitoring, physical examination, and official digital prescription.',
      'badge': 'MOST POPULAR',
      'features': [
        'Complete physical checkup & history evaluation',
        'Vitals check: BP, Pulse, SpO2, Blood Sugar & Temp',
        'Digital prescription on app + WhatsApp slip',
        'Guidance on diet, precautions & sample lab tests',
      ],
    },
    {
      'title': 'Specialist / MD Visit',
      'tagline': 'MD General Medicine / Diabetology',
      'price': 1499,
      'originalPrice': 1899,
      'description': 'Senior specialist home consultation for chronic disorders, geriatric care, cardiac follow-up, or second opinions.',
      'badge': 'EXPERT CARE',
      'features': [
        'Detailed 40-50 min unhurried consultation',
        'Specialized management for Diabetes & Hypertension',
        'Comprehensive medicine review & optimization',
        '7-day free WhatsApp follow-up support',
      ],
    },
    {
      'title': 'Urgent / Emergency Visit',
      'tagline': 'Rapid 30-45 min Doorstep Dispatch',
      'price': 1799,
      'originalPrice': 2199,
      'description': 'Priority home medical emergency dispatch for acute illness, severe pain, breathing distress or sudden weakness.',
      'badge': 'PRIORITY DISPATCH',
      'features': [
        'Priority doctor allocation in Lucknow & nearby',
        'Acute symptom stabilization at home',
        'Emergency injection / IV support if indicated',
        'Immediate hospital admission transfer coordination',
      ],
    },
    {
      'title': 'Online Video Consultation',
      'tagline': 'Instant 15-20 min Telehealth',
      'price': 199,
      'originalPrice': 399,
      'description': 'Quick remote consultation with a verified medical doctor over WhatsApp Video or Google Meet from anywhere.',
      'badge': 'ECONOMICAL',
      'features': [
        'Connect in 15 minutes from anywhere',
        'Instant digital prescription sent to your phone',
        'Ideal for mild fevers, skin rash & follow-up',
        'Save travel time & consultation fee',
      ],
    },
  ];

  final List<String> _dateOptions = ['Today', 'Tomorrow', 'Day After Tomorrow'];
  final List<String> _timeSlots = [
    'Morning (09:00 AM - 12:00 PM)',
    'Afternoon (01:00 PM - 04:00 PM)',
    'Evening (05:00 PM - 08:00 PM)',
    'Night / Immediate Urgent',
  ];

  @override
  void initState() {
    super.initState();
    if (widget.initialOption != null) {
      final index = _consultationOptions.indexWhere(
        (o) => (o['title'] as String).toLowerCase().contains(widget.initialOption!.toLowerCase()),
      );
      if (index >= 0) _selectedOptionIndex = index;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _ageController.dispose();
    _phoneController.dispose();
    _symptomsController.dispose();
    _addressController.dispose();
    _landmarkController.dispose();
    super.dispose();
  }

  void _showHelplineModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.support_agent_rounded, color: AppColors.primaryDark, size: 28),
                ),
                const SizedBox(width: 14),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Dr Jhatka Medicare Helpline',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '24x7 Doctor Home Visit Support',
                        style: TextStyle(fontSize: 12, color: AppColors.textMedium),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            ListTile(
              leading: const CircleAvatar(
                backgroundColor: Color(0xFFE8F5E9),
                child: Icon(Icons.phone_in_talk_rounded, color: Color(0xFF2E7D32)),
              ),
              title: const Text('Call Doctor Helpline', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: const Text('+91 8874744756 (Lucknow HQ)'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () {
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Dialing Doctor Helpline: +91 8874744756...')),
                );
              },
            ),
            const Divider(),
            ListTile(
              leading: const CircleAvatar(
                backgroundColor: Color(0xFFE0F2F1),
                child: Icon(Icons.chat_bubble_rounded, color: Color(0xFF00796B)),
              ),
              title: const Text('WhatsApp Consultation', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: const Text('Chat with Dr Jhatka Support desk'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () {
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Opening WhatsApp Desk: +91 8874744756...')),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  void _onBookDoctorVisit() {
    if (!_formKey.currentState!.validate()) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please fill all required patient and address fields.'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    final selected = _consultationOptions[_selectedOptionIndex];
    final bookingId = 'DJM-DOC-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}';

    final booking = BookingModel(
      id: bookingId,
      serviceName: 'Doctor Visit: ${selected['title']}',
      serviceImage: AppAssets.doctorVisitPromo,
      packageTitle: selected['title'] as String,
      quantity: 1,
      amountPaid: (selected['price'] as int).toDouble(),
      bookingDate: DateTime.now(),
      scheduledDate: _selectedDate == 'Today'
          ? DateTime.now()
          : (_selectedDate == 'Tomorrow'
              ? DateTime.now().add(const Duration(days: 1))
              : DateTime.now().add(const Duration(days: 2))),
      scheduledTime: _selectedTimeSlot,
      patientName: _nameController.text.trim(),
      patientAge: _ageController.text.trim(),
      patientGender: _gender,
      patientPhone: _phoneController.text.trim(),
      address: '${_addressController.text.trim()}, ${_landmarkController.text.trim()} (Symptoms: ${_symptomsController.text.trim()})',
      city: 'Lucknow',
      paymentMethod: 'Pay After Home Visit',
      status: 'Confirmed',
      partnerName: 'Dr. Vivek Srivastava, MD',
      partnerPhone: '+91 8874744756',
      partnerRole: 'Visiting Physician',
      partnerEta: 'Confirmed for $_selectedDate ($_selectedTimeSlot)',
    );

    context.read<BookingProvider>().addBooking(booking);

    Navigator.of(context).pushReplacement(
      MaterialPageRoute(
        builder: (_) => ConfirmationScreen(booking: booking),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeOption = _consultationOptions[_selectedOptionIndex];
    final currentPrice = activeOption['price'] as int;
    final originalPrice = activeOption['originalPrice'] as int;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text('Doctor Visit at Home'),
        actions: [
          IconButton(
            tooltip: 'Call Support',
            icon: const Icon(Icons.phone_in_talk_rounded, color: AppColors.primaryDark),
            onPressed: () => _showHelplineModal(context),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.only(bottom: 120),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 1. ORIGINAL PROMOTIONAL BANNER (IMAGE 1: img5.jpeg)
            Stack(
              children: [
                ClipRRect(
                  child: Image.asset(
                    AppAssets.doctorVisitPromo,
                    width: double.infinity,
                    height: 195,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) => Container(
                      height: 195,
                      color: AppColors.primaryDark,
                      alignment: Alignment.center,
                      child: const Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.medical_services_rounded, size: 50, color: Colors.white),
                          SizedBox(height: 8),
                          Text('Doctor Visit at Home', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                  ),
                ),
                Positioned(
                  bottom: 10,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.65),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.verified_rounded, size: 14, color: AppColors.mintIconBg),
                        SizedBox(width: 4),
                        Text(
                          'Verified MBBS/MD Doctors',
                          style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 16),

            // 2. HIGHLIGHT PILLS (Experienced Doctors, Home Consultation, Personalized Care, Diagnosis & Treatment)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
                decoration: BoxDecoration(
                  color: AppColors.mintBackground,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.mintBorder),
                ),
                child: Row(
                  children: [
                    _buildPillItem(Icons.medical_services_rounded, 'Experienced\nDoctors'),
                    _buildPillDivider(),
                    _buildPillItem(Icons.home_work_rounded, 'Home\nConsultation'),
                    _buildPillDivider(),
                    _buildPillItem(Icons.volunteer_activism_rounded, 'Personalized\nCare'),
                    _buildPillDivider(),
                    _buildPillItem(Icons.biotech_rounded, 'Diagnosis &\nTreatment'),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 20),

            // 3. ABOUT SERVICE DESCRIPTION
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'About Doctor Visit at Home',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Avoid stressful commutes, clinic queues, and hospital exposure. Dr Jhatka Medicare connects you with qualified, government-registered MBBS and MD physicians who visit your doorstep for an unhurried, attentive consultation with complete vitals assessment and clinical care.',
                    style: TextStyle(fontSize: 13, color: AppColors.textMedium, height: 1.5),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // 4. AVAILABLE CONSULTATION OPTIONS
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Expanded(
                    child: Text(
                      'Available Consultation Options',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFFE8F5E9),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Text(
                      'Website Pricing',
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryDark),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 10),

            // Option Cards
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: _consultationOptions.length,
              separatorBuilder: (context, index) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final opt = _consultationOptions[index];
                final isSelected = _selectedOptionIndex == index;

                return GestureDetector(
                  onTap: () => setState(() => _selectedOptionIndex = index),
                  child: Container(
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
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: isSelected ? AppColors.primaryDark : const Color(0xFFE8F5E9),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Icon(
                                isSelected ? Icons.check_circle_rounded : Icons.medical_information_rounded,
                                color: isSelected ? Colors.white : AppColors.primaryDark,
                                size: 20,
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Flexible(
                                        child: Text(
                                          opt['title'] as String,
                                          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                        decoration: BoxDecoration(
                                          color: AppColors.primaryDark,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: Text(
                                          opt['badge'] as String,
                                          style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold),
                                        ),
                                      ),
                                    ],
                                  ),
                                  Text(
                                    opt['tagline'] as String,
                                    style: const TextStyle(fontSize: 12, color: AppColors.textMedium),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  '₹${opt['price']}',
                                  style: const TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w900,
                                    color: AppColors.primaryDark,
                                  ),
                                ),
                                Text(
                                  '₹${opt['originalPrice']}',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: AppColors.textLight,
                                    decoration: TextDecoration.lineThrough,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(
                          opt['description'] as String,
                          style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.4),
                        ),
                        const SizedBox(height: 8),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: (opt['features'] as List<String>).map((feat) {
                            return Padding(
                              padding: const EdgeInsets.symmetric(vertical: 2),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.check_circle_outline_rounded, size: 14, color: AppColors.primaryDark),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      feat,
                                      style: const TextStyle(fontSize: 11, color: AppColors.textDark, height: 1.25),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),

            const SizedBox(height: 20),

            // 5. VERIFIED DOCTOR INFORMATION
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.verified_user_rounded, color: AppColors.primaryDark, size: 20),
                        SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            'Verified Doctor Standards (Website Policy)',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.textDark),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    _buildDoctorSpecRow(Icons.badge_outlined, 'NMC / State Medical Council Registered Doctors'),
                    _buildDoctorSpecRow(Icons.shield_outlined, 'Average Clinical Experience of 7+ Years'),
                    _buildDoctorSpecRow(Icons.health_and_safety_outlined, 'Equipped with Diagnostic Stethoscope, BP Monitor & Glucometer'),
                    _buildDoctorSpecRow(Icons.lock_clock_outlined, 'Unhurried 30-45 Minute Consultation at Home'),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 24),

            // 6. PATIENT DETAILS, ADDRESS, DATE & TIME SELECTION FORM
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Patient Details & Schedule Appointment',
                      style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: AppColors.textDark),
                    ),
                    const SizedBox(height: 14),

                    // Patient Name
                    TextFormField(
                      controller: _nameController,
                      decoration: InputDecoration(
                        labelText: 'Patient Full Name',
                        prefixIcon: const Icon(Icons.person_rounded),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Please enter patient name' : null,
                    ),
                    const SizedBox(height: 12),

                    // Age & Gender
                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _ageController,
                            keyboardType: TextInputType.number,
                            decoration: InputDecoration(
                              labelText: 'Age (Years)',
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

                    // Contact Phone
                    TextFormField(
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      decoration: InputDecoration(
                        labelText: 'Contact Phone Number',
                        prefixIcon: const Icon(Icons.phone_rounded),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      validator: (v) => v == null || v.trim().length < 10 ? 'Enter valid 10-digit number' : null,
                    ),
                    const SizedBox(height: 12),

                    // Symptoms
                    TextFormField(
                      controller: _symptomsController,
                      maxLines: 2,
                      decoration: InputDecoration(
                        labelText: 'Symptoms / Medical Problem',
                        prefixIcon: const Icon(Icons.medical_information_outlined),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Please describe current symptoms' : null,
                    ),
                    const SizedBox(height: 12),

                    // Address & Landmark
                    TextFormField(
                      controller: _addressController,
                      decoration: InputDecoration(
                        labelText: 'House / Flat No. & Street Address',
                        prefixIcon: const Icon(Icons.home_rounded),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Please enter address' : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _landmarkController,
                      decoration: InputDecoration(
                        labelText: 'Landmark / Area (e.g. Gomti Nagar, Lucknow)',
                        prefixIcon: const Icon(Icons.location_on_rounded),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Please enter landmark' : null,
                    ),

                    const SizedBox(height: 18),

                    // Schedule Date Selector
                    const Text('Select Visit Date', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: _dateOptions.map((date) {
                        final isSel = _selectedDate == date;
                        return ChoiceChip(
                          label: Text(date),
                          selected: isSel,
                          selectedColor: AppColors.primaryDark,
                          labelStyle: TextStyle(
                            color: isSel ? Colors.white : AppColors.textDark,
                            fontWeight: FontWeight.w700,
                          ),
                          onSelected: (val) {
                            if (val) setState(() => _selectedDate = date);
                          },
                        );
                      }).toList(),
                    ),

                    const SizedBox(height: 14),

                    // Time Slot Dropdown
                    const Text('Preferred Time Window', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      isExpanded: true,
                      initialValue: _selectedTimeSlot,
                      decoration: InputDecoration(
                        prefixIcon: const Icon(Icons.access_time_rounded),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      items: _timeSlots.map((slot) {
                        return DropdownMenuItem(value: slot, child: Text(slot, style: const TextStyle(fontSize: 13)));
                      }).toList(),
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedTimeSlot = val);
                      },
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.06),
                blurRadius: 10,
                offset: const Offset(0, -3),
              ),
            ],
          ),
          child: Row(
            children: [
              Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Consultation Fee', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                  Row(
                    children: [
                      Text(
                        '₹$currentPrice',
                        style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.primaryDark),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        '₹$originalPrice',
                        style: const TextStyle(fontSize: 13, color: AppColors.textLight, decoration: TextDecoration.lineThrough),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(width: 16),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _onBookDoctorVisit,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryDark,
                    foregroundColor: Colors.white,
                    minimumSize: const Size(0, 48),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const Icon(Icons.calendar_month_rounded, size: 20),
                  label: const Text('Book Doctor Visit', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPillItem(IconData icon, String label) {
    return Expanded(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: AppColors.primaryDark, size: 22),
          const SizedBox(height: 4),
          Text(
            label,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: AppColors.textDark, height: 1.2),
          ),
        ],
      ),
    );
  }

  Widget _buildPillDivider() {
    return Container(
      width: 1,
      height: 28,
      color: AppColors.mintBorder,
    );
  }

  Widget _buildDoctorSpecRow(IconData icon, String text) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: AppColors.primaryDark),
          const SizedBox(width: 8),
          Expanded(
            child: Text(text, style: const TextStyle(fontSize: 12, color: AppColors.textDark, height: 1.3)),
          ),
        ],
      ),
    );
  }
}
