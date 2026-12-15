import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export const ONBOARDING_COLORS = {
  primaryGreen: '#00843D',
  darkGreen: '#006B32',
  limeAccent: '#5ED41E',
  lightGreen: '#DDF8E8',
  softMint: '#F2FBF6',
  white: '#FFFFFF',
  text: '#14231B',
  textMuted: '#3B4F44',
  cardBorder: '#B7E8CA',
} as const;

export const TopCornerWaveSvg: React.FC<{ width: number }> = ({ width }) => (
  <Svg
    width={width}
    height={82}
    viewBox="0 0 390 82"
    style={styles.topWave}
    preserveAspectRatio="none"
    pointerEvents="none"
  >
    <Defs>
      <SvgLinearGradient id="topLimeGrad" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#6EE72B" />
        <Stop offset="1" stopColor="#00843D" />
      </SvgLinearGradient>
      <SvgLinearGradient id="topDarkGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#005526" />
        <Stop offset="1" stopColor="#00843D" />
      </SvgLinearGradient>
    </Defs>
    {/* Bright lime outer ribbon */}
    <Path d="M0,0 L226,0 C150,30 74,48 0,74 Z" fill="url(#topLimeGrad)" />
    {/* Deep dark green inner curve */}
    <Path d="M0,0 L192,0 C125,24 62,38 0,61 Z" fill="url(#topDarkGrad)" />
    {/* Crisp white separator edge */}
    <Path
      d="M226,0 C150,30 74,48 0,74"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={3}
      opacity={0.94}
    />
  </Svg>
);

export const HeroWaveDividerSvg: React.FC<{ width: number }> = ({ width }) => (
  <Svg
    width={width}
    height={60}
    viewBox="0 0 390 60"
    style={styles.heroDivider}
    preserveAspectRatio="none"
    pointerEvents="none"
  >
    <Defs>
      <SvgLinearGradient id="midGreenGrad" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#006B32" />
        <Stop offset="0.58" stopColor="#00843D" />
        <Stop offset="1" stopColor="#5ED41E" />
      </SvgLinearGradient>
    </Defs>
    {/* Bright lime sweeping accent ribbon */}
    <Path
      d="M0,30 C130,54 275,32 390,0 L390,60 L0,60 Z"
      fill="#5ED41E"
      opacity={0.92}
    />
    {/* Rich brand green ribbon */}
    <Path
      d="M0,35 C135,58 280,39 390,10 L390,60 L0,60 Z"
      fill="url(#midGreenGrad)"
    />
    {/* Crisp white transition into lower content canvas */}
    <Path
      d="M0,42 C138,62 284,46 390,23 L390,60 L0,60 Z"
      fill="#FFFFFF"
    />
  </Svg>
);

export const BottomWaveSvg: React.FC<{ width: number }> = ({ width }) => (
  <Svg
    width={width}
    height={54}
    viewBox="0 0 390 54"
    style={styles.bottomWave}
    preserveAspectRatio="none"
    pointerEvents="none"
  >
    <Defs>
      <SvgLinearGradient id="botLimeGrad" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#00843D" />
        <Stop offset="0.55" stopColor="#5ED41E" />
        <Stop offset="1" stopColor="#7AE834" />
      </SvgLinearGradient>
      <SvgLinearGradient id="botDarkGrad" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#006B32" />
        <Stop offset="1" stopColor="#00843D" />
      </SvgLinearGradient>
    </Defs>
    <Path
      d="M0,18 C95,4 190,44 390,8 L390,54 L0,54 Z"
      fill="url(#botLimeGrad)"
    />
    <Path
      d="M0,26 C115,10 215,50 390,20 L390,54 L0,54 Z"
      fill="url(#botDarkGrad)"
    />
  </Svg>
);

export const StopwatchBadgeIcon: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    {/* Speed motion lines on left */}
    <Line x1="4" y1="26" x2="16" y2="26" stroke="#006B32" strokeWidth="3" strokeLinecap="round" />
    <Line x1="1" y1="34" x2="14" y2="34" stroke="#00843D" strokeWidth="3" strokeLinecap="round" />
    <Line x1="6" y1="42" x2="16" y2="42" stroke="#5ED41E" strokeWidth="3" strokeLinecap="round" />
    {/* Top crown & side push button */}
    <Rect x="31" y="6" width="10" height="5" rx="2" fill="#006B32" />
    <Rect x="34.5" y="10" width="3" height="4" fill="#006B32" />
    <Path d="M47,14 L51,10" stroke="#00843D" strokeWidth="3.5" strokeLinecap="round" />
    {/* Outer green ring */}
    <Circle cx="36" cy="36" r="21" fill="#FFFFFF" stroke="#006B32" strokeWidth="4" />
    <Circle cx="36" cy="36" r="17" fill="#DDF8E8" stroke="#5ED41E" strokeWidth="1.5" />
    {/* Dial ticks */}
    <Line x1="36" y1="22" x2="36" y2="25" stroke="#006B32" strokeWidth="2" strokeLinecap="round" />
    <Line x1="36" y1="47" x2="36" y2="50" stroke="#006B32" strokeWidth="2" strokeLinecap="round" />
    <Line x1="22" y1="36" x2="25" y2="36" stroke="#00843D" strokeWidth="2" strokeLinecap="round" />
    <Line x1="47" y1="36" x2="50" y2="36" stroke="#00843D" strokeWidth="2" strokeLinecap="round" />
    {/* Clock hands */}
    <Line x1="36" y1="36" x2="36" y2="26" stroke="#006B32" strokeWidth="3" strokeLinecap="round" />
    <Line x1="36" y1="36" x2="43" y2="31" stroke="#00843D" strokeWidth="2.8" strokeLinecap="round" />
    <Circle cx="36" cy="36" r="2.6" fill="#006B32" />
  </Svg>
);

export const SpeedLinesSvg: React.FC<{ color?: string }> = ({ color = '#00843D' }) => (
  <Svg width={24} height={22} viewBox="0 0 24 22">
    <Line x1="6" y1="5" x2="21" y2="5" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
    <Line x1="2" y1="11" x2="21" y2="11" stroke="#5ED41E" strokeWidth="2.8" strokeLinecap="round" />
    <Line x1="8" y1="17" x2="21" y2="17" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
  </Svg>
);

export const OrangeSwooshSvg: React.FC<{ width?: number }> = ({ width = 160 }) => (
  <Svg width={width} height={10} viewBox="0 0 160 10" preserveAspectRatio="none">
    <Path d="M4,8 Q80,1 156,5 Q85,5 4,8 Z" fill="#F97316" />
  </Svg>
);

export const AccentBurstSvg: React.FC = () => (
  <Svg width={18} height={24} viewBox="0 0 18 24">
    <Line x1="2" y1="6" x2="12" y2="2" stroke="#00843D" strokeWidth="2.4" strokeLinecap="round" />
    <Line x1="3" y1="12" x2="16" y2="12" stroke="#5ED41E" strokeWidth="2.4" strokeLinecap="round" />
    <Line x1="2" y1="18" x2="12" y2="22" stroke="#00843D" strokeWidth="2.4" strokeLinecap="round" />
  </Svg>
);

// Screen 1 Step Card Icons
export const BookServiceIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Rect x="6" y="10" width="30" height="28" rx="5" fill="#FFFFFF" stroke="#00843D" strokeWidth="2.8" />
    <Path d="M6,16 L36,16" stroke="#00843D" strokeWidth="2.5" />
    <Rect x="13" y="5" width="3.5" height="8" rx="1.5" fill="#006B32" />
    <Rect x="25" y="5" width="3.5" height="8" rx="1.5" fill="#006B32" />
    <Rect x="11" y="21" width="5" height="4" rx="1" fill="#5ED41E" />
    <Rect x="18.5" y="21" width="5" height="4" rx="1" fill="#5ED41E" />
    <Rect x="26" y="21" width="5" height="4" rx="1" fill="#5ED41E" />
    <Rect x="11" y="28" width="5" height="4" rx="1" fill="#5ED41E" />
    <Rect x="18.5" y="28" width="5" height="4" rx="1" fill="#5ED41E" />
    <Circle cx="35" cy="35" r="8.5" fill="#006B32" stroke="#FFFFFF" strokeWidth="2" />
    <Path d="M31.5,35 L34,37.5 L39,32.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const TeamOnTheWayIcon: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <Svg width={size} height={Math.round(size * 0.9)} viewBox="0 0 54 48">
    {/* Speed lines */}
    <Line x1="2" y1="15" x2="10" y2="15" stroke="#006B32" strokeWidth="2.4" strokeLinecap="round" />
    <Line x1="0" y1="20" x2="9" y2="20" stroke="#5ED41E" strokeWidth="2.4" strokeLinecap="round" />
    <Line x1="3" y1="25" x2="10" y2="25" stroke="#006B32" strokeWidth="2.4" strokeLinecap="round" />
    {/* Medical box on back */}
    <Rect x="12" y="14" width="12" height="10" rx="2" fill="#00843D" />
    <Path d="M18,16 L18,22 M15,19 L21,19" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    {/* Rider */}
    <Circle cx="31" cy="10" r="4.2" fill="#006B32" />
    <Path d="M26,24 L31,15 L36,21 L41,21" fill="none" stroke="#00843D" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Scooter body */}
    <Path d="M15,28 L29,28 L38,20 L43,32 L15,32 Z" fill="#00843D" />
    <Circle cx="18" cy="35" r="5" fill="#14231B" stroke="#00843D" strokeWidth="2" />
    <Circle cx="18" cy="35" r="2" fill="#FFFFFF" />
    <Circle cx="42" cy="35" r="5" fill="#14231B" stroke="#00843D" strokeWidth="2" />
    <Circle cx="42" cy="35" r="2" fill="#FFFFFF" />
  </Svg>
);

export const CareAtHomeIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* House roof */}
    <Path d="M6,23 L24,8 L42,23" fill="none" stroke="#006B32" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    {/* House body */}
    <Path d="M11,21 L24,10 L37,21 L37,40 L11,40 Z" fill="#00843D" />
    {/* White Medical Cross */}
    <Rect x="21.5" y="21" width="5" height="13" rx="1" fill="#FFFFFF" />
    <Rect x="17.5" y="25" width="13" height="5" rx="1" fill="#FFFFFF" />
  </Svg>
);

// Screen 2 Service Icons
export const AmbulanceServiceIcon: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <Svg width={size} height={Math.round(size * 0.85)} viewBox="0 0 58 48">
    {/* Siren flash rays */}
    <Line x1="36" y1="6" x2="36" y2="10" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
    <Line x1="30" y1="8" x2="32.5" y2="11" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
    <Line x1="42" y1="8" x2="39.5" y2="11" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
    <Rect x="33.5" y="11" width="5" height="3.5" rx="1.5" fill="#EF4444" />
    {/* Ambulance body */}
    <Path d="M8,15 L37,15 L40,22 L49,24 L50,35 L8,35 Z" fill="#00843D" />
    {/* Windshield */}
    <Path d="M38,17 L44,23 L38,23 Z" fill="#DDF8E8" />
    {/* White cross */}
    <Rect x="20" y="19" width="4" height="10" rx="0.8" fill="#FFFFFF" />
    <Rect x="17" y="22" width="10" height="4" rx="0.8" fill="#FFFFFF" />
    {/* Wheels */}
    <Circle cx="17" cy="36" r="5" fill="#14231B" stroke="#FFFFFF" strokeWidth="1.5" />
    <Circle cx="17" cy="36" r="2" fill="#FFFFFF" />
    <Circle cx="41" cy="36" r="5" fill="#14231B" stroke="#FFFFFF" strokeWidth="1.5" />
    <Circle cx="41" cy="36" r="2" fill="#FFFFFF" />
  </Svg>
);

export const HomeNursingIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Hair */}
    <Path d="M14,22 C14,12 34,12 34,22 L35,30 L13,30 Z" fill="#14231B" />
    {/* Face */}
    <Circle cx="24" cy="22" r="7.5" fill="#FDE68A" />
    {/* Nurse cap */}
    <Path d="M16,15 L18,9 L30,9 L32,15 Z" fill="#FFFFFF" stroke="#006B32" strokeWidth="1.8" />
    <Path d="M24,10.5 L24,14 M22.2,12.2 L25.8,12.2" stroke="#00843D" strokeWidth="1.8" strokeLinecap="round" />
    {/* Shoulders / Green Scrubs */}
    <Path d="M12,41 C12,33 36,33 36,41 Z" fill="#00843D" />
    <Path d="M19,34 L24,39 L29,34 Z" fill="#FFFFFF" />
  </Svg>
);

export const DoctorAtHomeIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Hair & Face */}
    <Path d="M16,17 C16,10 32,10 32,17 Z" fill="#3B4F44" />
    <Circle cx="24" cy="19" r="7" fill="#FDE68A" />
    {/* White Coat & Green Shirt */}
    <Path d="M10,41 C10,32 38,32 38,41 Z" fill="#FFFFFF" stroke="#006B32" strokeWidth="2" />
    <Path d="M20,32 L24,40 L28,32 Z" fill="#00843D" />
    {/* Stethoscope */}
    <Path d="M18,30 C18,38 30,38 30,30" fill="none" stroke="#14231B" strokeWidth="2" strokeLinecap="round" />
    <Circle cx="30" cy="34" r="2.2" fill="#006B32" />
  </Svg>
);

// Screen 3 Top Hero Pill Icon (Phone + Tapping Hand)
export const OneTapCircleIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <Svg width={size} height={size} viewBox="0 0 60 60">
    <Circle cx="30" cy="30" r="28" fill="#00843D" stroke="#FFFFFF" strokeWidth="2.5" />
    {/* Phone outline */}
    <Rect x="18" y="13" width="20" height="32" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
    <Line x1="25" y1="16" x2="31" y2="16" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    {/* Burst rays around tap */}
    <Line x1="28" y1="22" x2="28" y2="25" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="22" y1="26" x2="25" y2="27.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="34" y1="26" x2="31" y2="27.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    {/* Hand tapping */}
    <Path
      d="M27,28 L27,37 L24,35 C22.5,34 21,36 22.5,37.5 L28,44 L36,44 L38,36 C38,34 36,33 34,34 L34,32 C34,30.5 32,30 30.5,31 L30.5,28 C30.5,26 27,26 27,28 Z"
      fill="#DDF8E8"
      stroke="#006B32"
      strokeWidth="1.4"
    />
  </Svg>
);

// Screen 3 Service Icons
export const ConsultDoctorsIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Stethoscope U-tube */}
    <Path d="M14,10 L14,21 C14,28 28,28 28,21 L28,10" fill="none" stroke="#00843D" strokeWidth="3.2" strokeLinecap="round" />
    <Circle cx="14" cy="10" r="2.2" fill="#006B32" />
    <Circle cx="28" cy="10" r="2.2" fill="#006B32" />
    {/* Bottom hose & chestpiece */}
    <Path d="M21,26 L21,33 C21,39 34,39 34,32 L34,27" fill="none" stroke="#00843D" strokeWidth="3" strokeLinecap="round" />
    <Circle cx="34" cy="24" r="4.5" fill="#006B32" stroke="#FFFFFF" strokeWidth="1.5" />
  </Svg>
);

export const LabTestsIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <G transform="rotate(28 22 24)">
      <Rect x="16" y="8" width="12" height="30" rx="6" fill="#FFFFFF" stroke="#006B32" strokeWidth="2.6" />
      <Path d="M17.5,24 L26.5,24 L26.5,32 C26.5,35 17.5,35 17.5,32 Z" fill="#DC2626" />
      <Rect x="14" y="7" width="16" height="4" rx="2" fill="#00843D" />
    </G>
    {/* Blood drop */}
    <Path
      d="M36,22 C36,22 41,28 41,31.5 C41,34.5 38.8,37 36,37 C33.2,37 31,34.5 31,31.5 C31,28 36,22 36,22 Z"
      fill="#DC2626"
    />
  </Svg>
);

export const HealthRecordsIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Folder back tab */}
    <Path d="M8,12 L20,12 L24,16 L40,16 L40,37 L8,37 Z" fill="#006B32" />
    {/* Light green document peeking out */}
    <Rect x="13" y="9" width="20" height="8" rx="1.5" fill="#DDF8E8" stroke="#006B32" strokeWidth="1.5" />
    {/* Folder front */}
    <Rect x="8" y="16" width="32" height="21" rx="3" fill="#00843D" />
    {/* White Medical Cross */}
    <Rect x="22" y="21" width="4" height="11" rx="0.8" fill="#FFFFFF" />
    <Rect x="18.5" y="24.5" width="11" height="4" rx="0.8" fill="#FFFFFF" />
  </Svg>
);

export const SmallCheckBadge: React.FC = () => (
  <View style={styles.checkBadge}>
    <Svg width={15} height={15} viewBox="0 0 16 16">
      <Circle cx="8" cy="8" r="8" fill="#00843D" />
      <Path d="M4.5,8 L7,10.5 L11.5,5.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  topWave: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },
  heroDivider: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    zIndex: 6,
  },
  bottomWave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: 1,
  },
  checkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    zIndex: 4,
  },
});
