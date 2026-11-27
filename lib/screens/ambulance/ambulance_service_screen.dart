import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/booking_model.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';

class AmbulanceServiceScreen extends StatefulWidget {
  final String? initialCategory;

  const AmbulanceServiceScreen({super.key, this.initialCategory});

  @override
  State<AmbulanceServiceScreen> createState() => _AmbulanceServiceScreenState();
}

class _AmbulanceServiceScreenState extends State<AmbulanceServiceScreen> {
  int _selectedCategoryIndex = 0;
  double _distanceKm = 5.0;
  bool _isImmediateEmergency = true;
  DateTime _scheduledDate = DateTime.now().add(const Duration(hours: 3));
  TimeOfDay _scheduledTime = const TimeOfDay(hour: 14, minute: 0);

  final _formKey = GlobalKey<FormState>();
  final TextEditingController _pickupController = TextEditingController(text: 'Current Location (Home)');
  final TextEditingController _dropController = TextEditingController(text: 'Apollo Hospital / Civil Hospital');
  final TextEditingController _nameController = TextEditingController(text: 'Aditya Dodiya');
  final TextEditingController _phoneController = TextEditingController(text: '+91 98765 43210');
  final TextEditingController _ageController = TextEditingController(text: '28');
  String _gender = 'Male';

  // Emergency requirement checkboxes
  bool _reqOxygen = true;
  bool _reqStretcher = true;
  bool _reqDoctor = false;
  bool _reqAc = true;

  final List<Map<String, dynamic>> _ambulanceTypes = [
    {
      'title': 'Normal Ambulance',
      'basePrice': 1199.0,
      'perKm': 25.0,
      'tag': 'Standard Transfer',
      'icon': Icons.airport_shuttle_rounded,
      'desc': 'Basic life support with foldable stretcher & first-aid essentials.',
      'idealFor': 'Non-critical transfers, routine admissions & discharge.',
      'eta': '10-15 Mins',
    },
    {
      'title': 'Oxygen Ambulance',
      'basePrice': 1699.0,
      'perKm': 35.0,
      'tag': 'Continuous O2 Flow',
      'icon': Icons.emergency_rounded,
      'desc': 'High-flow oxygen cylinders, pulse oximeter & paramedic support.',
      'idealFor': 'Respiratory distress, asthma, COPD & hypoxia emergencies.',
      'eta': '12-18 Mins',
    },
    {
      'title': 'Dead Body / Mortuary',
      'basePrice': 1799.0,
      'perKm': 35.0,
      'tag': 'Dignified Transit',
      'icon': Icons.local_shipping_rounded,
      'desc': 'Respectful deceased body transit with optional stainless freezer box.',
      'idealFor': 'Hospital to home & intercity deceased body transfer.',
      'eta': '15-20 Mins',
    },
    {
      'title': 'ICU / Ventilator Ambulance',
      'basePrice': 4999.0,
      'perKm': 60.0,
      'tag': 'Advanced Critical Care',
      'icon': Icons.health_and_safety_rounded,
      'desc': 'Mobile ICU with transport ventilator, multipara monitor & doctor.',
      'idealFor': 'Intubated patients, severe trauma, stroke & cardiac shifts.',
      'eta': '10-15 Mins',
    },
  ];

  @override
  void initState() {
    super.initState();
    if (widget.initialCategory != null) {
      final index = _ambulanceTypes.indexWhere(
        (t) => t['title'].toString().toLowerCase().contains(widget.initialCategory!.toLowerCase()),
      );
      if (index != -1) _selectedCategoryIndex = index;
    }
    _syncRequirementsForCategory(_selectedCategoryIndex);
  }

  void _syncRequirementsForCategory(int index) {
    if (index == 0) {
      _reqOxygen = false;
      _reqDoctor = false;
    } else if (index == 1) {
      _reqOxygen = true;
      _reqDoctor = false;
    } else if (index == 2) {
      _reqOxygen = false;
      _reqDoctor = false;
    } else if (index == 3) {
      _reqOxygen = true;
      _reqDoctor = true;
    }
  }

  @override
  void dispose() {
    _pickupController.dispose();
    _dropController.dispose();
    _nameController.dispose();
    _phoneController.dispose();
    _ageController.dispose();
    super.dispose();
  }

  double get _calculatedTotal {
    final type = _ambulanceTypes[_selectedCategoryIndex];
    final base = type['basePrice'] as double;
    final perKm = type['perKm'] as double;
    final extraKm = (_distanceKm > 5.0) ? (_distanceKm - 5.0) : 0.0;
    double total = base + (extraKm * perKm);
    if (_reqDoctor && _selectedCategoryIndex != 3) total += 999;
    return total;
  }

  void _onEmergencyCall() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.error.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.phone_in_talk_rounded, color: AppColors.error, size: 36),
            ),
            const SizedBox(height: 16),
            const Text(
              '24/7 Ambulance Emergency Helpline',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            const Text(
              'Our centralized emergency dispatch unit coordinates the nearest available ambulance immediately.',
              style: TextStyle(fontSize: 13, color: AppColors.textMedium),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 20),
            ListTile(
              leading: const Icon(Icons.call_rounded, color: AppColors.primaryDark),
              title: const Text('1800-889-2559 (Toll-Free Emergency)', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: const Text('Direct Hospital Dispatch & EMT Command'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Connecting to Emergency Command: 1800-889-2559')),
                );
              },
            ),
            ListTile(
              leading: const Icon(Icons.phone_iphone_rounded, color: AppColors.primaryDark),
              title: const Text('+91 98765 43210 (Direct Mobile Hotline)', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: const Text('Instant Driver Allocation Support'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Calling Ambulance Controller: +91 98765 43210')),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  void _onWhatsAppChat() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Opening Dr Jhatka Medicare WhatsApp Dispatch (+91 98765 43210)...'),
        backgroundColor: Color(0xFF25D366),
      ),
    );
  }

  void _onBookAmbulance() {
    if (!_formKey.currentState!.validate()) return;

    final selectedType = _ambulanceTypes[_selectedCategoryIndex];
    final selectedCity = context.read<LocationProvider>().selectedCity;
    final total = _calculatedTotal;

    final scheduledDateTime = _isImmediateEmergency
        ? DateTime.now()
        : DateTime(
            _scheduledDate.year,
            _scheduledDate.month,
            _scheduledDate.day,
            _scheduledTime.hour,
            _scheduledTime.minute,
          );

    final newBooking = BookingModel(
      id: 'AMB${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
      serviceName: '${selectedType['title']} (${_distanceKm.toInt()} km)',
      serviceImage: AppAssets.ambulancePromo,
      packageTitle: _isImmediateEmergency ? 'Immediate Dispatch (10-15 Min ETA)' : 'Scheduled Transfer',
      quantity: 1,
      amountPaid: total,
      bookingDate: DateTime.now(),
      scheduledDate: scheduledDateTime,
      scheduledTime: _isImmediateEmergency ? 'Immediate Emergency' : DateFormat('hh:mm a').format(scheduledDateTime),
      patientName: _nameController.text.trim(),
      patientAge: _ageController.text.trim(),
      patientGender: _gender,
      patientPhone: _phoneController.text.trim(),
      address: 'Pickup: ${_pickupController.text.trim()} -> Drop: ${_dropController.text.trim()}',
      city: selectedCity,
      paymentMethod: 'Pay at Ambulance / UPI',
      status: 'Partner Assigned',
      partnerName: 'Pilot Rakesh Yadav & Paramedic Team',
      partnerPhone: '+91 98765 11223',
      partnerRole: 'Emergency Medical Technician (EMT)',
      partnerEta: '10 Mins (Ambulance En-Route)',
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
    final activeType = _ambulanceTypes[_selectedCategoryIndex];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          '24/7 Ambulance Service',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textDark,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_rounded, color: AppColors.primaryDark),
            tooltip: 'Share Ambulance Service',
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Dr Jhatka Medicare Ambulance link copied: https://www.drjhatka.com/services/ambulance')),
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
                // 1. ORIGINAL IMAGE 1 BANNER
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
                        AppAssets.ambulancePromo,
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) => Container(
                          color: AppColors.mintBackground,
                          child: const Center(
                            child: Icon(Icons.airport_shuttle_rounded, size: 60, color: AppColors.primaryDark),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),

                // Quick Action Emergency Strip
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  child: Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: _onEmergencyCall,
                          icon: const Icon(Icons.phone_in_talk_rounded, size: 20),
                          label: const Text('Emergency Call', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.error,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                            elevation: 0,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: _onWhatsAppChat,
                          icon: const Icon(Icons.chat_rounded, color: Color(0xFF25D366), size: 20),
                          label: const Text('WhatsApp 24x7', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: Color(0xFF1E824C))),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: Color(0xFF25D366)),
                            backgroundColor: const Color(0xFF25D366).withValues(alpha: 0.08),
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                // 2. AMBULANCE CATEGORY SELECTION
                const Padding(
                  padding: EdgeInsets.fromLTRB(16, 16, 16, 8),
                  child: Text(
                    'Select Ambulance Category',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textDark),
                  ),
                ),
                SizedBox(
                  height: 145,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                    itemCount: _ambulanceTypes.length,
                    separatorBuilder: (context, index) => const SizedBox(width: 12),
                    itemBuilder: (context, index) {
                      final item = _ambulanceTypes[index];
                      final isSelected = _selectedCategoryIndex == index;

                      return GestureDetector(
                        onTap: () {
                          setState(() {
                            _selectedCategoryIndex = index;
                            _syncRequirementsForCategory(index);
                          });
                        },
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 250),
                          width: 175,
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: isSelected ? AppColors.mintBackground : Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isSelected ? AppColors.primaryDark : AppColors.border,
                              width: isSelected ? 2 : 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: isSelected
                                    ? AppColors.primaryDark.withValues(alpha: 0.12)
                                    : Colors.black.withValues(alpha: 0.03),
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
                                    radius: 16,
                                    backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg,
                                    child: Icon(item['icon'] as IconData, size: 18, color: isSelected ? Colors.white : AppColors.primaryDark),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: isSelected ? AppColors.primaryDark : AppColors.mintIconBg,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Text(
                                      item['eta'].toString(),
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w700,
                                        color: isSelected ? Colors.white : AppColors.primaryDark,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              Text(
                                item['title'].toString(),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
                              ),
                              Row(
                                children: [
                                  Text(
                                    '₹${(item['basePrice'] as double).toInt()}',
                                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                                  ),
                                  const Text(
                                    ' (5 km)',
                                    style: TextStyle(fontSize: 10, color: AppColors.textLight),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),

                // Active Category Details Card
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppColors.mintBackground.withValues(alpha: 0.5),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.mintBorder),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Icon(activeType['icon'] as IconData, size: 18, color: AppColors.primaryDark),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              '${activeType['title']} - Features',
                              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryDark),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: AppColors.mintBorder),
                            ),
                            child: Text(
                              '+ ₹${(activeType['perKm'] as double).toInt()}/km after 5 km',
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.textDark),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(activeType['desc'].toString(), style: const TextStyle(fontSize: 12, color: AppColors.textDark)),
                      const SizedBox(height: 4),
                      Text('Ideal for: ${activeType['idealFor']}', style: const TextStyle(fontSize: 11, color: AppColors.textMedium, fontStyle: FontStyle.italic)),
                    ],
                  ),
                ),

                // 3. DISTANCE CALCULATOR & PRICING
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
                  child: Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'Estimated Distance',
                          style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textDark),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '${_distanceKm.toInt()} km  (Est. ₹${_calculatedTotal.toInt()})',
                        style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  child: Slider(
                    value: _distanceKm,
                    min: 1.0,
                    max: 50.0,
                    divisions: 49,
                    activeColor: AppColors.primaryDark,
                    inactiveColor: AppColors.mintBorder,
                    label: '${_distanceKm.toInt()} km',
                    onChanged: (val) {
                      setState(() => _distanceKm = val);
                    },
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    children: const [
                      Flexible(child: Text('Local (1-5 km)', style: TextStyle(fontSize: 10, color: AppColors.textLight))),
                      Expanded(
                        child: Text(
                          'Base 5 km included',
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: 10, color: AppColors.textMedium),
                        ),
                      ),
                      Flexible(child: Text('Up to 50 km', textAlign: TextAlign.right, style: TextStyle(fontSize: 10, color: AppColors.textLight))),
                    ],
                  ),
                ),

                const SizedBox(height: 16),

                // 4. TIMING SELECTION (IMMEDIATE vs SCHEDULED)
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Transit Timing',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    children: [
                      Expanded(
                        child: ChoiceChip(
                          avatar: const Icon(Icons.flash_on_rounded, size: 16, color: AppColors.error),
                          label: const Text('Immediate', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          selected: _isImmediateEmergency,
                          selectedColor: AppColors.mintBackground,
                          onSelected: (val) => setState(() => _isImmediateEmergency = true),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ChoiceChip(
                          avatar: const Icon(Icons.calendar_today_rounded, size: 14),
                          label: const Text('Schedule Later', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          selected: !_isImmediateEmergency,
                          selectedColor: AppColors.mintBackground,
                          onSelected: (val) => setState(() => _isImmediateEmergency = false),
                        ),
                      ),
                    ],
                  ),
                ),

                if (!_isImmediateEmergency)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
                    child: Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              final picked = await showDatePicker(
                                context: context,
                                initialDate: _scheduledDate,
                                firstDate: DateTime.now(),
                                lastDate: DateTime.now().add(const Duration(days: 30)),
                              );
                              if (picked != null) setState(() => _scheduledDate = picked);
                            },
                            icon: const Icon(Icons.date_range_rounded, size: 18),
                            label: Text(DateFormat('dd MMM yyyy').format(_scheduledDate)),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              final picked = await showTimePicker(
                                context: context,
                                initialTime: _scheduledTime,
                              );
                              if (picked != null) setState(() => _scheduledTime = picked);
                            },
                            icon: const Icon(Icons.access_time_rounded, size: 18),
                            label: Text(_scheduledTime.format(context)),
                          ),
                        ),
                      ],
                    ),
                  ),

                const SizedBox(height: 20),

                // 5. LOCATION FIELDS
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Pickup & Destination Details',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    children: [
                      TextFormField(
                        controller: _pickupController,
                        decoration: InputDecoration(
                          labelText: 'Pickup Address / Current Location',
                          prefixIcon: const Icon(Icons.my_location_rounded, color: AppColors.primaryDark),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter pickup location' : null,
                      ),
                      const SizedBox(height: 12),
                      TextFormField(
                        controller: _dropController,
                        decoration: InputDecoration(
                          labelText: 'Drop Hospital / Destination Address',
                          prefixIcon: const Icon(Icons.location_on_rounded, color: AppColors.error),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter destination hospital' : null,
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // 6. PATIENT DETAILS
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Patient Details',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textDark),
                  ),
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    children: [
                      TextFormField(
                        controller: _nameController,
                        decoration: InputDecoration(
                          labelText: 'Patient Full Name',
                          prefixIcon: const Icon(Icons.person_outline_rounded),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter patient name' : null,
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
                          labelText: 'Emergency Contact Mobile',
                          prefixIcon: const Icon(Icons.phone_rounded),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter phone number' : null,
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // 7. EMERGENCY REQUIREMENTS CHECKLIST
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'Special Equipment & Care Required',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textDark),
                  ),
                ),
                CheckboxListTile(
                  title: const Text('Oxygen Cylinder Support', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Continuous high-flow oxygen during transit', style: TextStyle(fontSize: 11)),
                  value: _reqOxygen,
                  activeColor: AppColors.primaryDark,
                  onChanged: (val) => setState(() => _reqOxygen = val ?? false),
                ),
                CheckboxListTile(
                  title: const Text('Foldable Stretcher & Wheelchair', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Bed-to-bed transfer assistance included', style: TextStyle(fontSize: 11)),
                  value: _reqStretcher,
                  activeColor: AppColors.primaryDark,
                  onChanged: (val) => setState(() => _reqStretcher = val ?? false),
                ),
                CheckboxListTile(
                  title: const Text('Doctor / Senior Intensivist on Board (+ ₹999)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Critical care monitoring for unstable patients', style: TextStyle(fontSize: 11)),
                  value: _reqDoctor,
                  activeColor: AppColors.primaryDark,
                  onChanged: (val) => setState(() => _reqDoctor = val ?? false),
                ),
                CheckboxListTile(
                  title: const Text('Air-Conditioned Cabin', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Sanitized temperature-controlled environment', style: TextStyle(fontSize: 11)),
                  value: _reqAc,
                  activeColor: AppColors.primaryDark,
                  onChanged: (val) => setState(() => _reqAc = val ?? false),
                ),

                const SizedBox(height: 10),

                // Official website footer note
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
                          'Verified Dr Jhatka Medicare Ambulance Service. Official pricing: https://www.drjhatka.com/services/ambulance',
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
                    const Text('Total Estimated Fare', style: TextStyle(fontSize: 11, color: AppColors.textMedium)),
                    FittedBox(
                      alignment: Alignment.centerLeft,
                      fit: BoxFit.scaleDown,
                      child: Row(
                        children: [
                          Text(
                            '₹${_calculatedTotal.toInt()}',
                            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                          ),
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: AppColors.mintIconBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '${_distanceKm.toInt()} km',
                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryDark),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              ElevatedButton.icon(
                onPressed: _onBookAmbulance,
                icon: const Icon(Icons.check_circle_rounded, size: 18),
                label: const Text('Book Ambulance', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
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
