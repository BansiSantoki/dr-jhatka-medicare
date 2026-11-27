import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Support & Help',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.textDark),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Support Banner
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.mintSurface,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppColors.mintBorder),
                ),
                child: Row(
                  children: [
                    Image.asset(
                      AppAssets.logoEmblem,
                      width: 50,
                      height: 50,
                      errorBuilder: (context, error, stackTrace) => const Icon(
                        Icons.support_agent_rounded,
                        size: 44,
                        color: AppColors.primaryDark,
                      ),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Dr Jhatka Medicare Support',
                            style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
                          ),
                          SizedBox(height: 2),
                          Text(
                            '24/7 Emergency & Home Healthcare Helpline',
                            style: TextStyle(fontSize: 12, color: AppColors.textMedium),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Contact Channels
              const Text(
                'Get in Touch',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),

              _buildContactTile(
                icon: Icons.phone_in_talk_rounded,
                title: '24/7 Emergency Helpline',
                subtitle: '+91 80099 22334 (Toll Free)',
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Calling Dr Jhatka Medicare 24/7 helpline...')),
                  );
                },
              ),
              _buildContactTile(
                icon: Icons.chat_rounded,
                title: 'WhatsApp Assistance',
                subtitle: 'Chat directly with our care coordinator',
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Opening WhatsApp care coordinator chat...')),
                  );
                },
              ),
              _buildContactTile(
                icon: Icons.language_rounded,
                title: 'Official Website',
                subtitle: 'https://www.drjhatka.com/',
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Dr Jhatka Medicare: https://www.drjhatka.com/')),
                  );
                },
              ),
              _buildContactTile(
                icon: Icons.location_on_rounded,
                title: 'Headquarters',
                subtitle: 'Balaganj (Near Jal Nigam Road), Lucknow, Uttar Pradesh',
                onTap: () {},
              ),
              const SizedBox(height: 24),

              // Frequently Asked Questions
              const Text(
                'Frequently Asked Questions',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),

              _buildFaqTile(
                question: 'How quickly does the ambulance arrive?',
                answer: 'Our average response time is 15-20 minutes depending on traffic and location. GPS tracking is provided in real-time.',
              ),
              _buildFaqTile(
                question: 'Are home physiotherapy sessions verified?',
                answer: 'Yes, all our physiotherapists are BPT/MPT qualified with rigorous background verification and experience.',
              ),
              _buildFaqTile(
                question: 'When will I receive my lab test report?',
                answer: 'Diagnostic blood test reports are delivered digitally to your registered mobile number within 12 hours from sample collection.',
              ),
              _buildFaqTile(
                question: 'Can I pay cash on delivery for home visits?',
                answer: 'Yes! We accept UPI, Net Banking, Cards, and Cash on Delivery after the session completes.',
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildContactTile({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: ListTile(
        onTap: onTap,
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: const BoxDecoration(
            color: AppColors.mintIconBg,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, color: AppColors.primaryDark, size: 20),
        ),
        title: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
        subtitle: Text(subtitle, style: const TextStyle(fontSize: 12, color: AppColors.textMedium)),
        trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: AppColors.textLight),
      ),
    );
  }

  Widget _buildFaqTile({required String question, required String answer}) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: AppColors.mintBackground,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.mintBorder),
      ),
      child: ExpansionTile(
        title: Text(question, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
            child: Text(answer, style: const TextStyle(fontSize: 12, color: AppColors.textMedium, height: 1.4)),
          ),
        ],
      ),
    );
  }
}
