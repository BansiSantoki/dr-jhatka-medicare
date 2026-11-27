import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';

class PrescriptionsScreen extends StatefulWidget {
  const PrescriptionsScreen({super.key});

  @override
  State<PrescriptionsScreen> createState() => _PrescriptionsScreenState();
}

class _PrescriptionsScreenState extends State<PrescriptionsScreen> {
  final List<Map<String, String>> _prescriptions = [
    {
      'title': 'Knee Pain Physiotherapy Protocol',
      'doctor': 'Dr. Rajesh Sharma (PT)',
      'date': '20 Nov 2026',
      'status': 'Verified',
      'notes': 'Quadriceps strengthening & IFT 10 sessions',
    },
    {
      'title': 'General Health & Blood Sugar Report',
      'doctor': 'Dr. Alok Verma (MD Medicine)',
      'date': '12 Nov 2026',
      'status': 'Verified',
      'notes': 'Fasting blood sugar 108 mg/dL, HbA1c 5.8%',
    },
  ];

  void _uploadPrescription() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Upload Medical Prescription',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            ListTile(
              leading: const CircleAvatar(
                backgroundColor: AppColors.mintIconBg,
                child: Icon(Icons.camera_alt_rounded, color: AppColors.primaryDark),
              ),
              title: const Text('Take a Photo'),
              onTap: () {
                Navigator.of(context).pop();
                _addDemoPrescription('Camera Upload');
              },
            ),
            ListTile(
              leading: const CircleAvatar(
                backgroundColor: AppColors.mintIconBg,
                child: Icon(Icons.photo_library_rounded, color: AppColors.primaryDark),
              ),
              title: const Text('Upload from Gallery'),
              onTap: () {
                Navigator.of(context).pop();
                _addDemoPrescription('Gallery Document');
              },
            ),
          ],
        ),
      ),
    );
  }

  void _addDemoPrescription(String source) {
    setState(() {
      _prescriptions.insert(0, {
        'title': 'Doctor Prescription ($source)',
        'doctor': 'Dr Jhatka Medicare Specialist',
        'date': 'Today, 11:00 AM',
        'status': 'Under Review',
        'notes': 'Prescription uploaded for home healthcare assessment',
      });
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Prescription uploaded successfully! Pharmacist will verify shortly.'),
        backgroundColor: AppColors.primaryDark,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Prescriptions',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.textDark),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Upload Banner
            Padding(
              padding: const EdgeInsets.all(16),
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: AppColors.heroCardGradient,
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.cloud_upload_rounded, color: Colors.white, size: 40),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Have a Prescription?',
                            style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                          SizedBox(height: 2),
                          Text(
                            'Upload now for quick medicine orders and home visits.',
                            style: TextStyle(fontSize: 11, color: Colors.white70),
                          ),
                        ],
                      ),
                    ),
                    ElevatedButton(
                      onPressed: _uploadPrescription,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: AppColors.primaryDark,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                        minimumSize: Size.zero,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                      ),
                      child: const Text('Upload', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              ),
            ),

            Expanded(
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _prescriptions.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final p = _prescriptions[index];
                  final isVerified = p['status'] == 'Verified';

                  return Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.mintBackground,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.mintBorder),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                p['title']!,
                                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                color: isVerified ? AppColors.primaryDark : AppColors.warning,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text(
                                p['status']!,
                                style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.white),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Prescribed by: ${p['doctor']}',
                          style: const TextStyle(fontSize: 12, color: AppColors.textMedium, fontWeight: FontWeight.w600),
                        ),
                        Text(
                          'Date: ${p['date']}',
                          style: const TextStyle(fontSize: 11, color: AppColors.textLight),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          p['notes']!,
                          style: const TextStyle(fontSize: 12, color: AppColors.textDark),
                        ),
                      ],
                    ),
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
