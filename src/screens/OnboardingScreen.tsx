import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  FlatList,
  Image,
  ImageSourcePropType,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { LocalStorageRepository } from '../repositories/localStorage';
import {
  AccentBurstSvg,
  AmbulanceServiceIcon,
  BookServiceIcon,
  BottomWaveSvg,
  CareAtHomeIcon,
  ConsultDoctorsIcon,
  DoctorAtHomeIcon,
  HealthRecordsIcon,
  HeroWaveDividerSvg,
  HomeNursingIcon,
  LabTestsIcon,
  ONBOARDING_COLORS,
  OneTapCircleIcon,
  OrangeSwooshSvg,
  SmallCheckBadge,
  SpeedLinesSvg,
  StopwatchBadgeIcon,
  TeamOnTheWayIcon,
  TopCornerWaveSvg,
} from '../components/OnboardingGraphics';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

type SlideId = '1' | '2' | '3';

interface SlideMeta {
  id: SlideId;
  accessibilityLabel: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: '1',
    accessibilityLabel:
      'Quick Healthcare at Your Doorstep. 30 Min Quick Response. Book Service, Our Team Is On The Way, Get Care at Home.',
  },
  {
    id: '2',
    accessibilityLabel:
      '24/7 Rapid Healthcare. Help Is Always On The Way. Ambulance Service, Home Nursing, Doctor at Home.',
  },
  {
    id: '3',
    accessibilityLabel:
      'Your Health, One Tap Away. Book Doctors, Lab Tests and Access Your Health Records Easily.',
  },
];

const HERO_ASPECT_W = 4;
const HERO_ASPECT_H = 3;

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

interface AspectHeroImageProps {
  source: ImageSourcePropType;
  containerWidth: number;
  containerHeight: number;
  horizontalBias?: number; // 0 = left aligned, 0.5 = centered, 1 = right aligned
  verticalBias?: number; // 0 = top aligned, 0.5 = centered
}

/**
 * Renders a 4:3 photographic hero image without distortion, preserving faces and subjects
 * cleanly across all Android screen sizes.
 */
const AspectHeroImage: React.FC<AspectHeroImageProps> = ({
  source,
  containerWidth,
  containerHeight,
  horizontalBias = 0.5,
  verticalBias = 0.1,
}) => {
  const scale = Math.max(
    containerWidth / HERO_ASPECT_W,
    containerHeight / HERO_ASPECT_H
  );
  const imgWidth = scale * HERO_ASPECT_W;
  const imgHeight = scale * HERO_ASPECT_H;
  const overflowX = Math.max(0, imgWidth - containerWidth);
  const overflowY = Math.max(0, imgHeight - containerHeight);

  return (
    <Image
      source={source}
      resizeMode="cover"
      style={{
        position: 'absolute',
        width: imgWidth,
        height: imgHeight,
        left: -overflowX * horizontalBias,
        top: -overflowY * verticalBias,
      }}
    />
  );
};

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isLoggedIn, authToken, authHydrated } = useApp();
  const flatListRef = useRef<FlatList<SlideMeta>>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const [currentPage, setCurrentPage] = useState(0);

  const isCompactHeight = screenHeight < 710;
  const isNarrowWidth = screenWidth < 375;

  const heroHeight1 = clamp(
    screenHeight * (isCompactHeight ? 0.43 : 0.475),
    248,
    430
  );
  const heroHeight23 = clamp(
    screenHeight * (isCompactHeight ? 0.34 : 0.385),
    205,
    350
  );

  const footerBottomPad = Math.max(insets.bottom, 10) + 26;
  const topBarTop = Math.max(insets.top, 12) + 4;

  const finishOnboarding = useCallback(async () => {
    await LocalStorageRepository.setOnboarded(true);
    if (authHydrated && isLoggedIn && authToken) {
      navigation.replace('MainTabs');
    } else {
      navigation.replace('Login');
    }
  }, [authHydrated, authToken, isLoggedIn, navigation]);

  const goToSlide = useCallback((index: number) => {
    if (index < 0 || index >= SLIDES.length) return;
    flatListRef.current?.scrollToIndex({ index, animated: true });
    setCurrentPage(index);
  }, []);

  const handleBack = useCallback(() => {
    if (currentPage > 0) {
      goToSlide(currentPage - 1);
      return true;
    }
    return false;
  }, [currentPage, goToSlide]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const onNext = () => {
    if (currentPage < SLIDES.length - 1) {
      goToSlide(currentPage + 1);
    } else {
      finishOnboarding();
    }
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (screenWidth <= 0) return;
    const page = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    if (page >= 0 && page < SLIDES.length) {
      setCurrentPage(page);
    }
  };

  const renderSlide1 = () => (
    <View style={[styles.slideContainer, { width: screenWidth }]}>
      {/* Hero Section: Indian Female Doctor + Modern Hospital + Headline Overlay */}
      <View style={[styles.heroWrap, { height: heroHeight1 }]}>
        <AspectHeroImage
          source={AppAssets.onboardingStep1Hero}
          containerWidth={screenWidth}
          containerHeight={heroHeight1}
          horizontalBias={0.06}
          verticalBias={0.05}
        />

        {/* Soft white-mint horizontal scrim on right half so headline pops cleanly */}
        <LinearGradient
          colors={[
            'rgba(255,255,255,0)',
            'rgba(242,251,246,0.68)',
            'rgba(255,255,255,0.9)',
          ]}
          locations={[0.32, 0.56, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Right Side Headline + 30 Min Quick Response */}
        <View
          style={[
            styles.slide1HeroContent,
            {
              paddingTop: topBarTop + (isCompactHeight ? 32 : 42),
              paddingBottom: 34,
            },
          ]}
        >
          {/* Speed Lines + Quick Pill */}
          <View style={styles.quickRow}>
            <SpeedLinesSvg />
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.quickPill, isCompactHeight && { paddingHorizontal: 14, paddingVertical: 2 }]}
            >
              <Text style={[styles.quickPillText, isCompactHeight && { fontSize: 18 }]}>
                Quick
              </Text>
            </LinearGradient>
          </View>

          <Text
            style={[
              styles.heroHealthcareText,
              isCompactHeight && { fontSize: 22, lineHeight: 26 },
              isNarrowWidth && { fontSize: 23 },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            Healthcare
          </Text>
          <Text
            style={[
              styles.heroDoorstepText,
              isCompactHeight && { fontSize: 16, lineHeight: 20 },
              isNarrowWidth && { fontSize: 16.5 },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            at Your Doorstep
          </Text>

          <View style={styles.swooshWrap}>
            <OrangeSwooshSvg width={Math.min(screenWidth * 0.44, 170)} />
          </View>

          {/* 30 Min* Quick Response Highlight Badge */}
          <View style={styles.stopwatchBadgeRow}>
            <View style={styles.stopwatchOverlap}>
              <StopwatchBadgeIcon size={isCompactHeight ? 42 : 48} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.responsePill,
                isCompactHeight && { paddingVertical: 5, paddingRight: 10 },
              ]}
            >
              <Text
                style={[styles.responseMainText, isCompactHeight && { fontSize: 15, lineHeight: 18 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                30 Min*
              </Text>
              <Text
                style={[styles.responseSubText, isCompactHeight && { fontSize: 9.5 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Quick Response
              </Text>
            </LinearGradient>
          </View>
        </View>

        <HeroWaveDividerSvg width={screenWidth} />
      </View>

      {/* Lower Body: 3 Process Feature Cards */}
      <View style={[styles.lowerBody, { justifyContent: 'center' }]}>
        <View style={styles.threeCardFlowRow}>
          {/* Card 1 */}
          <View style={[styles.flowCard, isCompactHeight && styles.flowCardCompact]}>
            <View style={[styles.flowIconWrap, isCompactHeight && { height: 40, marginBottom: 4 }]}>
              <BookServiceIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardGreenTitlePill}
            >
              <Text style={styles.cardGreenTitleText}>Book{'\n'}Service</Text>
            </LinearGradient>
            <Text style={[styles.flowCardDesc, isCompactHeight && { fontSize: 9.3, lineHeight: 12 }]}>
              Choose your service and book in minutes.
            </Text>
          </View>

          <Text style={styles.chevronConnector}>»</Text>

          {/* Card 2 */}
          <View style={[styles.flowCard, isCompactHeight && styles.flowCardCompact]}>
            <View style={[styles.flowIconWrap, isCompactHeight && { height: 40, marginBottom: 4 }]}>
              <TeamOnTheWayIcon size={isCompactHeight ? 42 : 48} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardGreenTitlePill}
            >
              <Text style={styles.cardGreenTitleText} numberOfLines={2} adjustsFontSizeToFit>
                Our Team{'\n'}Is On The Way
              </Text>
            </LinearGradient>
            <Text style={[styles.flowCardDesc, isCompactHeight && { fontSize: 9.3, lineHeight: 12 }]}>
              Trusted professionals dispatched quickly.
            </Text>
          </View>

          <Text style={styles.chevronConnector}>»</Text>

          {/* Card 3 */}
          <View style={[styles.flowCard, isCompactHeight && styles.flowCardCompact]}>
            <View style={[styles.flowIconWrap, isCompactHeight && { height: 40, marginBottom: 4 }]}>
              <CareAtHomeIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardGreenTitlePill}
            >
              <Text style={styles.cardGreenTitleText}>Get Care{'\n'}at Home</Text>
            </LinearGradient>
            <Text style={[styles.flowCardDesc, isCompactHeight && { fontSize: 9.3, lineHeight: 12 }]}>
              Receive quality care safely at home.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSlide2 = () => (
    <View style={[styles.slideContainer, { width: screenWidth }]}>
      {/* Hero Section: Indian Healthcare Staff + Branded Ambulance Outdoors */}
      <View style={[styles.heroWrap, { height: heroHeight23 }]}>
        <AspectHeroImage
          source={AppAssets.onboardingStep2Hero}
          containerWidth={screenWidth}
          containerHeight={heroHeight23}
          horizontalBias={0.5}
          verticalBias={0.0}
        />
        <HeroWaveDividerSvg width={screenWidth} />
      </View>

      {/* Lower Body */}
      <View style={styles.lowerBody}>
        {/* Stopwatch + 24/7 Rapid Healthcare Pill */}
        <View style={styles.bannerPillWrap}>
          <View style={styles.bannerStopwatchWrap}>
            <StopwatchBadgeIcon size={isCompactHeight ? 46 : 54} />
          </View>
          <LinearGradient
            colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.rapidPill, isCompactHeight && { paddingVertical: 8 }]}
          >
            <Text
              style={[styles.rapidPillText, isCompactHeight && { fontSize: 16.5 }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              24/7 Rapid Healthcare
            </Text>
          </LinearGradient>
        </View>

        {/* Supporting Heading Pill */}
        <View style={styles.supportPillRow}>
          <View style={[styles.lightGreenPill, isCompactHeight && { paddingVertical: 5, paddingHorizontal: 14 }]}>
            <Text
              style={[styles.lightGreenPillText, isCompactHeight && { fontSize: 14.5 }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Help Is Always On The Way
            </Text>
          </View>
          <AccentBurstSvg />
        </View>

        {/* Description */}
        <Text
          style={[
            styles.slideDescription,
            isCompactHeight && { fontSize: 12.5, lineHeight: 17, marginVertical: 4 },
          ]}
        >
          Ambulance, Home Nursing & Doctor Care —{'\n'}Right at Your Doorstep.
        </Text>

        {/* 3 Service Cards */}
        <View style={styles.serviceCardsRow}>
          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <AmbulanceServiceIcon size={isCompactHeight ? 44 : 52} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Ambulance{'\n'}Service</Text>
            </LinearGradient>
          </View>

          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <HomeNursingIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Home{'\n'}Nursing</Text>
            </LinearGradient>
          </View>

          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <DoctorAtHomeIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Doctor{'\n'}at Home</Text>
            </LinearGradient>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSlide3 = () => (
    <View style={[styles.slideContainer, { width: screenWidth }]}>
      {/* Hero Section: Indian Male Doctor + Indian Family + Tablet */}
      <View style={[styles.heroWrap, { height: heroHeight23 }]}>
        <AspectHeroImage
          source={AppAssets.onboardingStep3Hero}
          containerWidth={screenWidth}
          containerHeight={heroHeight23}
          horizontalBias={0.5}
          verticalBias={0.14}
        />
        <HeroWaveDividerSvg width={screenWidth} />
      </View>

      {/* Lower Body */}
      <View style={styles.lowerBody}>
        {/* Dual-Tone Your Health, One Tap Away Header */}
        <View style={styles.oneTapRow}>
          <View style={styles.oneTapCircleWrap}>
            <OneTapCircleIcon size={isCompactHeight ? 50 : 58} />
          </View>

          <View style={styles.oneTapTextColumn}>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.yourHealthTopPill, isCompactHeight && { paddingVertical: 4 }]}
            >
              <Text
                style={[styles.yourHealthText, isCompactHeight && { fontSize: 16.5 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Your Health,
              </Text>
            </LinearGradient>
            <View style={[styles.oneTapBottomPill, isCompactHeight && { paddingVertical: 4 }]}>
              <Text
                style={[styles.oneTapBottomText, isCompactHeight && { fontSize: 16.5 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                One Tap Away
              </Text>
            </View>
          </View>

          <View style={{ marginLeft: 4 }}>
            <AccentBurstSvg />
          </View>
        </View>

        {/* Supporting Text */}
        <Text
          style={[
            styles.slideDescription,
            isCompactHeight && { fontSize: 12.5, lineHeight: 17, marginVertical: 4 },
          ]}
        >
          Book Doctors, Lab Tests & Access Your{'\n'}Health Records Easily.
        </Text>

        {/* 3 Feature Cards with Green Check Badges */}
        <View style={styles.serviceCardsRow}>
          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <SmallCheckBadge />
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <ConsultDoctorsIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Consult{'\n'}Doctors</Text>
            </LinearGradient>
          </View>

          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <SmallCheckBadge />
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <LabTestsIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Lab Tests{'\n'}at Home</Text>
            </LinearGradient>
          </View>

          <View style={[styles.serviceCard, isCompactHeight && styles.serviceCardCompact]}>
            <SmallCheckBadge />
            <View style={[styles.serviceIconArea, isCompactHeight && { height: 40, marginBottom: 5 }]}>
              <HealthRecordsIcon size={isCompactHeight ? 38 : 44} />
            </View>
            <LinearGradient
              colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.serviceCardPill}
            >
              <Text style={styles.serviceCardPillText}>Health{'\n'}Records</Text>
            </LinearGradient>
          </View>
        </View>
      </View>
    </View>
  );

  const safeWidth = Math.max(screenWidth, 1);
  const isLastSlide = currentPage === SLIDES.length - 1;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Decorative Top Left Curved Green Wave */}
      <TopCornerWaveSvg width={screenWidth} />

      {/* Floating Top Bar: Original Dr Jhatka Medicare Brand Badge + Back + Skip */}
      <View
        style={[styles.floatingTopBar, { top: topBarTop }]}
        pointerEvents="box-none"
      >
        <View style={styles.topLeftGroup}>
          <View style={styles.brandBadge}>
            <View style={styles.brandLogoCircle}>
              <Image
                source={AppAssets.dmLogo}
                style={styles.brandLogoImg}
                resizeMode="contain"
              />
            </View>
            <View>
              <Text style={styles.brandBadgeTitle}>Dr Jhatka</Text>
              <Text style={styles.brandBadgeSub}>MEDICARE</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={finishOnboarding}
          style={styles.skipPill}
          activeOpacity={0.85}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
        >
          <Text style={styles.skipText}>Skip</Text>
          <MaterialIcons
            name="arrow-forward-ios"
            size={11}
            color={ONBOARDING_COLORS.darkGreen}
            style={{ marginLeft: 3 }}
          />
        </TouchableOpacity>
      </View>

      {/* Horizontal Swipable Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        initialNumToRender={3}
        windowSize={3}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item, index }) => (
          <View
            accessible
            accessibilityLabel={`Onboarding screen ${index + 1} of ${SLIDES.length}: ${item.accessibilityLabel}`}
            style={{ width: screenWidth, flex: 1 }}
          >
            {item.id === '1'
              ? renderSlide1()
              : item.id === '2'
              ? renderSlide2()
              : renderSlide3()}
          </View>
        )}
        style={styles.flatList}
      />

      {/* Footer Area: 3 Animated Pagination Indicators + Next / Get Started CTA + Bottom Wave */}
      <View
        style={[
          styles.footerContainer,
          { paddingBottom: footerBottomPad },
        ]}
      >
        {/* 3 Pagination Indicators */}
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, idx) => {
            const inputRange = [
              (idx - 1) * safeWidth,
              idx * safeWidth,
              (idx + 1) * safeWidth,
            ];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [9, 26, 9],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.35, 1, 0.35],
              extrapolate: 'clamp',
            });
            return (
              <TouchableOpacity
                key={slide.id}
                activeOpacity={0.8}
                onPress={() => goToSlide(idx)}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={`Go to onboarding screen ${idx + 1}`}
              >
                <Animated.View
                  style={[
                    styles.dot,
                    {
                      width: dotWidth,
                      opacity: dotOpacity,
                      backgroundColor: ONBOARDING_COLORS.darkGreen,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Primary Action Button */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onNext}
          style={styles.ctaWrap}
          accessibilityRole="button"
          accessibilityLabel={isLastSlide ? 'Get Started' : 'Next screen'}
        >
          <LinearGradient
            colors={[ONBOARDING_COLORS.primaryGreen, ONBOARDING_COLORS.darkGreen]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.ctaButton, isCompactHeight && { height: 44, borderRadius: 22 }]}
          >
            <Text style={styles.ctaText}>
              {isLastSlide ? 'Get Started' : 'Next'}
            </Text>
            <MaterialIcons
              name={isLastSlide ? 'check-circle' : 'arrow-forward'}
              size={18}
              color={ONBOARDING_COLORS.white}
              style={{ marginLeft: 8 }}
            />
          </LinearGradient>
        </TouchableOpacity>

        <BottomWaveSvg width={screenWidth} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ONBOARDING_COLORS.white,
  },
  flatList: {
    flex: 1,
  },
  floatingTopBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: ONBOARDING_COLORS.cardBorder,
    gap: 7,
    ...createShadow('#006B32', 0.14, 8, 2, 4),
  },
  brandLogoCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: ONBOARDING_COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: ONBOARDING_COLORS.lightGreen,
    overflow: 'hidden',
  },
  brandLogoImg: {
    width: 24,
    height: 24,
  },
  brandBadgeTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 11.5,
    color: ONBOARDING_COLORS.darkGreen,
    lineHeight: 13.5,
  },
  brandBadgeSub: {
    fontFamily: FontFamily.bold,
    fontSize: 7.5,
    color: ONBOARDING_COLORS.primaryGreen,
    letterSpacing: 1.3,
    lineHeight: 9.5,
  },
  skipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ONBOARDING_COLORS.cardBorder,
    ...createShadow('#006B32', 0.14, 6, 2, 4),
  },
  skipText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: ONBOARDING_COLORS.darkGreen,
  },
  slideContainer: {
    flex: 1,
    backgroundColor: ONBOARDING_COLORS.white,
  },
  heroWrap: {
    width: '100%',
    position: 'relative',
    backgroundColor: ONBOARDING_COLORS.lightGreen,
    overflow: 'hidden',
  },
  slide1HeroContent: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 24,
    width: '50%',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  quickPill: {
    paddingHorizontal: 16,
    paddingVertical: 3,
    borderRadius: 16,
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.22, 6, 2, 3),
  },
  quickPillText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 21,
    color: ONBOARDING_COLORS.white,
    letterSpacing: -0.3,
  },
  heroHealthcareText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 26,
    color: ONBOARDING_COLORS.darkGreen,
    lineHeight: 30,
    letterSpacing: -0.6,
  },
  heroDoorstepText: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: ONBOARDING_COLORS.darkGreen,
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  swooshWrap: {
    marginTop: 2,
    marginBottom: 8,
  },
  stopwatchBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  stopwatchOverlap: {
    zIndex: 4,
    marginRight: -16,
  },
  responsePill: {
    paddingLeft: 20,
    paddingRight: 12,
    paddingVertical: 6,
    borderRadius: 14,
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.22, 8, 3, 4),
  },
  responseMainText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: ONBOARDING_COLORS.white,
    lineHeight: 20,
  },
  responseSubText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10.5,
    color: ONBOARDING_COLORS.lightGreen,
    lineHeight: 13,
  },
  lowerBody: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 4,
    justifyContent: 'space-evenly',
  },
  threeCardFlowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flowCard: {
    flex: 1,
    backgroundColor: ONBOARDING_COLORS.white,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: ONBOARDING_COLORS.cardBorder,
    paddingVertical: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.1, 8, 3, 3),
  },
  flowCardCompact: {
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 14,
  },
  flowIconWrap: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardGreenTitlePill: {
    width: '100%',
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  cardGreenTitleText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    lineHeight: 13.5,
    color: ONBOARDING_COLORS.white,
    textAlign: 'center',
  },
  flowCardDesc: {
    fontFamily: FontFamily.medium,
    fontSize: 9.8,
    lineHeight: 13,
    color: ONBOARDING_COLORS.text,
    textAlign: 'center',
  },
  chevronConnector: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: ONBOARDING_COLORS.darkGreen,
    marginHorizontal: 3,
  },
  bannerPillWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  bannerStopwatchWrap: {
    zIndex: 5,
    marginRight: -18,
  },
  rapidPill: {
    flex: 1,
    paddingLeft: 24,
    paddingRight: 16,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: 'center',
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.22, 8, 3, 4),
  },
  rapidPillText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: ONBOARDING_COLORS.white,
    letterSpacing: -0.2,
  },
  supportPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  lightGreenPill: {
    backgroundColor: ONBOARDING_COLORS.lightGreen,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ONBOARDING_COLORS.cardBorder,
  },
  lightGreenPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: ONBOARDING_COLORS.darkGreen,
    fontStyle: 'italic',
  },
  slideDescription: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    lineHeight: 19,
    color: ONBOARDING_COLORS.text,
    textAlign: 'center',
    marginVertical: 6,
    paddingHorizontal: 10,
  },
  serviceCardsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 8,
  },
  serviceCard: {
    flex: 1,
    backgroundColor: ONBOARDING_COLORS.white,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: ONBOARDING_COLORS.cardBorder,
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.1, 8, 3, 3),
  },
  serviceCardCompact: {
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: 5,
    borderRadius: 14,
  },
  serviceIconArea: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceCardPill: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceCardPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    lineHeight: 14.5,
    color: ONBOARDING_COLORS.white,
    textAlign: 'center',
  },
  oneTapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  oneTapCircleWrap: {
    zIndex: 6,
    marginRight: -16,
  },
  oneTapTextColumn: {
    flex: 1,
    alignItems: 'stretch',
  },
  yourHealthTopPill: {
    paddingLeft: 24,
    paddingRight: 16,
    paddingVertical: 5,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 8,
    alignItems: 'center',
  },
  yourHealthText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18.5,
    fontStyle: 'italic',
    color: ONBOARDING_COLORS.white,
  },
  oneTapBottomPill: {
    backgroundColor: ONBOARDING_COLORS.white,
    paddingLeft: 24,
    paddingRight: 16,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: -3,
    borderWidth: 1,
    borderColor: ONBOARDING_COLORS.cardBorder,
    alignItems: 'center',
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.12, 6, 2, 3),
  },
  oneTapBottomText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18.5,
    fontStyle: 'italic',
    color: ONBOARDING_COLORS.darkGreen,
  },
  footerContainer: {
    position: 'relative',
    backgroundColor: ONBOARDING_COLORS.white,
    paddingHorizontal: 24,
    paddingTop: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    zIndex: 4,
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  ctaWrap: {
    zIndex: 4,
  },
  ctaButton: {
    height: 46,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...createShadow(ONBOARDING_COLORS.darkGreen, 0.25, 8, 3, 4),
  },
  ctaText: {
    fontFamily: FontFamily.bold,
    fontSize: 15.5,
    color: ONBOARDING_COLORS.white,
  },
});
