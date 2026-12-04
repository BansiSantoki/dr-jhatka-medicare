import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { AppAssets } from '../constants/assets';
import { AppColors } from '../constants/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - 32;

interface HomeAutoBannerSliderProps {
  onPressAmbulance?: () => void;
  onPressPhysio?: () => void;
}

export const HomeAutoBannerSlider: React.FC<HomeAutoBannerSliderProps> = ({
  onPressAmbulance,
  onPressPhysio,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const scrollViewRef = useRef<any>(null);
  const isInteracting = useRef<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isInteracting.current && scrollViewRef.current) {
        const nextPage = (currentPage + 1) % 2;
        scrollViewRef.current.scrollTo({
          x: nextPage * BANNER_WIDTH,
          animated: true,
        });
        setCurrentPage(nextPage);
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [currentPage]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / BANNER_WIDTH);
    if (index >= 0 && index < 2 && index !== currentPage) {
      setCurrentPage(index);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onTouchStart={() => {
          isInteracting.current = true;
        }}
        onTouchEnd={() => {
          isInteracting.current = false;
        }}
        style={styles.scrollView}
      >
        {/* Slide 1: 24x7 Ambulance Service (Default Initial Slide) */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onPressAmbulance}
          style={[styles.slideCard, { width: BANNER_WIDTH }]}
        >
          <Image source={AppAssets.homeBannerAmbulance} style={styles.bannerImage} resizeMode="cover" />
          <View style={styles.bannerOverlay}>
            <View style={styles.tagBadge}>
              <Text style={styles.tagBadgeText}>24x7 EMERGENCY</Text>
            </View>
            <Text style={styles.bannerTitle}>24x7 Ambulance Service</Text>
            <Text style={styles.bannerSubtitle}>Normal, Oxygen & ICU Ambulance</Text>
            <View style={styles.ctaButton}>
              <Text style={styles.ctaButtonText}>Book Ambulance →</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Slide 2: Physiotherapy at Home */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onPressPhysio}
          style={[styles.slideCard, { width: BANNER_WIDTH }]}
        >
          <Image source={AppAssets.homeBannerPhysio} style={styles.bannerImage} resizeMode="cover" />
          <View style={styles.bannerOverlay}>
            <View style={[styles.tagBadge, { backgroundColor: '#E2F5EC' }]}>
              <Text style={[styles.tagBadgeText, { color: '#005B32' }]}>HOME REHABILITATION</Text>
            </View>
            <Text style={styles.bannerTitle}>Physiotherapy at Home</Text>
            <Text style={styles.bannerSubtitle}>Pain Relief | Better Mobility | Recovery</Text>
            <View style={styles.ctaButton}>
              <Text style={styles.ctaButtonText}>Book Now →</Text>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Pagination Indicator Dots */}
      <View style={styles.indicatorContainer}>
        {[0, 1].map(index => {
          const isActive = currentPage === index;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  width: isActive ? 20 : 6,
                  backgroundColor: isActive ? AppColors.primary : '#CBD5E1',
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  scrollView: {
    height: 155,
    borderRadius: 16,
    overflow: 'hidden',
  },
  slideCard: {
    height: 155,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#005B32',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 40, 20, 0.45)',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  tagBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.5,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#F1F5F9',
    marginBottom: 10,
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ctaButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
});
