import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Rect, Stop, G } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { isLoggedIn, authToken, authHydrated } = useApp();
  const authStateRef = useRef({ isLoggedIn, authToken, authHydrated });
  authStateRef.current = { isLoggedIn, authToken, authHydrated };
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  const circleDiameter = Math.min(screenWidth * 0.52, Math.min(screenHeight * 0.25, 230));
  const brandTitleSize = Math.min(screenWidth * 0.082, 34);
  const medicareSubtitleSize = Math.min(screenWidth * 0.038, 15);
  const taglineSize = Math.min(screenWidth * 0.042, 17);
  const ecgWidth = Math.min(screenWidth * 0.8, 310);

  const logoFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(18)).current;
  const ecgFade = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1.0)).current;
  const [waveShift, setWaveShift] = useState(0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoFade, {
        toValue: 1,
        duration: 825,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 975,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(525),
        Animated.parallel([
          Animated.timing(textFade, {
            toValue: 1,
            duration: 750,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(textSlide, {
            toValue: 0,
            duration: 750,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(750),
        Animated.timing(ecgFade, {
          toValue: 1,
          duration: 750,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    let frame = 0;
    const waveInterval = setInterval(() => {
      frame += 0.12;
      setWaveShift(Math.sin(frame) * 3);
    }, 50);

    const navTimer = setTimeout(() => {
      const { isLoggedIn: loggedIn, authToken: token, authHydrated: hydrated } = authStateRef.current;
      if (hydrated && loggedIn && token) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Onboarding');
      }
    }, 2600);

    return () => {
      clearTimeout(navTimer);
      clearInterval(waveInterval);
      pulseLoop.stop();
    };
  }, [ecgFade, logoFade, logoScale, navigation, pulseAnim, textFade, textSlide]);

  const w = screenWidth;
  const h = screenHeight;
  const cx = w * 0.84;
  const cy = h * 0.11;
  const hx = w * 0.24;
  const hy = h * 0.86;

  // ECG dimensions
  const ecgH = 52;
  const ecx = ecgWidth / 2;
  const ecy = ecgH / 2;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Background SVG Waves & Watermarks */}
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F0FDF4" stopOpacity="1" />
            <Stop offset="0.18" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="0.82" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="1" stopColor="#F0FDF4" stopOpacity="1" />
          </SvgGradient>
          <SvgGradient id="leftGlow" x1="0" y1="0.5" x2="1" y2="0.5">
            <Stop offset="0" stopColor="#A7F3D0" stopOpacity="0.2" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </SvgGradient>
        </Defs>

        <Rect x={0} y={0} width={w} height={h} fill="url(#bgGrad)" />
        <Rect x={0} y={0} width={w * 0.25} height={h} fill="url(#leftGlow)" />

        {/* Top-Right Medical Cross Watermark */}
        <Rect x={cx - 16} y={cy - 48} width={32} height={96} rx={14} fill="#10B981" fillOpacity={0.18} />
        <Rect x={cx - 48} y={cy - 16} width={96} height={32} rx={14} fill="#10B981" fillOpacity={0.18} />

        {/* Bottom-Left Healthcare Home Watermark */}
        <G opacity={0.2}>
          <Rect x={hx + 15} y={hy - 34} width={10} height={18} rx={2} fill="#10B981" />
          <Path
            d={`M ${hx - 48} ${hy + 2} L ${hx} ${hy - 38} L ${hx + 48} ${hy + 2}`}
            stroke="#10B981"
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Rect
            x={hx - 36}
            y={hy + 4}
            width={72}
            height={44}
            rx={6}
            stroke="#10B981"
            strokeWidth={6.5}
            fill="none"
          />
          <Rect x={hx - 4.5} y={hy + 13} width={9} height={26} rx={2.5} fill="#10B981" />
          <Rect x={hx - 13} y={hy + 21.5} width={26} height={9} rx={2.5} fill="#10B981" />
        </G>

        {/* Top Layered Waves */}
        <Path
          d={`M 0 0 L 0 ${h * 0.255 + waveShift} C ${w * 0.12} ${h * 0.245 + waveShift}, ${w * 0.28} ${h * 0.14 + waveShift}, ${w * 0.48} ${h * 0.08} C ${w * 0.62} ${h * 0.035}, ${w * 0.76} 0, ${w * 0.9} 0 Z`}
          fill="#72DA8B"
          fillOpacity={0.85}
        />
        <Path
          d={`M 0 0 L 0 ${h * 0.23 + waveShift * 0.5} C ${w * 0.14} ${h * 0.21 + waveShift * 0.5}, ${w * 0.26} ${h * 0.11}, ${w * 0.46} ${h * 0.065} C ${w * 0.58} ${h * 0.025}, ${w * 0.7} 0, ${w * 0.82} 0 Z`}
          fill="#008744"
        />
        <Path
          d={`M 0 0 L 0 ${h * 0.165} C ${w * 0.12} ${h * 0.17}, ${w * 0.24} ${h * 0.08}, ${w * 0.42} ${h * 0.045} C ${w * 0.52} ${h * 0.015}, ${w * 0.6} 0, ${w * 0.68} 0 Z`}
          fill="#004D25"
        />

        {/* Bottom Layered Waves */}
        <Path
          d={`M 0 ${h} L 0 ${h * 0.91 - waveShift} C ${w * 0.18} ${h * 0.93 - waveShift}, ${w * 0.38} ${h * 0.965}, ${w * 0.62} ${h * 0.915} C ${w * 0.8} ${h * 0.87}, ${w * 0.92} ${h * 0.76}, ${w} ${h * 0.72 - waveShift} L ${w} ${h} Z`}
          fill="#72DA8B"
          fillOpacity={0.85}
        />
        <Path
          d={`M 0 ${h} L 0 ${h * 0.935 - waveShift * 0.5} C ${w * 0.22} ${h * 0.95 - waveShift * 0.5}, ${w * 0.42} ${h * 0.975}, ${w * 0.65} ${h * 0.93} C ${w * 0.82} ${h * 0.89}, ${w * 0.93} ${h * 0.79}, ${w} ${h * 0.75 - waveShift * 0.5} L ${w} ${h} Z`}
          fill="#008744"
        />
        <Path
          d={`M 0 ${h} L 0 ${h * 0.96} C ${w * 0.25} ${h * 0.975}, ${w * 0.48} ${h * 0.985}, ${w * 0.68} ${h * 0.955} C ${w * 0.84} ${h * 0.92}, ${w * 0.94} ${h * 0.84}, ${w} ${h * 0.8} L ${w} ${h} Z`}
          fill="#004D25"
        />
      </Svg>

      <SafeAreaView style={styles.safeContent}>
        <View style={styles.centerWrapper}>
          {/* Circular Logo */}
          <Animated.View
            style={[
              styles.logoCircle,
              {
                width: circleDiameter,
                height: circleDiameter,
                borderRadius: circleDiameter / 2,
                padding: circleDiameter * 0.12,
                opacity: logoFade,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image source={AppAssets.dmLogo} style={styles.logoImage} resizeMode="contain" />
          </Animated.View>

          <View style={{ height: h * 0.032 }} />

          {/* Brand Typography */}
          <Animated.View
            style={[
              styles.brandTextWrap,
              {
                opacity: textFade,
                transform: [{ translateY: textSlide }],
              },
            ]}
          >
            <Text style={[styles.brandTitle, { fontSize: brandTitleSize }]}>Dr Jhatka</Text>

            <View style={styles.medicareRow}>
              <View style={styles.medicareLine} />
              <Text style={[styles.medicareSubtitle, { fontSize: medicareSubtitleSize }]}>
                MEDICARE
              </Text>
              <View style={styles.medicareLine} />
            </View>

            <Text style={[styles.tagline, { fontSize: taglineSize }]}>
              Your Health, Our Priority
            </Text>
          </Animated.View>

          <View style={{ height: h * 0.038 }} />

          {/* ECG Line + Pulsing Heart Badge */}
          <Animated.View style={[styles.ecgWrap, { width: ecgWidth, height: ecgH, opacity: ecgFade }]}>
            <Svg width={ecgWidth} height={ecgH} style={StyleSheet.absoluteFill}>
              <Path
                d={`M ${ecx - 130} ${ecy} L ${ecx - 72} ${ecy} L ${ecx - 65} ${ecy + 4} L ${ecx - 54} ${ecy - 20} L ${ecx - 44} ${ecy + 22} L ${ecx - 36} ${ecy - 8} L ${ecx - 28} ${ecy} L ${ecx - 19} ${ecy}`}
                stroke="#008744"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <Path
                d={`M ${ecx + 19} ${ecy} L ${ecx + 28} ${ecy} L ${ecx + 36} ${ecy + 4} L ${ecx + 46} ${ecy - 20} L ${ecx + 56} ${ecy + 22} L ${ecx + 64} ${ecy - 8} L ${ecx + 72} ${ecy} L ${ecx + 130} ${ecy}`}
                stroke="#008744"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>

            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Svg width={44} height={44} viewBox="-22 -22 44 44">
                <Path
                  d="M 0 13 C -18 4, -20 -10, -9 -14 C -4 -16, 0 -10, 0 -6 C 0 -10, 4 -16, 9 -14 C 20 -10, 18 4, 0 13 Z"
                  fill="#008744"
                />
                <Path
                  d="M 0 -6.5 L 0 4.5 M -5.5 -1 L 5.5 -1"
                  stroke="#FFFFFF"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeContent: {
    flex: 1,
  },
  centerWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoCircle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3.5,
    borderColor: '#008744',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...createShadow('#008744', 0.14, 20, 6, 8),
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  brandTextWrap: {
    alignItems: 'center',
  },
  brandTitle: {
    fontFamily: FontFamily.extraBold,
    color: '#00582B',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  medicareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  medicareLine: {
    width: 36,
    height: 2.2,
    backgroundColor: '#007A3D',
    borderRadius: 2,
  },
  medicareSubtitle: {
    fontFamily: FontFamily.extraBold,
    color: '#00582B',
    letterSpacing: 5.5,
    marginLeft: 8,
    marginRight: 2,
  },
  tagline: {
    fontFamily: FontFamily.semiBold,
    fontStyle: 'italic',
    color: '#00582B',
    letterSpacing: 0.2,
    marginTop: 12,
    textAlign: 'center',
  },
  ecgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
