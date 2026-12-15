import { Platform, ViewStyle } from 'react-native';

export const AppColors = {
  // Brand Theme Colors
  primary: '#087A3D',
  primaryDark: '#005B32',
  primaryDeep: '#00582B',
  primaryEmerald: '#007A3D',
  primaryForest: '#004D25',
  primaryGreen: '#008744',
  primaryLight: '#00A859',
  primaryHover: '#00562D',
  lightGreen: '#E8F7ED',

  // Mint / Light Green Backgrounds & Highlights
  mintBackground: '#E8F7ED',
  mintSurface: '#EBF7F1',
  mintBorder: '#C7EBD4',
  mintIconBg: '#E2F5EC',
  mintSoft: '#F0FDF4',
  mintPillBg: '#DCFCE7',
  mintStroke: '#86EFAC',

  // Neutrals
  background: '#F8FAF9',
  surface: '#FFFFFF',
  cardBg: '#FFFFFF',
  inputBg: '#F8FAFC',
  searchBg: '#F1F5F9',
  textDark: '#0F172A',
  textMedium: '#475569',
  textSlate: '#64748B',
  textLight: '#94A3B8',
  border: '#E2E8F0',
  divider: '#F1F5F9',

  // Functional Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  starGold: '#F59E0B',
} as const;

export const AppGradients = {
  primary: ['#005B32', '#00A859'] as const,
  mint: ['#EBF7F1', '#E8F7ED'] as const,
  heroCard: ['#006837', '#008F4C'] as const,
  physioHero: ['#00562D', '#007A3D'] as const,
};

/**
 * Cross-platform iOS shadow + Android elevation helper matching Flutter BoxShadow.
 */
export function createShadow(
  color = '#000000',
  opacity = 0.05,
  radius = 8,
  offsetY = 3,
  elevation = 3
): ViewStyle {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: {
      elevation,
    },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
  }) as ViewStyle;
}
