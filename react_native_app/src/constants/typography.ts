import { TextStyle } from 'react-native';
import { AppColors } from './colors';

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const AppTextStyles: Record<string, TextStyle> = {
  headlineLarge: {
    fontFamily: FontFamily.bold,
    color: AppColors.textDark,
    fontSize: 28,
    letterSpacing: -0.5,
  },
  headlineMedium: {
    fontFamily: FontFamily.bold,
    color: AppColors.textDark,
    fontSize: 22,
    letterSpacing: -0.3,
  },
  headlineSmall: {
    fontFamily: FontFamily.semiBold,
    color: AppColors.textDark,
    fontSize: 18,
  },
  titleLarge: {
    fontFamily: FontFamily.semiBold,
    color: AppColors.textDark,
    fontSize: 16,
  },
  titleMedium: {
    fontFamily: FontFamily.semiBold,
    color: AppColors.textDark,
    fontSize: 14,
  },
  bodyLarge: {
    fontFamily: FontFamily.regular,
    color: AppColors.textDark,
    fontSize: 15,
  },
  bodyMedium: {
    fontFamily: FontFamily.regular,
    color: AppColors.textMedium,
    fontSize: 13,
  },
  bodySmall: {
    fontFamily: FontFamily.regular,
    color: AppColors.textLight,
    fontSize: 12,
  },
  labelLarge: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
};
