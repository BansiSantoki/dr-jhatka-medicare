import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated, StatusBar } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

type SplashScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

interface Props {
  navigation: SplashScreenNavigationProp;
}

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { hasOnboarded, isLoggedIn } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(textFadeAnim, {
        toValue: 1,
        duration: 1200,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Continuous pulse for heart
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    // 3. Navigation timeout (2.6s)
    const timer = setTimeout(() => {
      if (!hasOnboarded) {
        navigation.replace('Onboarding');
      } else if (!isLoggedIn) {
        navigation.replace('Login');
      } else {
        navigation.replace('MainTabs');
      }
    }, 2600);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [hasOnboarded, isLoggedIn, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Decorative Top Green Wave Curve */}
      <View style={styles.topCurveContainer}>
        <View style={styles.topCurveDark} />
        <View style={styles.topCurveLight} />
      </View>

      <View style={styles.centerContent}>
        {/* Logo in Thin Green Circular Border */}
        <Animated.View
          style={[
            styles.logoCircle,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Image source={AppAssets.dmLogo} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        {/* Branding Typography */}
        <Animated.View style={[styles.brandContainer, { opacity: textFadeAnim }]}>
          <Text style={styles.brandTitle}>Dr Jhatka</Text>
          <Text style={styles.brandSubtitle}>MEDICARE</Text>
          <View style={styles.dividerLine} />
          <Text style={styles.brandTagline}>Your Health, Our Priority</Text>

          {/* ECG Heartbeat Line Graphic with Heart & Medical Cross */}
          <View style={styles.ecgContainer}>
            <View style={styles.ecgLine} />
            <Animated.View style={[styles.heartIconWrap, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.heartIcon}>💚</Text>
            </Animated.View>
            <View style={styles.ecgLine} />
          </View>
        </Animated.View>
      </View>

      {/* Decorative Bottom Green Wave Curve */}
      <View style={styles.bottomCurveContainer}>
        <View style={styles.bottomCurveLight} />
        <View style={styles.bottomCurveDark} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  topCurveContainer: {
    position: 'absolute',
    top: -60,
    left: -40,
    right: -40,
    height: 140,
  },
  topCurveDark: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: '#005B32',
    borderBottomLeftRadius: 180,
    borderBottomRightRadius: 220,
    opacity: 0.15,
  },
  topCurveLight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: -20,
    height: 100,
    backgroundColor: '#00A859',
    borderBottomLeftRadius: 160,
    borderBottomRightRadius: 200,
    opacity: 0.12,
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 2.5,
    borderColor: '#087A3D',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    shadowColor: '#087A3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 28,
  },
  logo: {
    width: 130,
    height: 130,
  },
  brandContainer: {
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#005B32',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#087A3D',
    letterSpacing: 4,
    marginTop: -2,
    marginBottom: 8,
  },
  dividerLine: {
    width: 120,
    height: 2,
    backgroundColor: '#C7EBD4',
    marginBottom: 10,
  },
  brandTagline: {
    fontSize: 15,
    fontStyle: 'italic',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  ecgContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 180,
    marginTop: 8,
  },
  ecgLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#087A3D',
    borderRadius: 1,
  },
  heartIconWrap: {
    marginHorizontal: 8,
  },
  heartIcon: {
    fontSize: 20,
  },
  bottomCurveContainer: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    right: -40,
    height: 140,
  },
  bottomCurveLight: {
    position: 'absolute',
    bottom: 0,
    left: -20,
    right: 20,
    height: 110,
    backgroundColor: '#00A859',
    borderTopLeftRadius: 200,
    borderTopRightRadius: 160,
    opacity: 0.12,
  },
  bottomCurveDark: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 130,
    backgroundColor: '#005B32',
    borderTopLeftRadius: 220,
    borderTopRightRadius: 180,
    opacity: 0.15,
  },
});
