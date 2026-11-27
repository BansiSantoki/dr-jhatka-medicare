import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';

class PaymentHistoryScreen extends StatelessWidget {
  const PaymentHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final payments = [
      {
        'id': 'TXN89230491',
        'service': 'Physiotherapy Session',
        'amount': '₹499',
        'date': '24 Nov 2026, 10:30 AM',
        'mode': 'UPI (PhonePe)',
        'status': 'Successful',
      },
      {
        'id': 'TXN78129034',
        'service': 'Doctor Consultation',
        'amount': '₹999',
        'date': '15 Nov 2026, 02:15 PM',
        'mode': 'Debit Card (HDFC)',
        'status': 'Successful',
      },
      {
        'id': 'TXN67018274',
        'service': 'Diagnostic Blood Profile',
        'amount': '₹499',
        'date': '05 Nov 2026, 08:30 AM',
        'mode': 'Google Pay UPI',
        'status': 'Successful',
      },
    ];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Payment History',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.textDark),
        ),
      ),
      body: SafeArea(
        child: ListView.separated(
          padding: const EdgeInsets.all(16),
          itemCount: payments.length,
          separatorBuilder: (context, index) => const SizedBox(height: 12),
          itemBuilder: (context, index) {
            final p = payments[index];

            return Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.mintBorder),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.02),
                    blurRadius: 6,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        p['id']!,
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.textMedium),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.mintIconBg,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          p['status']!,
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                        ),
                      ),
                    ],
                  ),
                  const Divider(height: 16, color: AppColors.mintBorder),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            p['service']!,
                            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Paid via ${p['mode']}',
                            style: const TextStyle(fontSize: 11, color: AppColors.textMedium),
                          ),
                          Text(
                            p['date']!,
                            style: const TextStyle(fontSize: 11, color: AppColors.textLight),
                          ),
                        ],
                      ),
                      Text(
                        p['amount']!,
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                      ),
                    ],
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}
