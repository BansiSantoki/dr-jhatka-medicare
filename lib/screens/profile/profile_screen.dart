import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dr_jatka_medicare/core/constants/app_colors.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/providers/auth_provider.dart';
import 'package:dr_jatka_medicare/screens/profile/my_bookings_screen.dart';
import 'package:dr_jatka_medicare/screens/profile/family_members_screen.dart';
import 'package:dr_jatka_medicare/screens/profile/prescriptions_screen.dart';
import 'package:dr_jatka_medicare/screens/profile/payment_history_screen.dart';
import 'package:dr_jatka_medicare/screens/profile/support_screen.dart';
import 'package:dr_jatka_medicare/screens/auth/login_screen.dart';
import 'package:dr_jatka_medicare/screens/health_card/health_card_screen.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  void _showLogoutDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Log Out'),
        content: const Text('Are you sure you want to log out of Dr Jhatka Medicare?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              Navigator.of(context).pop();
              await context.read<AuthProvider>().logout();
              if (context.mounted) {
                Navigator.of(context).pushAndRemoveUntil(
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                  (route) => false,
                );
              }
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
              foregroundColor: Colors.white,
            ),
            child: const Text('Log Out'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Profile',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textDark,
          ),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          child: Column(
            children: [
              const SizedBox(height: 10),

              // User Avatar & Name (Screen 13)
              Center(
                child: Column(
                  children: [
                    Container(
                      width: 80,
                      height: 80,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: AppColors.mintSurface,
                        border: Border.all(color: AppColors.primaryDark, width: 2),
                      ),
                      child: ClipOval(
                        child: Image.asset(
                          AppAssets.userAvatar,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) => const Center(
                            child: Icon(Icons.person, size: 48, color: AppColors.primaryDark),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    // User Name
                    Text(
                      user.name.isNotEmpty ? user.name : 'Unknown',
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        color: AppColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 4),

                    // Actual Email (if logged in with email)
                    if (user.email.trim().isNotEmpty) ...[
                      Text(
                        user.email,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textMedium,
                        ),
                      ),
                      const SizedBox(height: 2),
                    ],

                    // Actual Mobile Phone with +91 (if logged in with mobile)
                    if (user.phone.trim().isNotEmpty) ...[
                      Text(
                        user.phone.startsWith('+91') ? user.phone : '+91 ${user.phone}',
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textMedium,
                        ),
                      ),
                      const SizedBox(height: 2),
                    ],

                    // If neither is available, display "Unknown"
                    if (user.email.trim().isEmpty && user.phone.trim().isEmpty) ...[
                      const Text(
                        'Unknown',
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.textLight,
                        ),
                      ),
                      const SizedBox(height: 2),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 28),

              // Menu Options List (Screen 13)
              _buildMenuItem(
                icon: Icons.badge_rounded,
                title: 'Free Digital Health Card',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const HealthCardScreen()),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.calendar_today_rounded,
                title: 'My Bookings',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const MyBookingsScreen(showBackButton: true)),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.people_alt_rounded,
                title: 'Family Members',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const FamilyMembersScreen()),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.description_rounded,
                title: 'Prescriptions',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const PrescriptionsScreen()),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.payment_rounded,
                title: 'Payment History',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const PaymentHistoryScreen()),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.headset_mic_rounded,
                title: 'Support & Help',
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const SupportScreen()),
                  );
                },
              ),
              _buildMenuItem(
                icon: Icons.settings_rounded,
                title: 'Settings',
                onTap: () {
                  _showSettingsModal(context);
                },
              ),
              const SizedBox(height: 8),

              // Logout Row (Screen 13)
              _buildMenuItem(
                icon: Icons.logout_rounded,
                title: 'Logout',
                textColor: AppColors.error,
                iconColor: AppColors.error,
                showChevron: false,
                onTap: () => _showLogoutDialog(context),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showSettingsModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('App Settings', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            ListTile(
              leading: const Icon(Icons.notifications_active_outlined),
              title: const Text('Notifications'),
              trailing: Switch(value: true, activeThumbColor: AppColors.primaryDark, onChanged: (_) {}),
            ),
            ListTile(
              leading: const Icon(Icons.language_rounded),
              title: const Text('Language'),
              trailing: const Text('English', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
            ListTile(
              leading: const Icon(Icons.info_outline_rounded),
              title: const Text('App Version'),
              trailing: const Text('v1.0.0 (Dr Jhatka Medicare)'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMenuItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
    Color textColor = AppColors.textDark,
    Color iconColor = AppColors.primaryDark,
    bool showChevron = true,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      decoration: BoxDecoration(
        color: AppColors.mintBackground,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.mintBorder),
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(16),
        child: ListTile(
          onTap: onTap,
          leading: Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          title: Text(
            title,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
              color: textColor,
            ),
          ),
          trailing: showChevron
              ? const Icon(Icons.chevron_right_rounded, color: AppColors.textLight, size: 20)
              : null,
        ),
      ),
    );
  }
}
