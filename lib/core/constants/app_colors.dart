import 'package:flutter/material.dart';

class AppColors {
  // Brand Theme Colors
  static const Color primary = Color(0xFF087A3D);
  static const Color primaryDark = Color(0xFF005B32);
  static const Color primaryLight = Color(0xFF00A859);
  static const Color primaryHover = Color(0xFF00562D);
  static const Color lightGreen = Color(0xFFE8F7ED);

  // Mint / Light Green Backgrounds & Highlights
  static const Color mintBackground = Color(0xFFE8F7ED);
  static const Color mintSurface = Color(0xFFEBF7F1);
  static const Color mintBorder = Color(0xFFC7EBD4);
  static const Color mintIconBg = Color(0xFFE2F5EC);

  // Neutrals
  static const Color background = Color(0xFFF8FAF9);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color cardBg = Color(0xFFFFFFFF);
  static const Color textDark = Color(0xFF0F172A);
  static const Color textMedium = Color(0xFF475569);
  static const Color textLight = Color(0xFF94A3B8);
  static const Color border = Color(0xFFE2E8F0);
  static const Color divider = Color(0xFFF1F5F9);

  // Functional Colors
  static const Color success = Color(0xFF10B981);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF3B82F6);
  static const Color starGold = Color(0xFFF59E0B);

  // Gradients
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [primaryDark, primaryLight],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient mintGradient = LinearGradient(
    colors: [mintSurface, mintBackground],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );

  static const LinearGradient heroCardGradient = LinearGradient(
    colors: [Color(0xFF006837), Color(0xFF008F4C)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );
}
