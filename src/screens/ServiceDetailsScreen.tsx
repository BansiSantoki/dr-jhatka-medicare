import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { navigateToService, RootStackParamList } from '../navigation/types';
import { BackendHomeCareServiceDetail, catalogApi } from '../services/catalogApi';
import { ServiceModel, ServicePackage } from '../types/models';
import { getServiceDisplayName } from '../utils/serviceCategories';
import { RelatedServicesSlider } from '../components/RelatedServicesSlider';

type Props = NativeStackScreenProps<RootStackParamList, 'ServiceDetails'>;

export const ServiceDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { service: initialService } = route.params;
  const { servicesCatalog, addToCart, showToast } = useApp();
  const insets = useSafeAreaInsets();

  const [liveDetail, setLiveDetail] = useState<BackendHomeCareServiceDetail | null>(null);

  useEffect(() => {
    const slug = initialService.slug?.trim();
    if (!slug) return;
    let active = true;
    catalogApi
      .getHomeCareServiceBySlug(slug)
      .then((detail) => {
        if (active && detail) setLiveDetail(detail);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialService.slug]);

  const service: ServiceModel = liveDetail
    ? {
        ...initialService,
        basePrice: Number(liveDetail.effectivePrice ?? liveDetail.price ?? initialService.basePrice),
        originalPrice:
          liveDetail.price > (liveDetail.effectivePrice ?? liveDetail.price)
            ? liveDetail.price
            : initialService.originalPrice,
        fullDescription: liveDetail.fullDescription || initialService.fullDescription,
        actualBookingCount:
          liveDetail.actualBookingCount ??
          liveDetail.verifiedBookingsCount ??
          initialService.actualBookingCount,
        discountBadge:
          liveDetail.hasOffer && liveDetail.discountValue && liveDetail.discountValue > 0
            ? liveDetail.discountType === 'Percentage'
              ? `${liveDetail.discountValue}% OFF`
              : `Save ₹${liveDetail.discountValue}`
            : initialService.discountBadge,
        benefits:
          Array.isArray(liveDetail.includedServices) && liveDetail.includedServices.length > 0
            ? liveDetail.includedServices
            : initialService.benefits,
        packages:
          initialService.packages.length > 0
            ? initialService.packages.map((pkg, idx) =>
                idx === 0 && pkg.id.startsWith('hc_pkg_')
                  ? {
                      ...pkg,
                      price: Number(liveDetail.effectivePrice ?? liveDetail.price ?? pkg.price),
                      originalPrice:
                        liveDetail.price > (liveDetail.effectivePrice ?? liveDetail.price)
                          ? liveDetail.price
                          : pkg.originalPrice,
                    }
                  : pkg
              )
            : initialService.packages,
      }
    : initialService;

  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(
    service.packages.length > 0 ? service.packages[0] : null
  );
  const [isFavorite, setIsFavorite] = useState(false);

  const relatedServices = servicesCatalog
    .filter((s) => s.id !== service.id)
    .slice(0, 6);
  const activeSelectedPkg = selectedPackage
    ? service.packages.find((p) => p.id === selectedPackage.id) ?? selectedPackage
    : null;
  const activePrice = activeSelectedPkg ? activeSelectedPkg.price : service.basePrice;
  const originalPrice = activeSelectedPkg ? activeSelectedPkg.originalPrice : service.originalPrice;

  const onBookNow = () => {
    navigation.navigate('Booking', { service, selectedPackage: activeSelectedPkg });
  };

  const onAddToCart = () => {
    addToCart(service, { pkg: activeSelectedPkg, quantity: 1 });
    showToast(`${service.name} added to cart!`, {
      backgroundColor: AppColors.primaryDark,
      actionLabel: 'View Cart',
      onAction: () => navigation.goBack(),
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Top Hero Image */}
        <View style={styles.heroWrap}>
          <Image source={service.image} style={styles.heroImage} resizeMode="cover" />
          <SafeAreaView edges={['top']} style={styles.heroOverlay}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.overlayCircleBtn}
            >
              <MaterialIcons name="arrow-back" size={22} color={AppColors.textDark} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsFavorite((v) => !v)}
              style={styles.overlayCircleBtn}
            >
              <MaterialIcons
                name={isFavorite ? 'favorite' : 'favorite-border'}
                size={22}
                color={isFavorite ? AppColors.error : AppColors.textDark}
              />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        {/* Content */}
        <View style={styles.contentPad}>
          <Text style={styles.title}>{getServiceDisplayName(service)}</Text>

          <View style={styles.ratingRow}>
            <View style={styles.ratingLeft}>
              <MaterialIcons name="star-rate" size={18} color={AppColors.starGold} />
              <Text style={styles.ratingText}>
                {service.rating} ({(service.reviewCount / 1000).toFixed(1)}k reviews)
              </Text>
            </View>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedBadgeText}>Verified Healthcare</Text>
            </View>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.activePrice}>₹{Math.round(activePrice)}</Text>
            <Text style={styles.unitText}> / {service.unit}</Text>
            {originalPrice > activePrice && (
              <Text style={styles.originalPrice}>₹{Math.round(originalPrice)}</Text>
            )}
            {service.discountBadge ? (
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>{service.discountBadge}</Text>
              </View>
            ) : null}
          </View>

          {typeof service.actualBookingCount === 'number' && service.actualBookingCount > 0 ? (
            <View style={styles.bookingTrustStrip}>
              <MaterialIcons name="verified" size={14} color={AppColors.primaryDark} />
              <Text style={styles.bookingTrustText}>
                {service.actualBookingCount}+ verified bookings completed in your area
              </Text>
            </View>
          ) : null}

          {/* Disease / Condition Tags */}
          {service.diseaseTags.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.subHeading}>Treats & Supports</Text>
              <View style={styles.tagsWrap}>
                {service.diseaseTags.map((tag) => (
                  <View key={tag} style={styles.tagPill}>
                    <Text style={styles.tagPillText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Available Plans & Packages */}
          {service.packages.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.subHeading}>Available Plans & Packages</Text>
              {service.packages.map((pkg) => {
                const isSelected = selectedPackage?.id === pkg.id;
                return (
                  <TouchableOpacity
                    key={pkg.id}
                    activeOpacity={0.85}
                    onPress={() => setSelectedPackage(pkg)}
                    style={[
                      styles.packageCard,
                      isSelected ? styles.packageCardSelected : styles.packageCardDefault,
                    ]}
                  >
                    <View
                      style={[
                        styles.radioOuter,
                        { borderColor: isSelected ? AppColors.primaryDark : AppColors.border },
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pkgTitle}>{pkg.title}</Text>
                      <Text style={styles.pkgDuration}>{pkg.duration}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.pkgPrice}>₹{Math.round(pkg.price)}</Text>
                      <Text style={styles.pkgOrigPrice}>₹{Math.round(pkg.originalPrice)}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* About Service */}
          <Text style={styles.subHeading}>About Service</Text>
          <Text style={styles.descText}>{service.fullDescription}</Text>

          {/* Key Benefits */}
          {service.benefits.length > 0 && (
            <View style={styles.benefitsBlock}>
              <Text style={styles.subHeading}>What’s Included</Text>
              {service.benefits.map((b, i) => (
                <View key={i} style={styles.benefitRow}>
                  <MaterialIcons name="check-circle" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.benefitText}>{b}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Related Services Slider */}
        <RelatedServicesSlider
          services={relatedServices}
          title="Related Services"
          onServiceSelected={(related) => navigateToService(navigation, related)}
          onBookNow={(related) =>
            navigation.navigate('Booking', {
              service: related,
              selectedPackage: related.packages[0] ?? null,
            })
          }
        />
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View
        style={[
          styles.stickyBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <TouchableOpacity activeOpacity={0.85} onPress={onAddToCart} style={styles.addCartBtn}>
          <MaterialIcons name="add-shopping-cart" size={22} color={AppColors.primaryDark} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} onPress={onBookNow} style={styles.bookBtn}>
          <Text style={styles.bookBtnText}>Book Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  heroWrap: {
    height: 250,
    width: '100%',
    position: 'relative',
    backgroundColor: AppColors.mintBackground,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  overlayCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentPad: {
    padding: 18,
  },
  title: {
    fontFamily: FontFamily.extraBold,
    fontSize: 22,
    color: AppColors.textDark,
    letterSpacing: -0.3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ratingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.textMedium,
    marginLeft: 4,
  },
  verifiedBadge: {
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 14,
    marginBottom: 18,
  },
  activePrice: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.primaryDark,
  },
  unitText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.textMedium,
  },
  originalPrice: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
    marginLeft: 10,
  },
  discountBadge: {
    marginLeft: 10,
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  discountBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: '#006837',
  },
  bookingTrustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  bookingTrustText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11.5,
    color: AppColors.primaryDark,
  },
  sectionBlock: {
    marginBottom: 18,
  },
  subHeading: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagPill: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 6,
  },
  tagPillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: AppColors.primaryDark,
  },
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  packageCardSelected: {
    backgroundColor: AppColors.mintSurface,
    borderColor: AppColors.primaryDark,
    borderWidth: 1.5,
  },
  packageCardDefault: {
    backgroundColor: '#FFFFFF',
    borderColor: AppColors.border,
    borderWidth: 1,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: AppColors.primaryDark,
  },
  pkgTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.textDark,
  },
  pkgDuration: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  pkgPrice: {
    fontFamily: FontFamily.extraBold,
    fontSize: 15,
    color: AppColors.primaryDark,
  },
  pkgOrigPrice: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
  },
  descText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 20,
    marginBottom: 18,
  },
  benefitsBlock: {
    marginBottom: 10,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 3,
  },
  benefitText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textDark,
    marginLeft: 8,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#000000', 0.08, 12, -4, 8),
  },
  addCartBtn: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: AppColors.mintIconBg,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginRight: 12,
  },
  bookBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
