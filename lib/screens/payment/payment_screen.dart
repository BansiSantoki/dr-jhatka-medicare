import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/models/cart_item_model.dart';
import 'package:dr_jatka_medicare/providers/booking_provider.dart';
import 'package:dr_jatka_medicare/providers/cart_provider.dart';
import 'package:dr_jatka_medicare/screens/confirmation/confirmation_screen.dart';

class PaymentScreen extends StatefulWidget {
  final List<CartItemModel> items;
  final double totalAmount;
  final DateTime appointmentDate;
  final String appointmentTime;
  final String patientName;
  final String patientAge;
  final String patientGender;
  final String patientPhone;
  final String address;
  final String city;

  const PaymentScreen({
    super.key,
    required this.items,
    required this.totalAmount,
    required this.appointmentDate,
    required this.appointmentTime,
    required this.patientName,
    required this.patientAge,
    required this.patientGender,
    required this.patientPhone,
    required this.address,
    required this.city,
  });

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  String _selectedMethod = 'UPI (PhonePe / GPay)';
  bool _isProcessing = false;

  final List<Map<String, dynamic>> _methods = [
    {
      'title': 'UPI (PhonePe / GPay)',
      'subtitle': 'Google Pay, PhonePe, Paytm, BHIM UPI',
      'icon': Icons.account_balance_wallet_rounded,
    },
    {
      'title': 'Card',
      'subtitle': 'Credit Card / Debit Card / ATM Card',
      'icon': Icons.credit_card_rounded,
    },
    {
      'title': 'Net Banking',
      'subtitle': 'All Indian Banks Supported',
      'icon': Icons.account_balance_rounded,
    },
    {
      'title': 'Cash on Delivery',
      'subtitle': 'Pay at home during healthcare visit',
      'icon': Icons.payments_rounded,
    },
  ];

  void _onPayNow() async {
    final bookingProvider = context.read<BookingProvider>();
    final cartProvider = context.read<CartProvider>();
    final nav = Navigator.of(context);

    setState(() => _isProcessing = true);

    // Simulate secure payment gateway verification
    await Future.delayed(const Duration(milliseconds: 1200));

    final newBooking = await bookingProvider.createBooking(
      items: widget.items,
      totalAmount: widget.totalAmount,
      scheduledDate: widget.appointmentDate,
      scheduledTime: widget.appointmentTime,
      patientName: widget.patientName,
      patientAge: widget.patientAge,
      patientGender: widget.patientGender,
      patientPhone: widget.patientPhone,
      address: widget.address,
      city: widget.city,
      paymentMethod: _selectedMethod,
    );

    // Clear cart after checkout
    cartProvider.clearCart();

    if (!mounted) return;
    setState(() => _isProcessing = false);

    nav.pushReplacement(
      MaterialPageRoute(
        builder: (_) => ConfirmationScreen(booking: newBooking),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Payment Method',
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
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Amount Payable Card
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        gradient: AppColors.heroCardGradient,
                        borderRadius: BorderRadius.circular(18),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.primaryDark.withValues(alpha: 0.2),
                            blurRadius: 10,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Payable Amount',
                                  style: TextStyle(fontSize: 13, color: Colors.white70),
                                ),
                                SizedBox(height: 2),
                                Text(
                                  'Dr Jhatka Medicare',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          FittedBox(
                            fit: BoxFit.scaleDown,
                            child: Text(
                              '₹${widget.totalAmount.toInt()}',
                              style: const TextStyle(
                                fontSize: 26,
                                fontWeight: FontWeight.w800,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    const Text(
                      'Select Payment Option',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Payment Methods List (Screen 10)
                    ...List.generate(_methods.length, (index) {
                      final item = _methods[index];
                      final isSelected = _selectedMethod == item['title'];

                      return GestureDetector(
                        onTap: () {
                          setState(() => _selectedMethod = item['title']);
                        },
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
                          decoration: BoxDecoration(
                            color: isSelected ? AppColors.mintSurface : Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isSelected ? AppColors.primaryDark : AppColors.border,
                              width: isSelected ? 1.5 : 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.02),
                                blurRadius: 4,
                                offset: const Offset(0, 2),
                              ),
                            ],
                          ),
                          child: Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: isSelected ? AppColors.primaryDark : AppColors.mintIconBg,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  item['icon'] as IconData,
                                  color: isSelected ? Colors.white : AppColors.primaryDark,
                                  size: 22,
                                ),
                              ),
                              const SizedBox(width: 14),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item['title'] as String,
                                      style: const TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.textDark,
                                      ),
                                    ),
                                    Text(
                                      item['subtitle'] as String,
                                      style: const TextStyle(
                                        fontSize: 11,
                                        color: AppColors.textMedium,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Container(
                                width: 22,
                                height: 22,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  border: Border.all(
                                    color: isSelected ? AppColors.primaryDark : AppColors.border,
                                    width: 2,
                                  ),
                                ),
                                child: isSelected
                                    ? Center(
                                        child: Container(
                                          width: 12,
                                          height: 12,
                                          decoration: const BoxDecoration(
                                            color: AppColors.primaryDark,
                                            shape: BoxShape.circle,
                                          ),
                                        ),
                                      )
                                    : null,
                              ),
                            ],
                          ),
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ),

            // Pay Now Sticky Bottom Button (Screen 10)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              child: SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _isProcessing ? null : _onPayNow,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryDark,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
                    elevation: 0,
                  ),
                  child: _isProcessing
                      ? const SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                        )
                      : Text(
                          'Pay Now  •  ₹${widget.totalAmount.toInt()}',
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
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
