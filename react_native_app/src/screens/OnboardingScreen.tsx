import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Better Health\nA Healthier You',
    subtitle: 'Get the best healthcare at your fingertips with Dr Jhatka Medicare.',
    image: AppAssets.onboardingDoctor,
  },
  {
    id: '2',
    title: '24/7 Rapid Care\nAt Your Doorstep',
    subtitle: 'Fastest emergency ambulance, home nursing and ICU setup within minutes.',
    image: AppAssets.onboardingPhysiotherapy,
  },
  {
    id: '3',
    title: 'Verified Doctors\n& Lab Diagnostics',
    subtitle: 'Consult experienced specialists and get NABL certified blood tests at home.',
    image: AppAssets.onboardingFamily,
  },
];

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const flatListRef = useRef<FlatList>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const navigateToLogin = useCallback(() => {
    navigation.replace('Login');
  }, [navigation]);

  const handleBack = useCallback(() => {
    if (currentPage > 0) {
      const prev = currentPage - 1;
      flatListRef.current?.scrollToIndex({ index: prev, animated: true });
      setCurrentPage(prev);
      return true;
    }
    return false;
  }, [currentPage]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const onNext = () => {
    if (currentPage < SLIDES.length - 1) {
      const next = currentPage + 1;
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrentPage(next);
    } else {
      navigateToLogin();
    }
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setCurrentPage(page);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        {currentPage > 0 ? (
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <MaterialIcons name="arrow-back-ios-new" size={20} color={AppColors.textDark} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <TouchableOpacity onPress={navigateToLogin} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <View style={styles.photoCircle}>
              <Image source={item.image} style={styles.photo} resizeMode="cover" />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Pagination Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, idx) => {
          const isSelected = currentPage === idx;
          return (
            <View
              key={idx}
              style={[styles.dot, isSelected ? styles.dotActive : styles.dotInactive]}
            />
          );
        })}
      </View>

      {/* Next / Get Started Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity activeOpacity={0.85} onPress={onNext} style={styles.nextBtn}>
          <Text style={styles.nextBtnText}>
            {currentPage === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    height: 48,
  },
  backBtn: {
    padding: 8,
  },
  backPlaceholder: {
    width: 36,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  skipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.textLight,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  photoCircle: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 3,
    borderColor: AppColors.mintStroke,
    overflow: 'hidden',
    marginBottom: 38,
    ...createShadow(AppColors.primaryDark, 0.14, 24, 8, 6),
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontFamily: FontFamily.extraBold,
    fontSize: 26,
    color: AppColors.textDark,
    textAlign: 'center',
    lineHeight: 32.5,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textMedium,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: AppColors.primaryDark,
  },
  dotInactive: {
    width: 8,
    backgroundColor: AppColors.mintBorder,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  nextBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
