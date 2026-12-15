import React, { useCallback, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { PatientReviewItem } from '../types/models';

interface PatientReviewsCarouselProps {
  reviews: PatientReviewItem[];
  onGoogleProfilePress: () => void;
}

const GoogleLogoIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

export const PatientReviewsCarousel: React.FC<PatientReviewsCarouselProps> = ({
  reviews,
  onGoogleProfilePress,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const cardWidth = isTablet
    ? Math.floor((width - 44) / 2)
    : Math.min(Math.max(260, width - 64), 344);
  const cardStep = cardWidth + 12;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (reviews.length < 2 || isInteracting) return;

      const timer = setTimeout(() => {
        const nextIndex = (activeIndex + 1) % reviews.length;
        scrollRef.current?.scrollTo({ x: nextIndex * cardStep, animated: true });
        setActiveIndex(nextIndex);
      }, 4000);

      return () => clearTimeout(timer);
    }, [activeIndex, cardStep, isInteracting, reviews.length])
  );

  const updateActiveIndex = (offset: number) => {
    const index = Math.round(offset / cardStep);
    setActiveIndex(Math.max(0, Math.min(index, reviews.length - 1)));
  };

  const scrollToReview = (index: number) => {
    if (index < 0 || index >= reviews.length) return;
    scrollRef.current?.scrollTo({ x: index * cardStep, animated: true });
    setActiveIndex(index);
  };

  if (reviews.length === 0) return null;

  const hasGoogleReviews = reviews.some((item) => item.source === 'google' && item.verified);

  return (
    <View>
      <View style={styles.sectionHeader}>
        <View style={styles.heading}>
          <View style={styles.titleRow}>
            <MaterialIcons name="chat-bubble" size={20} color={AppColors.primaryEmerald} />
            <Text style={styles.sectionTitle} numberOfLines={1}>
              What Our Patients Say
            </Text>
          </View>
          <Text style={styles.subtitle}>
            {hasGoogleReviews ? 'Verified patient reviews on Google' : 'Published on drjhatka.com'}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel="Open Google Business profile"
          activeOpacity={0.75}
          onPress={onGoogleProfilePress}
          style={styles.googleLink}
        >
          <GoogleLogoIcon size={13} />
          <Text style={styles.googleLinkText}>Google</Text>
          <MaterialIcons name="open-in-new" size={14} color={AppColors.primaryEmerald} />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        snapToInterval={cardStep}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carouselContent}
        onScrollBeginDrag={() => setIsInteracting(true)}
        onScrollEndDrag={(event) => {
          updateActiveIndex(event.nativeEvent.contentOffset.x);
          setIsInteracting(false);
        }}
        onMomentumScrollBegin={() => setIsInteracting(true)}
        onMomentumScrollEnd={(event) => {
          updateActiveIndex(event.nativeEvent.contentOffset.x);
          setIsInteracting(false);
        }}
      >
        {reviews.map((item) => {
          const isGoogleVerified = item.source === 'google' && item.verified;
          return (
            <View key={item.id} style={[styles.reviewCard, { width: cardWidth }]}>
              <View style={styles.cardTop}>
                <View style={styles.cardHeader}>
                  <MaterialIcons name="format-quote" size={24} color={AppColors.primaryEmerald} />
                </View>

                <Text style={styles.reviewText} numberOfLines={4}>
                  {item.review}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <View style={styles.divider} />

                <View style={styles.reviewerRow}>
                  <View style={styles.initialsCircle}>
                    <Text style={styles.initialsText}>
                      {item.patientName
                        .split(' ')
                        .filter(Boolean)
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.reviewerInfo}>
                    <View style={styles.reviewerNameRow}>
                      <Text style={styles.reviewerName} numberOfLines={1}>
                        {item.patientName}
                      </Text>
                      {isGoogleVerified && (
                        <View style={styles.verifiedBadge}>
                          <GoogleLogoIcon size={11} />
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.location} numberOfLines={1}>
                      {item.location}
                    </Text>
                  </View>
                </View>

                <View style={styles.serviceBadge}>
                  <Text style={styles.serviceText} numberOfLines={1}>
                    {item.service}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.pagination}>
        <View style={styles.dots}>
          {reviews.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => scrollToReview(index)}
              hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
              accessibilityRole="button"
              accessibilityLabel={`View review ${index + 1}`}
            >
              <View
                style={[styles.dot, index === activeIndex ? styles.activeDot : styles.inactiveDot]}
              />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.pageCount}>
          {activeIndex + 1} / {reviews.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    marginHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    marginLeft: 8,
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  subtitle: {
    marginLeft: 28,
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: 10.5,
    color: AppColors.textSlate,
  },
  googleLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  googleLinkText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  carouselContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: 'stretch',
  },
  reviewCard: {
    marginRight: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    ...createShadow(AppColors.primaryDark, 0.06, 8, 2, 2),
  },
  cardTop: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 26,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
  },
  verifiedText: {
    marginLeft: 3,
    fontFamily: FontFamily.semiBold,
    fontSize: 9.5,
    color: AppColors.primaryDark,
  },
  reviewText: {
    marginTop: 10,
    minHeight: 62,
    fontFamily: FontFamily.medium,
    fontSize: 13.5,
    lineHeight: 20,
    color: AppColors.textDark,
  },
  cardFooter: {
    marginTop: 8,
  },
  divider: {
    height: 1,
    marginBottom: 12,
    backgroundColor: AppColors.divider,
  },
  reviewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  initialsCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  initialsText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  reviewerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  reviewerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewerName: {
    flexShrink: 1,
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.textDark,
  },
  location: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: 10.5,
    color: AppColors.textSlate,
  },
  serviceBadge: {
    alignSelf: 'flex-start',
    marginTop: 11,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  serviceText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10.5,
    color: AppColors.primaryDark,
  },
  pagination: {
    marginTop: 8,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 5,
    marginHorizontal: 2,
    borderRadius: 3,
  },
  activeDot: {
    width: 14,
    backgroundColor: AppColors.primaryDark,
  },
  inactiveDot: {
    width: 5,
    backgroundColor: AppColors.mintBorder,
  },
  pageCount: {
    fontFamily: FontFamily.medium,
    fontSize: 10.5,
    color: AppColors.textSlate,
  },
});
