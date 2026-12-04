import { AppColors } from './colors';

export const AppTheme = {
  colors: AppColors,
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  typography: {
    fontFamily: undefined, // Uses system font or sans-serif
    headlineLarge: {
      fontSize: 28,
      fontWeight: '700' as const,
      color: AppColors.textDark,
      letterSpacing: -0.5,
    },
    headlineMedium: {
      fontSize: 22,
      fontWeight: '700' as const,
      color: AppColors.textDark,
      letterSpacing: -0.3,
    },
    headlineSmall: {
      fontSize: 18,
      fontWeight: '600' as const,
      color: AppColors.textDark,
    },
    titleLarge: {
      fontSize: 16,
      fontWeight: '600' as const,
      color: AppColors.textDark,
    },
    titleMedium: {
      fontSize: 14,
      fontWeight: '600' as const,
      color: AppColors.textDark,
    },
    bodyLarge: {
      fontSize: 15,
      fontWeight: '400' as const,
      color: AppColors.textDark,
    },
    bodyMedium: {
      fontSize: 13,
      fontWeight: '400' as const,
      color: AppColors.textMedium,
    },
    bodySmall: {
      fontSize: 12,
      fontWeight: '400' as const,
      color: AppColors.textLight,
    },
  },
};
