import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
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
  BackendServicePackage,
  resolveBackendImage,
} from '../services/catalogApi';
import { ServiceModel, ServicePackage } from '../types/models';
import { isLabTestPackage, isLabTestService } from '../utils/serviceCategories';

interface HomeLabSliderSectionProps {
  servicePackages: BackendServicePackage[];
  popularServices: BackendPopularService[];
  servicesCatalog: ServiceModel[];
  onSelectLabService: (service: ServiceModel) => void;
  onViewAllLabs: () => void;
}

interface LabSlideItem {
  id: string;
  title: string;
  reportTime: string;
  price: number;
  originalPrice?: number;
  image: ImageSourcePropType;
  service: ServiceModel;
}

const MIN_LAB_SLIDES = 10;

const NON_LAB_TYPE_PATTERN =
  /\b(ambulance|physio|physiotherapy|doctor|icu|nursing|home[\s-]?care|attendant|first[\s-]?aid|health[\s-]?card|equipment|wheelchair|mortuary)\b/i;

function isLabTextMatch(text: string): boolean {
  if (!text.trim()) return false;
  if (
    NON_LAB_TYPE_PATTERN.test(text) &&
    !/\b(lab|blood|pathology|cbc|thyroid|hba1c|lipid|lft|kft)\b/i.test(text)
  ) {
    return false;
  }
  return /\b(lab|labs|laboratory|pathology|phlebotom\w*|blood|urine|sample|cbc|thyroid|hba1c|lipid|lft|kft|vitamin|dengue|malaria|diabetes|checkup|health package)\b/i.test(
    text
  );
}

interface DefaultLabSeed {
  id: string;
  title: string;
  reportTime: string;
  price: number;
  originalPrice: number;
  features: string[];
  description: string;
}

const DEFAULT_LAB_SEEDS: DefaultLabSeed[] = [
  {
    id: 'lab_seed_essential',
    title: 'Essential Health Checkup (42 Tests)',
    reportTime: 'Report in 12 Hours',
    price: 499,
    originalPrice: 799,
    features: ['Complete Blood Count (CBC)', 'Fasting Blood Sugar (FBS)', 'Lipid Profile', 'Kidney Screening'],
    description: '42 essential preventive parameters with free home sample collection.',
  },
  {
    id: 'lab_seed_comprehensive',
    title: 'Comprehensive Health Package (78 Tests)',
    reportTime: 'Report in 12 Hours',
    price: 999,
    originalPrice: 1599,
    features: ['Thyroid (T3, T4, TSH)', 'Liver Function Tests (LFT)', 'Vitamin D & B12', 'HbA1c Diabetic Screen'],
    description: 'Full-body preventive health screening across 78 NABL-certified parameters.',
  },
  {
    id: 'lab_seed_cbc',
    title: 'Complete Blood Count (CBC) Test',
    reportTime: 'Report in 6 Hours',
    price: 249,
    originalPrice: 399,
    features: ['Hemoglobin & RBC Count', 'WBC & Differential Count', 'Platelet Count', 'Free Home Sample Pickup'],
    description: 'Routine blood panel to screen infection, anemia, and overall blood health.',
  },
  {
    id: 'lab_seed_thyroid',
    title: 'Thyroid Profile (T3, T4, TSH)',
    reportTime: 'Report in 12 Hours',
    price: 399,
    originalPrice: 650,
    features: ['Total T3', 'Total T4', 'Ultra-sensitive TSH', 'Digital PDF Report'],
    description: 'Accurate hormone testing for hypothyroidism, hyperthyroidism, and thyroid care.',
  },
  {
    id: 'lab_seed_diabetes',
    title: 'HbA1c & Diabetes Screening Panel',
    reportTime: 'Report in 12 Hours',
    price: 349,
    originalPrice: 550,
    features: ['HbA1c (3-Month Avg)', 'Fasting Blood Glucose', 'Mean Blood Glucose', 'Free Home Collection'],
    description: 'Monitor 3-month average blood sugar control right from home.',
  },
  {
    id: 'lab_seed_lipid',
    title: 'Lipid Profile (Cholesterol & Heart)',
    reportTime: 'Report in 12 Hours',
    price: 449,
    originalPrice: 699,
    features: ['Total Cholesterol', 'HDL & LDL Cholesterol', 'Triglycerides', 'VLDL Ratio'],
    description: 'Complete cardiac risk lipid panel with doorstep phlebotomist visit.',
  },
  {
    id: 'lab_seed_lft',
    title: 'Liver Function Test (LFT Panel)',
    reportTime: 'Report in 12 Hours',
    price: 499,
    originalPrice: 799,
    features: ['SGOT & SGPT', 'Bilirubin (Total & Direct)', 'Albumin & Total Protein', 'Alkaline Phosphatase'],
    description: '11-parameter liver enzyme and bilirubin screening at home.',
  },
  {
    id: 'lab_seed_kft',
    title: 'Kidney Function Test (KFT / RFT)',
    reportTime: 'Report in 12 Hours',
    price: 499,
    originalPrice: 799,
    features: ['Serum Creatinine & Urea', 'Uric Acid', 'Electrolytes (Na, K, Cl)', 'BUN Ratio'],
    description: 'Comprehensive renal health screening with cold-chain transport.',
  },
  {
    id: 'lab_seed_vitamins',
    title: 'Vitamin D & Vitamin B12 Combo',
    reportTime: 'Report in 24 Hours',
    price: 899,
    originalPrice: 1499,
    features: ['25-OH Vitamin D Total', 'Vitamin B12 Cyanocobalamin', 'Bone & Nerve Support', 'Verified Digital Report'],
    description: 'Essential bone, immunity, and energy vitamin deficiency screening.',
  },
  {
    id: 'lab_seed_fever',
    title: 'Fever, Dengue & Malaria Panel',
    reportTime: 'Report in 8 Hours',
    price: 699,
    originalPrice: 1099,
    features: ['Complete Blood Count (CBC)', 'Dengue NS1 & IgM/IgG', 'Malaria Antigen Test', 'Typhoid Screening'],
    description: 'Rapid home fever panel for dengue, malaria, and typhoid detection.',
  },
];

function createLabServiceFromPackage(
  baseService: ServiceModel | undefined,
  pkg: ServicePackage,
  image: ImageSourcePropType,
  description: string,
  discountBadge?: string
): ServiceModel {
  return {
    id: baseService?.id || 'lab_1',
    slug: baseService?.slug,
    name: pkg.title,
    category: 'Diagnostics',
    shortDescription: description || baseService?.shortDescription || pkg.title,
    fullDescription: description || baseService?.fullDescription || pkg.title,
    rating: baseService?.rating || 4.9,
    reviewCount: baseService?.reviewCount || 15200,
    basePrice: pkg.price,
    originalPrice: pkg.originalPrice ?? pkg.price,
    discountBadge,
    unit: 'Test Package',
    image,
    imageKey: baseService?.imageKey || 'assets/images/services/diagnostics.jpg',
    iconName: 'biotech',
    duration: pkg.duration || 'Report in 12 Hours',
    isPopular: true,
    isRecommended: true,
    diseaseTags: baseService?.diseaseTags || ['Lab Test', 'Home Sample Collection'],
    benefits:
      pkg.features.length > 0
        ? pkg.features
        : baseService?.benefits || [
            'NABL accredited automated labs',
            'Free doorstep sample collection',
            'Digital report delivery on mobile',
          ],
    packages: [pkg],
    relatedServiceIds: baseService?.relatedServiceIds || ['doc_visit_1', 'physio_1'],
  };
}

export const HomeLabSliderSection: React.FC<HomeLabSliderSectionProps> = ({
  servicePackages,
  popularServices,
  servicesCatalog,
  onSelectLabService,
  onViewAllLabs,
}) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(264, Math.max(224, Math.round((width - 32) * 0.68)));
  const itemStep = cardWidth + 10;
  const sideInset = Math.max(16, Math.round((width - cardWidth) / 2));

  const slides = useMemo<LabSlideItem[]>(() => {
    const collected: LabSlideItem[] = [];
    const seenTitles = new Set<string>();
    const baseLabService =
      servicesCatalog.find((s) => s.id === 'lab_1') ?? servicesCatalog.find(isLabTestService);

    const addSlide = (slide: LabSlideItem) => {
      const normalized = slide.title.trim().toLowerCase();
      if (!normalized || seenTitles.has(normalized)) return;
      seenTitles.add(normalized);
      collected.push(slide);
    };

    // 1. Live lab packages added via Admin (/api/service-packages)
    for (const pkg of servicePackages) {
      const combined = `${pkg.serviceType || ''} ${pkg.title} ${pkg.description || ''}`;
      if (!isLabTextMatch(combined)) continue;
      const price = Number(pkg.price || 499);
      const originalPrice =
        typeof pkg.originalPrice === 'number' && pkg.originalPrice > price
          ? pkg.originalPrice
          : undefined;
      const reportTime = pkg.period?.trim() || 'Report in 12 Hours';
      const image = resolveBackendImage(pkg.image, pkg.imageFileId, AppAssets.serviceDiagnostics);
      const servicePkg: ServicePackage = {
        id: pkg._id,
        serviceType: pkg.serviceType || 'lab-test',
        title: pkg.title,
        duration: reportTime,
        price,
        originalPrice: originalPrice ?? price,
        features:
          Array.isArray(pkg.features) && pkg.features.length > 0
            ? pkg.features
            : ['NABL Certified Lab', 'Free Home Sample Collection'],
        isPopular: Boolean(pkg.isPopular),
      };
      addSlide({
        id: `pkg-${pkg._id}`,
        title: pkg.title,
        reportTime,
        price,
        originalPrice,
        image,
        service: createLabServiceFromPackage(
          baseLabService,
          servicePkg,
          image,
          pkg.description || pkg.title,
          pkg.discount
        ),
      });
    }

    // 2. Live lab items from Admin Popular Services (/api/services/popular)
    for (const item of popularServices) {
      const combined = `${item.serviceType || ''} ${item.serviceCategory || ''} ${
        item.category || ''
      } ${item.title} ${item.shortDescription || ''}`;
      if (!isLabTextMatch(combined)) continue;
      const title = item.serviceName?.trim() || item.title.trim();
      const price = Number(item.price || 499);
      const originalPrice =
        typeof item.originalPrice === 'number' && item.originalPrice > price
          ? item.originalPrice
          : undefined;
      const reportTime = item.duration?.trim() || item.visitTime?.trim() || 'Report in 12 Hours';
      const image = resolveBackendImage(item.image, item.imageFileId, AppAssets.serviceDiagnostics);
      const servicePkg: ServicePackage = {
        id: item.id,
        serviceType: item.serviceType || 'lab-test',
        title,
        duration: reportTime,
        price,
        originalPrice: originalPrice ?? price,
        features:
          Array.isArray(item.features) && item.features.length > 0
            ? item.features
            : ['NABL Certified Lab', 'Free Home Sample Collection'],
        isPopular: true,
      };
      addSlide({
        id: `pop-${item.id}`,
        title,
        reportTime,
        price,
        originalPrice,
        image,
        service: createLabServiceFromPackage(
          baseLabService,
          servicePkg,
          image,
          item.shortDescription || item.description || title
        ),
      });
    }

    // 3. Lab services and lab packages in unified servicesCatalog (including /api/home-care/services)
    for (const svc of servicesCatalog) {
      if (!isLabTestService(svc)) continue;
      const labPkgs = svc.packages.filter(isLabTestPackage);
      if (labPkgs.length > 0) {
        for (const pkg of labPkgs) {
          addSlide({
            id: `cat-${svc.id}-${pkg.id}`,
            title: pkg.title,
            reportTime: pkg.duration || 'Report in 12 Hours',
            price: pkg.price,
            originalPrice: pkg.originalPrice,
            image: svc.image || AppAssets.serviceDiagnostics,
            service: createLabServiceFromPackage(
              svc,
              pkg,
              svc.image || AppAssets.serviceDiagnostics,
              svc.shortDescription
            ),
          });
        }
      } else {
        const fallbackPkg: ServicePackage = {
          id: `svc_pkg_${svc.id}`,
          serviceType: 'lab-test',
          title: svc.name,
          duration: svc.duration || 'Report in 12 Hours',
          price: svc.basePrice,
          originalPrice: svc.originalPrice,
          features: svc.benefits,
          isPopular: svc.isPopular,
        };
        addSlide({
          id: `svc-${svc.id}`,
          title: svc.name,
          reportTime: svc.duration || 'Report in 12 Hours',
          price: svc.basePrice,
          originalPrice: svc.originalPrice,
          image: svc.image || AppAssets.serviceDiagnostics,
          service: svc.packages.length > 0 ? svc : { ...svc, packages: [fallbackPkg] },
        });
      }
    }

    // 4. Ensure at least 10 lab slides with curated NABL lab packages
    for (const seed of DEFAULT_LAB_SEEDS) {
      if (collected.length >= MIN_LAB_SLIDES) break;
      const servicePkg: ServicePackage = {
        id: seed.id,
        serviceType: 'lab-test',
        title: seed.title,
        duration: seed.reportTime,
        price: seed.price,
        originalPrice: seed.originalPrice,
        features: seed.features,
        isPopular: seed.id === 'lab_seed_essential',
      };
      addSlide({
        id: seed.id,
        title: seed.title,
        reportTime: seed.reportTime,
        price: seed.price,
        originalPrice: seed.originalPrice,
        image: AppAssets.serviceDiagnostics,
        service: createLabServiceFromPackage(
          baseLabService,
          servicePkg,
          AppAssets.serviceDiagnostics,
          seed.description
        ),
      });
    }

    return collected;
  }, [popularServices, servicePackages, servicesCatalog]);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const currentIndexRef = useRef(slides.length > 1 ? slides.length : 0);
  const interactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInteractingRef = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const loopedSlides = useMemo(
    () => (slides.length > 1 ? [...slides, ...slides, ...slides] : slides),
    [slides]
  );
  const initialIndex = slides.length > 1 ? slides.length : 0;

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
    if (slides.length < 2 || isInteracting) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        x: (currentIndexRef.current + 1) * itemStep,
        animated: true,
      });
    }, 3200);
    return () => clearTimeout(timer);
  }, [currentIndex, isInteracting, itemStep, slides.length]);

  const normalizeIndex = (index: number) => {
    if (slides.length < 2) return 0;
    if (index >= slides.length * 2) {
      scrollRef.current?.scrollTo({ x: (index - slides.length) * itemStep, animated: false });
      return index - slides.length;
    }
    if (index < slides.length) {
      const loopedIndex = index + slides.length;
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
    }, 1200);
  };

  const finishScroll = (offset: number) => {
    const normalized = normalizeIndex(Math.round(offset / itemStep));
    currentIndexRef.current = normalized;
    setCurrentIndex(normalized);
    if (isInteractingRef.current) resumeAutoScroll();
  };

  if (slides.length === 0) return null;

  const activeDotIndex = currentIndex % slides.length;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <MaterialIcons name="biotech" size={19} color={AppColors.primaryEmerald} />
          <Text style={styles.title} numberOfLines={1}>
            Special Lab Tests
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onViewAllLabs}
          style={styles.viewAllButton}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <MaterialIcons name="arrow-forward" size={15} color={AppColors.primaryEmerald} />
        </TouchableOpacity>
      </View>

      <ScrollView
        key={`${slides.map((s) => s.id).join('|')}:${itemStep}`}
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: initialIndex * itemStep, y: 0 }}
        contentContainerStyle={[styles.cardsContent, { paddingHorizontal: sideInset }]}
        snapToInterval={itemStep}
        snapToAlignment="start"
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
        {loopedSlides.map((slide, index) => (
          <TouchableOpacity
            key={`${slide.id}-${index}`}
            accessibilityRole="button"
            activeOpacity={0.9}
            onPress={() => onSelectLabService(slide.service)}
            style={[styles.card, { width: cardWidth }]}
          >
            <View style={styles.imageWrap}>
              <Image source={slide.image} style={styles.image} resizeMode="cover" />
            </View>

            <View style={styles.cardDetails}>
              <View>
                <Text style={styles.labTitle} numberOfLines={2}>
                  {slide.title}
                </Text>
                <View style={styles.timeRow}>
                  <MaterialIcons name="schedule" size={11} color={AppColors.primaryEmerald} />
                  <Text style={styles.timeLabel} numberOfLines={1}>
                    {slide.reportTime}
                  </Text>
                </View>
              </View>

              <View style={styles.footerRow}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceText}>₹{slide.price}</Text>
                  {slide.originalPrice && slide.originalPrice > slide.price ? (
                    <Text style={styles.originalPriceText}>₹{slide.originalPrice}</Text>
                  ) : null}
                </View>
                <View style={styles.bookPill}>
                  <Text style={styles.bookPillText}>Book</Text>
                  <MaterialIcons name="arrow-forward" size={10} color="#FFFFFF" />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.paginationRow}>
        <View style={styles.dotsRow}>
          {slides.map((slide, index) => {
            const active = activeDotIndex === index;
            return (
              <View
                key={slide.id}
                style={[styles.dot, active ? styles.activeDot : styles.inactiveDot]}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 14,
    marginBottom: 4,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
    marginRight: 8,
  },
  title: {
    color: AppColors.textDark,
    fontSize: 15.5,
    fontFamily: FontFamily.bold,
    flexShrink: 1,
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
    paddingVertical: 3,
    gap: 10,
  },
  card: {
    height: 92,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    backgroundColor: AppColors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#004D25', 0.06, 6, 2, 2),
  },
  imageWrap: {
    width: 64,
    height: 74,
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
  },
  image: {
    width: 64,
    height: 74,
  },
  cardDetails: {
    flex: 1,
    height: 74,
    marginLeft: 10,
    justifyContent: 'space-between',
  },
  labTitle: {
    color: AppColors.textDark,
    fontSize: 12,
    lineHeight: 15.5,
    fontFamily: FontFamily.semiBold,
  },
  timeRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeLabel: {
    flex: 1,
    color: AppColors.textMedium,
    fontSize: 9.5,
    fontFamily: FontFamily.medium,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  priceText: {
    color: AppColors.primaryDark,
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  originalPriceText: {
    color: AppColors.textSlate,
    fontSize: 10,
    fontFamily: FontFamily.regular,
    textDecorationLine: 'line-through',
  },
  bookPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  bookPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: FontFamily.bold,
  },
  paginationRow: {
    marginTop: 6,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  dot: {
    height: 5,
    borderRadius: 3,
  },
  activeDot: {
    width: 14,
    backgroundColor: AppColors.primaryEmerald,
  },
  inactiveDot: {
    width: 5,
    backgroundColor: AppColors.mintBorder,
  },
});
