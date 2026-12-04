import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { ServiceModel } from '../types/models';

interface RelatedServicesSliderProps {
  services: ServiceModel[];
  title?: string;
  onServiceSelected: (service: ServiceModel) => void;
  onBookNow?: (service: ServiceModel) => void;
}

const CARD_WIDTH = Math.round(Dimensions.get('window').width * 0.62);
const CARD_GAP = 12;

export const RelatedServicesSlider: React.FC<RelatedServicesSliderProps> = ({
  services,
  title = 'Related Services',
  onServiceSelected,
  onBookNow,
}) => {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const isInteracting = useRef(false);

  useEffect(() => {
    if (services.length <= 1) return;
    const timer = setInterval(() => {
      if (!isInteracting.current && scrollRef.current) {
        setCurrentPage((prev) => {
          const next = (prev + 1) % services.length;
          scrollRef.current?.scrollTo({ x: next * (CARD_WIDTH + CARD_GAP), animated: true });
          return next;
        });
      }
    }, 3200);
    return () => clearInterval(timer);
  }, [services.length]);

  if (services.length === 0) return null;

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    isInteracting.current = false;
    const offset = e.nativeEvent.contentOffset.x;
    const page = Math.round(offset / (CARD_WIDTH + CARD_GAP));
    setCurrentPage(Math.max(0, Math.min(page, services.length - 1)));
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.dotsRow}>
          {services.map((_, index) => {
            const isSelected = currentPage === index;
            return (
              <View
                key={index}
                style={[
                  styles.dot,
                  isSelected ? styles.dotActive : styles.dotInactive,
                ]}
              />
            );
          })}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
        onScrollBeginDrag={() => {
          isInteracting.current = true;
        }}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
      >
        {services.map((service) => (
          <TouchableOpacity
            key={service.id}
            activeOpacity={0.9}
            onPress={() => onServiceSelected(service)}
            style={styles.card}
          >
            <View style={styles.imageContainer}>
              <Image source={service.image} style={styles.image} resizeMode="cover" />
              <View style={styles.ratingBadge}>
                <MaterialIcons name="star-rate" size={13} color={AppColors.starGold} />
                <Text style={styles.ratingText}>{service.rating}</Text>
              </View>
            </View>
            <View style={styles.info}>
              <Text style={styles.serviceName} numberOfLines={1}>
                {service.name}
              </Text>
              <Text style={styles.priceText} numberOfLines={1}>
                ₹{Math.round(service.basePrice)} / {service.unit}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => (onBookNow ? onBookNow(service) : onServiceSelected(service))}
                style={styles.bookBtn}
              >
                <Text style={styles.bookBtnText}>Book Now</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
    marginHorizontal: 2,
  },
  dotActive: {
    width: 14,
    backgroundColor: AppColors.primaryDark,
  },
  dotInactive: {
    width: 5,
    backgroundColor: AppColors.mintBorder,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  card: {
    width: CARD_WIDTH,
    marginRight: CARD_GAP,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    overflow: 'hidden',
    ...createShadow(AppColors.primaryDark, 0.06, 8, 2, 2),
  },
  imageContainer: {
    height: 95,
    width: '100%',
    position: 'relative',
    backgroundColor: AppColors.mintBackground,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  ratingBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: AppColors.textDark,
    marginLeft: 2,
  },
  info: {
    padding: 8,
  },
  serviceName: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  priceText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  bookBtn: {
    marginTop: 6,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
});
