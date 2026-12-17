import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import {
  BackendPopularService,
  resolveBackendImage,
} from '../services/catalogApi';
import { ServiceModel, ServicePackage } from '../types/models';

interface HomePopularServicesSectionProps {
  items: BackendPopularService[];
  servicesCatalog: ServiceModel[];
  onSelectService: (service: ServiceModel) => void;
  onViewAll: () => void;
}

interface PopularServiceCard {
  id: string;
  name: string;
  timeLabel: string;
  service: ServiceModel;
  image: ReturnType<typeof resolveBackendImage>;
}

function getEstimatedTime(item: BackendPopularService): string | undefined {
  const explicitTime = [
    item.responseTime,
    item.estimatedResponseTime,
    item.estimatedTime,
    item.visitTime,
    item.duration,
  ].find((value) => typeof value === 'string' && value.trim().length > 0);
  if (explicitTime) return explicitTime.trim();

  const timeFeature = item.features?.find((feature) =>
    /\b(\d+\s*(?:-|–|to)\s*\d+\s*(?:min(?:ute)?s?|hr?s?|hours?)|\d+\s*(?:min(?:ute)?s?|hr?s?|hours?)|same day|24\s*[x/]\s*7)\b/i.test(
      feature
    )
  );
  return timeFeature?.trim();
}

function iconForService(item: BackendPopularService): string {
  const label = `${item.serviceType || ''} ${item.serviceCategory || ''} ${
    item.type || ''
  } ${item.category || ''} ${item.title}`.toLowerCase();
  if (label.includes('ambulance')) return 'airport-shuttle';
  if (label.includes('physio')) return 'accessibility-new';
  if (label.includes('lab') || label.includes('diagnostic')) return 'biotech';
  if (label.includes('nurs')) return 'health-and-safety';
  return 'medical-services';
}

function toServicePackage(
  item: BackendPopularService,
  title: string,
  duration: string,
  matchedPackage?: ServicePackage
): ServicePackage {
  const price = Number.isFinite(item.price) ? item.price : matchedPackage?.price ?? 0;
  return {
    ...matchedPackage,
    id: matchedPackage?.id || item.id,
    serviceType: item.serviceType || matchedPackage?.serviceType,
    title,
    duration,
    price,
    originalPrice:
      typeof item.originalPrice === 'number' ? item.originalPrice : matchedPackage?.originalPrice ?? price,
    features: item.features?.length ? item.features : matchedPackage?.features ?? [],
    isPopular: true,
  };
}

function toServiceModel(item: BackendPopularService, servicesCatalog: ServiceModel[]): ServiceModel {
  const name = item.serviceName?.trim() || item.title.trim();
  const normalizedName = name.toLowerCase();
  const homeCareId = /^hc-([a-f\d]{24})$/i.exec(item.id)?.[1];
  const matchedService = servicesCatalog.find(
    (service) =>
      service.id === item.id ||
      service.id === homeCareId ||
      service.name.trim().toLowerCase() === normalizedName ||
      service.packages.some(
        (servicePackage) =>
          servicePackage.id === item.id ||
          servicePackage.title.trim().toLowerCase() === normalizedName
      )
  );
  const matchedPackage = matchedService?.packages.find(
    (servicePackage) =>
      servicePackage.id === item.id ||
      servicePackage.title.trim().toLowerCase() === normalizedName
  );
  const duration = getEstimatedTime(item) || matchedPackage?.duration || '';
  const packageDetails = toServicePackage(item, name, duration, matchedPackage);
  const image =
    matchedService?.image ||
    resolveBackendImage(item.image, item.imageFileId, AppAssets.serviceDoctorVisit);
  const price = Number.isFinite(item.price) ? item.price : matchedService?.basePrice ?? 0;
  const category =
    matchedService?.category ||
    item.serviceCategory ||
    item.category ||
    item.serviceType ||
    item.type ||
    'Healthcare';
  const reviewCount =
    typeof item.reviewCount === 'number'
      ? item.reviewCount
      : Number.parseInt(String(item.reviewCount || '').replace(/[^\d]/g, ''), 10) ||
        matchedService?.reviewCount ||
        0;

  return {
    id: matchedService?.id || homeCareId || item.id,
    name,
    category,
    shortDescription:
      item.shortDescription || item.description || matchedService?.shortDescription || '',
    fullDescription:
      item.description || item.shortDescription || matchedService?.fullDescription || '',
    rating: typeof item.rating === 'number' ? item.rating : matchedService?.rating || 0,
    reviewCount,
    basePrice: price,
    originalPrice:
      typeof item.originalPrice === 'number'
        ? item.originalPrice
        : matchedService?.originalPrice ?? price,
    unit: item.priceUnit || matchedService?.unit || 'visit',
    image,
    imageKey: item.image || matchedService?.imageKey || '',
    iconName: matchedService?.iconName || iconForService(item),
    isPopular: true,
    isRecommended: Boolean(item.isAdminSelected || matchedService?.isRecommended),
    benefits: item.features || matchedService?.benefits || [],
    packages: [packageDetails],
    relatedServiceIds: matchedService?.relatedServiceIds || [],
    diseaseTags: matchedService?.diseaseTags || [],
    duration: duration || undefined,
  };
}

export const HomePopularServicesSection: React.FC<HomePopularServicesSectionProps> = ({
  items,
  servicesCatalog,
  onSelectService,
  onViewAll,
}) => {
  const { width } = useWindowDimensions();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const currentIndexRef = useRef(items.length > 1 ? items.length : 0);
  const interactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInteractingRef = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const cardWidth = Math.min(248, Math.max(184, Math.round((width - 32) * 0.59)));
  const itemStep = cardWidth + 12;

  const cards = useMemo<PopularServiceCard[]>(
    () => {
      const popularCards = items.map((item) => {
        const service = toServiceModel(item, servicesCatalog);
        return {
          id: item.id,
          name: item.serviceName?.trim() || item.title.trim(),
          timeLabel: getEstimatedTime(item) || 'Time confirmed during booking',
          service,
          image: service.image,
        };
      });

      const healthCardService = servicesCatalog.find(
        (service) =>
          service.id === 'health_card_1' ||
          service.name.toLowerCase().includes('health card')
      );

      if (
        healthCardService &&
        !popularCards.some(
          (card) =>
            card.service.id === healthCardService.id ||
            card.name.toLowerCase().includes('health card') ||
            card.service.name.toLowerCase().includes('health card')
        )
      ) {
        popularCards.push({
          id: healthCardService.id,
          name: healthCardService.name,
          timeLabel: 'Instant',
          service: healthCardService,
          image: healthCardService.image,
        });
      }

      return popularCards;
    },
    [items, servicesCatalog]
  );
  const loopedCards = useMemo(
    () => (cards.length > 1 ? [...cards, ...cards, ...cards] : cards),
    [cards]
  );
  const initialIndex = cards.length > 1 ? cards.length : 0;

  useEffect(() => {
    currentIndexRef.current = initialIndex;
  }, [initialIndex, itemStep]);

  useEffect(
    () => () => {
      if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    },
    []
  );

  useEffect(() => {
    if (cards.length < 2 || isInteracting) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        x: (currentIndexRef.current + 1) * itemStep,
        animated: true,
      });
    }, 3200);
    return () => clearTimeout(timer);
  }, [cards.length, currentIndex, isInteracting, itemStep]);

  const normalizeIndex = (index: number) => {
    if (cards.length < 2) return 0;
    if (index >= cards.length * 2) {
      scrollRef.current?.scrollTo({ x: (index - cards.length) * itemStep, animated: false });
      return index - cards.length;
    }
    if (index < cards.length) {
      const loopedIndex = index + cards.length;
      scrollRef.current?.scrollTo({ x: loopedIndex * itemStep, animated: false });
      return loopedIndex;
    }
    return index;
  };

  const resumeAutoScroll = () => {
    if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = setTimeout(() => {
      isInteractingRef.current = false;
      setIsInteracting(false);
      interactionTimeoutRef.current = null;
    }, 1100);
  };

  const finishScroll = (offset: number) => {
    const normalized = normalizeIndex(Math.round(offset / itemStep));
    currentIndexRef.current = normalized;
    setCurrentIndex(normalized);
    if (isInteractingRef.current) resumeAutoScroll();
  };

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <MaterialIcons name="medical-services" size={20} color={AppColors.primaryEmerald} />
          <Text style={styles.title}>Popular Services</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onViewAll}
          style={styles.viewAllButton}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <MaterialIcons name="arrow-forward" size={16} color={AppColors.primaryEmerald} />
        </TouchableOpacity>
      </View>

      {cards.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Popular services are unavailable right now.</Text>
        </View>
      ) : (
        <>
          <ScrollView
            key={`${cards.map((card) => card.id).join('|')}:${itemStep}`}
            ref={scrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: initialIndex * itemStep, y: 0 }}
            contentContainerStyle={styles.cardsContent}
            snapToInterval={itemStep}
            decelerationRate="fast"
            onScrollBeginDrag={() => {
              isInteractingRef.current = true;
              setIsInteracting(true);
              if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
            }}
            onScrollEndDrag={(event) => {
              resumeAutoScroll();
              finishScroll(event.nativeEvent.contentOffset.x);
            }}
            onMomentumScrollBegin={() => {
              if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
            }}
            onMomentumScrollEnd={(event) => finishScroll(event.nativeEvent.contentOffset.x)}
          >
            {loopedCards.map((card, index) => (
              <TouchableOpacity
                key={`${card.id}-${index}`}
                accessibilityRole="button"
                activeOpacity={0.9}
                onPress={() => onSelectService(card.service)}
                style={[styles.card, { width: cardWidth }]}
              >
                <View style={styles.imageWrap}>
                  <Image source={card.image} style={styles.image} resizeMode="cover" />
                </View>
                <View style={styles.cardDetails}>
                  <Text style={styles.serviceName} numberOfLines={2}>
                    {card.name}
                  </Text>
                  <View style={styles.timeRow}>
                    <MaterialIcons name="schedule" size={14} color={AppColors.primaryEmerald} />
                    <Text style={styles.timeLabel} numberOfLines={1}>
                      {card.timeLabel}
                    </Text>
                  </View>
                </View>
                <MaterialIcons name="chevron-right" size={21} color={AppColors.textSlate} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {cards.length > 1 && (
            <View style={styles.dotsRow}>
              {cards.map((card, index) => {
                const isActive = currentIndex % cards.length === index;
                return (
                  <View
                    key={card.id}
                    style={[styles.dot, isActive ? styles.activeDot : styles.inactiveDot]}
                  />
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  title: {
    color: AppColors.textDark,
    fontSize: 16,
    fontFamily: FontFamily.bold,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  viewAllText: {
    color: AppColors.primaryEmerald,
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
  },
  cardsContent: {
    paddingHorizontal: 16,
    paddingBottom: 5,
    gap: 12,
  },
  card: {
    minHeight: 106,
    padding: 9,
    borderRadius: 14,
    backgroundColor: AppColors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#004D25', 0.07, 8, 3, 2),
  },
  imageWrap: {
    width: 70,
    height: 78,
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cardDetails: {
    flex: 1,
    marginLeft: 10,
    marginRight: 4,
    justifyContent: 'center',
  },
  serviceName: {
    color: AppColors.textDark,
    fontSize: 13,
    lineHeight: 17,
    fontFamily: FontFamily.semiBold,
  },
  timeRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeLabel: {
    flex: 1,
    color: AppColors.textMedium,
    fontSize: 10,
    fontFamily: FontFamily.medium,
  },
  dotsRow: {
    minHeight: 16,
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    height: 5,
    borderRadius: 3,
  },
  activeDot: {
    width: 15,
    backgroundColor: AppColors.primaryEmerald,
  },
  inactiveDot: {
    width: 5,
    backgroundColor: AppColors.mintBorder,
  },
  emptyState: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: AppColors.surface,
  },
  emptyText: {
    color: AppColors.textSlate,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: FontFamily.medium,
  },
});
