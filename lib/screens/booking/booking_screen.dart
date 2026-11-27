import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';
import 'package:dr_jatka_medicare/models/cart_item_model.dart';
import 'package:dr_jatka_medicare/providers/location_provider.dart';
import 'package:dr_jatka_medicare/screens/payment/payment_screen.dart';

class BookingScreen extends StatefulWidget {
  final ServiceModel service;
  final ServicePackage? selectedPackage;

  const BookingScreen({
    super.key,
    required this.service,
    this.selectedPackage,
  });

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  late DateTime _selectedDate;
  String _selectedTime = '10:00 AM';

  final _formKey = GlobalKey<FormState>();
  final TextEditingController _nameController = TextEditingController(text: 'Aditya Dodiya');
  final TextEditingController _ageController = TextEditingController(text: '28');
  final TextEditingController _phoneController = TextEditingController(text: '+91 98765 43210');
  final TextEditingController _addressController = TextEditingController(text: 'B-402, Shivalik Heights, SG Highway');
  String _selectedGender = 'Male';

  final List<String> _timeSlots = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '02:00 PM',
    '04:00 PM',
    '06:00 PM',
  ];

  @override
  void initState() {
    super.initState();
    // Default to tomorrow or today
    _selectedDate = DateTime.now().add(const Duration(days: 1));
  }

  @override
  void dispose() {
    _nameController.dispose();
    _ageController.dispose();
    _phoneController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  void _onContinue() {
    if (!_formKey.currentState!.validate()) return;

    final price = widget.selectedPackage != null ? widget.selectedPackage!.price : widget.service.basePrice;
    final city = context.read<LocationProvider>().selectedCity;

    final cartItem = CartItemModel(
      id: 'book_${widget.service.id}_${DateTime.now().millisecondsSinceEpoch}',
      service: widget.service,
      selectedPackage: widget.selectedPackage,
      quantity: 1,
      appointmentDate: _selectedDate,
      appointmentTime: _selectedTime,
      patientName: _nameController.text.trim(),
    );

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => PaymentScreen(
          items: [cartItem],
          totalAmount: price,
          appointmentDate: _selectedDate,
          appointmentTime: _selectedTime,
          patientName: _nameController.text.trim(),
          patientAge: _ageController.text.trim(),
          patientGender: _selectedGender,
          patientPhone: _phoneController.text.trim(),
          address: _addressController.text.trim(),
          city: city,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Book Appointment',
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
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Selected Service Banner
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: AppColors.mintBackground,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.mintBorder),
                        ),
                        child: Row(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.asset(
                                widget.service.image,
                                width: 56,
                                height: 56,
                                fit: BoxFit.cover,
                                errorBuilder: (context, error, stackTrace) => Container(
                                  width: 56,
                                  height: 56,
                                  color: Colors.white,
                                  child: Icon(widget.service.iconData, color: AppColors.primaryDark),
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    widget.service.name,
                                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                                  ),
                                  if (widget.selectedPackage != null)
                                    Text(
                                      widget.selectedPackage!.title,
                                      style: const TextStyle(fontSize: 12, color: AppColors.textMedium),
                                    ),
                                  Text(
                                    '₹${(widget.selectedPackage?.price ?? widget.service.basePrice).toInt()}',
                                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),

                      // Step 1: Select Date (Screen 8)
                      const Text(
                        'Select Date',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Horizontal Date Strip (Screen 8)
                      SizedBox(
                        height: 75,
                        child: ListView.builder(
                          scrollDirection: Axis.horizontal,
                          itemCount: 14,
                          itemBuilder: (context, index) {
                            final date = DateTime.now().add(Duration(days: index));
                            final isSelected = date.year == _selectedDate.year &&
                                date.month == _selectedDate.month &&
                                date.day == _selectedDate.day;

                            final dayName = DateFormat('E').format(date); // Mon, Tue...
                            final dayNum = DateFormat('dd').format(date); // 25, 26...

                            return GestureDetector(
                              onTap: () {
                                setState(() => _selectedDate = date);
                              },
                              child: Container(
                                width: 54,
                                margin: const EdgeInsets.only(right: 10),
                                decoration: BoxDecoration(
                                  color: isSelected ? AppColors.primaryDark : AppColors.mintBackground,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: isSelected ? AppColors.primaryDark : AppColors.mintBorder,
                                  ),
                                ),
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Text(
                                      dayName,
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w500,
                                        color: isSelected ? Colors.white70 : AppColors.textMedium,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      dayNum,
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w800,
                                        color: isSelected ? Colors.white : AppColors.textDark,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Step 2: Select Time (Screen 8)
                      const Text(
                        'Select Time',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Time Slot Chips Grid (Screen 8)
                      Wrap(
                        spacing: 10,
                        runSpacing: 10,
                        children: _timeSlots.map((time) {
                          final isSelected = _selectedTime == time;
                          return ChoiceChip(
                            label: Text(
                              time,
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
                                color: isSelected ? Colors.white : AppColors.textDark,
                              ),
                            ),
                            selected: isSelected,
                            onSelected: (selected) {
                              if (selected) {
                                setState(() => _selectedTime = time);
                              }
                            },
                            selectedColor: AppColors.primaryDark,
                            backgroundColor: AppColors.mintBackground,
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(14),
                              side: BorderSide(
                                color: isSelected ? AppColors.primaryDark : AppColors.mintBorder,
                              ),
                            ),
                            showCheckmark: false,
                          );
                        }).toList(),
                      ),
                      const SizedBox(height: 26),

                      // Step 3: Patient Details
                      const Text(
                        'Patient Details',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 12),

                      TextFormField(
                        controller: _nameController,
                        decoration: const InputDecoration(labelText: 'Patient Full Name', hintText: 'e.g. Aditya Dodiya'),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter patient name' : null,
                      ),
                      const SizedBox(height: 12),

                      Row(
                        children: [
                          Expanded(
                            child: TextFormField(
                              controller: _ageController,
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(labelText: 'Age', hintText: '28'),
                              validator: (v) => v == null || v.trim().isEmpty ? 'Enter age' : null,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: DropdownButtonFormField<String>(
                              initialValue: _selectedGender,
                              decoration: const InputDecoration(labelText: 'Gender'),
                              items: const [
                                DropdownMenuItem(value: 'Male', child: Text('Male')),
                                DropdownMenuItem(value: 'Female', child: Text('Female')),
                                DropdownMenuItem(value: 'Other', child: Text('Other')),
                              ],
                              onChanged: (v) => setState(() => _selectedGender = v ?? 'Male'),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),

                      TextFormField(
                        controller: _phoneController,
                        keyboardType: TextInputType.phone,
                        decoration: const InputDecoration(labelText: 'Contact Phone', hintText: '+91 98765 43210'),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter contact number' : null,
                      ),
                      const SizedBox(height: 22),

                      // Step 4: Service Address
                      const Text(
                        'Service Address',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 12),

                      TextFormField(
                        controller: _addressController,
                        maxLines: 2,
                        decoration: const InputDecoration(labelText: 'House / Flat, Society, Landmark', hintText: 'B-402, Shivalik Heights, SG Highway'),
                        validator: (v) => v == null || v.trim().isEmpty ? 'Please enter address' : null,
                      ),
                    ],
                  ),
                ),
              ),
            ),

            // Continue Button (Screen 8)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              child: SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _onContinue,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryDark,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
                    elevation: 0,
                  ),
                  child: const Text(
                    'Continue',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
