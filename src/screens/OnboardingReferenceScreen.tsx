import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppAssets } from '../constants/assets';
import { createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { LocalStorageRepository } from '../repositories/localStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const BRAND_PRIMARY_GREEN = '#00843D';
const BRAND_DARK_GREEN = '#006B35';

const ONBOARDING_SLIDES = [
  {
    id: '1',
    image: AppAssets.onboardingReference1,
    accessibilityLabel:
      'Quick Healthcare at Your Doorstep. 30 Min Quick Response. Book Service, Our Team Is On The Way, Get Care at Home.',
  },
  {
    id: '2',
    image: AppAssets.onboardingReference2,
    accessibilityLabel:
      '24/7 Rapid Healthcare. Help Is Always On The Way. Ambulance Service, Home Nursing, Doctor at Home.',
  },
  {
    id: '3',
    image: AppAssets.onboardingReference3,
    accessibilityLabel:
      'Your Health, One Tap Away. Book Doctors, Lab Tests and Access Your Health Records Easily.',
  },
] as const;

type OnboardingSlide = (typeof ONBOARDING_SLIDES)[number];

export const OnboardingReferenceScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isLoggedIn, authToken, authHydrated } = useApp();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const [currentPage, setCurrentPage] = useState(0);

  const finishOnboarding = useCallback(async () => {
    await LocalStorageRepository.setOnboarded(true);
    if (authHydrated && isLoggedIn && authToken) {
      navigation.replace('MainTabs');
    } else {
      navigation.replace('Login');
    }
  }, [authHydrated, authToken, isLoggedIn, navigation]);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= ONBOARDING_SLIDES.length) return;
      listRef.current?.scrollToIndex({ index, animated: true });
      setCurrentPage(index);
    },
    []
  );

  const handleBack = useCallback(() => {
    if (currentPage === 0) return false;
    goToSlide(currentPage - 1);
    return true;
  }, [currentPage, goToSlide]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', handleBack);
    return () => subscription.remove();
  }, [handleBack]);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) return;
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    if (page >= 0 && page < ONBOARDING_SLIDES.length) {
      setCurrentPage(page);
    }
  };

  const handleNext = () => {
    if (currentPage < ONBOARDING_SLIDES.length - 1) {
      goToSlide(currentPage + 1);
    } else {
      finishOnboarding();
    }
  };

  const isLastSlide = currentPage === ONBOARDING_SLIDES.length - 1;
  const safeWidth = Math.max(width, 1);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Top-Right Skip Action */}
      <TouchableOpacity
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Skip onboarding"
        onPress={finishOnboarding}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[styles.skipButton, { top: Math.max(insets.top, 12) + 8 }]}
      >
        <Text style={styles.skipText}>Skip</Text>
        <MaterialIcons name="arrow-forward-ios" size={11} color={BRAND_DARK_GREEN} style={styles.skipIcon} />
      </TouchableOpacity>

      {/* Full-Screen Reference Onboarding Slides */}
      <Animated.FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        initialNumToRender={3}
        windowSize={3}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item, index }) => (
          <View
            accessible
            accessibilityLabel={`Onboarding screen ${index + 1} of ${ONBOARDING_SLIDES.length}: ${item.accessibilityLabel}`}
            style={[styles.slideWrap, { width, height }]}
          >
            <Image source={item.image} style={styles.image} resizeMode="contain" />
          </View>
        )}
      />

      {/* Bottom Pagination Dots & Next / Get Started CTA */}
      <View
        pointerEvents="box-none"
        style={[styles.footerBar, { bottom: Math.max(insets.bottom, 10) + 10 }]}
      >
        <View style={styles.dotsPill}>
          {ONBOARDING_SLIDES.map((slide, idx) => {
            const inputRange = [
              (idx - 1) * safeWidth,
              idx * safeWidth,
              (idx + 1) * safeWidth,
            ];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 24, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.38, 1, 0.38],
              extrapolate: 'clamp',
            });
            return (
              <TouchableOpacity
                key={slide.id}
                activeOpacity={0.8}
                onPress={() => goToSlide(idx)}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                accessibilityRole="button"
                accessibilityLabel={`Go to onboarding screen ${idx + 1}`}
              >
                <Animated.View
                  style={[
                    styles.dot,
                    {
                      width: dotWidth,
                      opacity: dotOpacity,
                      backgroundColor: BRAND_DARK_GREEN,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={isLastSlide ? 'Get Started' : 'Next screen'}
          onPress={handleNext}
          style={styles.ctaShadowWrap}
        >
          <LinearGradient
            colors={[BRAND_PRIMARY_GREEN, BRAND_DARK_GREEN]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>{isLastSlide ? 'Get Started' : 'Next'}</Text>
            <MaterialIcons
              name={isLastSlide ? 'check-circle' : 'arrow-forward'}
              size={17}
              color="#FFFFFF"
              style={styles.ctaIcon}
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  slideWrap: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  skipButton: {
    position: 'absolute',
    right: 16,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#BCE6CD',
    ...createShadow('#005B32', 0.14, 6, 2, 4),
  },
  skipText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: BRAND_DARK_GREEN,
  },
  skipIcon: {
    marginLeft: 3,
  },
  footerBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dotsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCEFE3',
    ...createShadow('#005B32', 0.12, 6, 2, 4),
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  ctaShadowWrap: {
    borderRadius: 22,
    ...createShadow('#005B32', 0.25, 8, 3, 5),
  },
  ctaButton: {
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  ctaText: {
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  ctaIcon: {
    marginLeft: 6,
  },
});
