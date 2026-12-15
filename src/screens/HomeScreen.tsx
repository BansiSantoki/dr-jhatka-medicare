import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  useWindowDimensions,
  Image,
  Linking,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import { navigateToService, RootStackParamList } from '../navigation/types';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import { BackendCampItem, contentApi } from '../services/contentApi';
import { BackendPopularService, catalogApi } from '../services/catalogApi';
import { HealthArticleItem, ServiceModel } from '../types/models';
import { AppIcon } from '../components/AppIcon';
import { NotificationsModal } from '../components/NotificationsModal';
import { HomePopularServicesSection } from '../components/HomePopularServicesSection';
import { PatientReviewsCarousel } from '../components/PatientReviewsCarousel';

const BANNER_ASPECT_RATIO = 1600 / 664;
const SUPPORT_BANNER_ASPECT_RATIO = 556 / 123;
const GOOGLE_BUSINESS_PROFILE_URL = 'https://share.google/9FD3nReVcI7s8BEf2';

function isUpcomingCamp(camp: BackendCampItem, now = new Date()): boolean {
  if (camp.isActive === false) return false;
  const status = camp.status?.trim().toLowerCase();
  if (status && ['inactive', 'draft', 'cancelled', 'canceled', 'expired', 'completed'].includes(status)) {
    return false;
  }

  const timestamp = Date.parse(camp.date);
  if (Number.isNaN(timestamp)) return true;
  const campDayEnd = new Date(timestamp);
  campDayEnd.setHours(23, 59, 59, 999);
  return campDayEnd.getTime() >= now.getTime();
}

const HomeAutoBannerSlider: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: windowWidth } = useWindowDimensions();
  const bannerWidth = Math.max(260, windowWidth - 32);
  const bannerHeight = Math.round(bannerWidth / BANNER_ASPECT_RATIO);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const scrollOffsetRef = useRef(0);
  const interactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const banners = [
    { image: AppAssets.homeCarouselPhysio, onPress: () => navigation.navigate('PhysiotherapyService') },
    {
      image: AppAssets.homeCarouselAmbulance,
      onPress: () => navigation.navigate('AmbulanceService', { initialCategory: 'Normal Ambulance' }),
    },
    { image: AppAssets.homeCarouselNursing },
    { image: AppAssets.homeCarouselHealthcare },
  ];

  useEffect(() => {
    if (isInteracting) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: (currentPage + 1) * bannerWidth, animated: true });
    }, 3500);
    return () => clearTimeout(timer);
  }, [bannerWidth, currentPage, isInteracting]);

  useEffect(
    () => () => {
      if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    },
    []
  );

  const finishInteraction = (offset: number) => {
    let page = Math.round(offset / bannerWidth);
    if (page >= banners.length) {
      scrollRef.current?.scrollTo({ x: 0, animated: false });
      scrollOffsetRef.current = 0;
      page = 0;
    }
    setCurrentPage(Math.max(0, Math.min(page, banners.length - 1)));
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
      interactionTimeoutRef.current = null;
    }
    setIsInteracting(false);
  };

  return (
    <View style={styles.bannerSection}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(event) => {
          scrollOffsetRef.current = event.nativeEvent.contentOffset.x;
        }}
        onScrollBeginDrag={() => {
          setIsInteracting(true);
          if (interactionTimeoutRef.current) {
            clearTimeout(interactionTimeoutRef.current);
            interactionTimeoutRef.current = null;
          }
        }}
        onScrollEndDrag={() => {
          interactionTimeoutRef.current = setTimeout(() => {
            finishInteraction(scrollOffsetRef.current);
          }, 600);
        }}
        onMomentumScrollBegin={() => {
          if (interactionTimeoutRef.current) {
            clearTimeout(interactionTimeoutRef.current);
            interactionTimeoutRef.current = null;
          }
        }}
        onMomentumScrollEnd={(event) => finishInteraction(event.nativeEvent.contentOffset.x)}
        style={[styles.bannerScroll, { height: bannerHeight }]}
      >
        {banners.map((banner, index) => {
          const slideStyle = [styles.bannerSlide, { width: bannerWidth, height: bannerHeight }];
          const image = <Image source={banner.image} style={styles.bannerImage} resizeMode="contain" />;
          return banner.onPress ? (
            <TouchableOpacity
              key={index}
              activeOpacity={0.92}
              onPress={banner.onPress}
              style={slideStyle}
            >
              {image}
            </TouchableOpacity>
          ) : (
            <View key={index} style={slideStyle}>
              {image}
            </View>
          );
        })}
        <View
          pointerEvents="none"
          style={[styles.bannerSlide, { width: bannerWidth, height: bannerHeight }]}
        >
          <Image
            source={AppAssets.homeCarouselPhysio}
            style={styles.bannerImage}
            resizeMode="contain"
          />
        </View>
      </ScrollView>

      <View style={styles.bannerDotsRow}>
        {banners.map((_, idx) => {
          const active = currentPage === idx;
          return (
            <View
              key={idx}
              style={[styles.bannerDot, active ? styles.bannerDotActive : styles.bannerDotInactive]}
            />
          );
        })}
      </View>
    </View>
  );
};

interface HomeScreenProps {
  onOpenMenu?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onOpenMenu }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    selectedCity,
    selectCity,
    setTabIndex,
    showToast,
    servicesCatalog,
    refreshServicesCatalog,
    unreadNotificationsCount,
    refreshNotifications,
  } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const supportBannerHeight = Math.round(Math.max(260, windowWidth - 32) / SUPPORT_BANNER_ASPECT_RATIO);
  const [searchFilter, setSearchFilter] = useState('');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<HealthArticleItem | null>(null);
  const [healthArticles, setHealthArticles] = useState<HealthArticleItem[]>(
    HealthcareRepository.healthArticles
  );
  const [upcomingCamps, setUpcomingCamps] = useState<BackendCampItem[]>([]);
  const [popularServices, setPopularServices] = useState<BackendPopularService[]>([]);
  const hasFocusedHomeRef = useRef(false);
  const openGoogleBusinessProfile = useCallback(async () => {
    try {
      await Linking.openURL(GOOGLE_BUSINESS_PROFILE_URL);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to open the Google Business profile.',
        { backgroundColor: AppColors.error }
      );
    }
  }, [showToast]);
  const {
    isListening,
    voiceError,
    clearVoiceError,
    toggleVoiceSearch,
    stopListening,
  } = useVoiceSearch({
    onTranscript: setSearchFilter,
    onError: (message) => showToast(message, { backgroundColor: AppColors.error }),
  });

  useFocusEffect(
    useCallback(() => {
      if (hasFocusedHomeRef.current) {
        void refreshServicesCatalog();
      }
      hasFocusedHomeRef.current = true;

      let active = true;
      contentApi
        .getBlogs()
        .then((blogs) => {
          if (active) setHealthArticles(blogs);
        })
        .catch(() => {});

      catalogApi
        .getPopularServices()
        .then((services) => {
          if (active) setPopularServices(services);
        })
        .catch((error: unknown) => {
          if (active) {
            showToast(
              error instanceof Error ? error.message : 'Unable to load popular services.',
              { backgroundColor: AppColors.error }
            );
          }
        });

      contentApi
        .getCamps()
        .then(({ camps }) => {
          if (active) setUpcomingCamps(camps.filter((camp) => isUpcomingCamp(camp)));
        })
        .catch((error: unknown) => {
          if (active) {
            showToast(
              error instanceof Error ? error.message : 'Unable to load upcoming health camps.',
              { backgroundColor: AppColors.error }
            );
          }
        });

      return () => {
        active = false;
      };
    }, [refreshServicesCatalog, showToast])
  );

  const filteredServices = searchFilter.trim()
    ? servicesCatalog.filter((s) => {
        const q = searchFilter.toLowerCase().trim();
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.diseaseTags.some((tag) => tag.toLowerCase().includes(q))
        );
      })
    : null;

  const openService = (service: ServiceModel) => {
    navigateToService(navigation, service);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* 1. HEADER SECTION */}
        <View style={styles.headerSection}>
          {/* Row 1: Menu + Logo + Notification + Profile */}
          <View style={styles.headerRow1}>
            <TouchableOpacity
              onPress={() => onOpenMenu?.()}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              style={styles.menuBtn}
            >
              <MaterialIcons name="menu" size={28} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.brandRow}>
              <Image source={AppAssets.logoWhite} style={styles.headerLogo} resizeMode="contain" />
            </View>

            <TouchableOpacity
              onPress={() => {
                refreshNotifications();
                setNotifModalVisible(true);
              }}
              style={styles.notifBtn}
            >
              <MaterialIcons name="notifications" size={26} color="#FFFFFF" />
              {unreadNotificationsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotificationsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setTabIndex(4)} style={styles.avatarBtn}>
              <MaterialIcons name="account-circle" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Row 2: Location & 24x7 Emergency */}
          <View style={styles.headerRow2}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('SelectLocation', { isChangingLocation: true })}
              style={styles.locationPill}
            >
              <MaterialIcons name="location-on" size={14} color={AppColors.mintStroke} />
              <Text style={styles.locationText} numberOfLines={1}>
                {selectedCity}, UP
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={16} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setEmergencyModalVisible(true)}
              style={styles.emergencyPill}
            >
              <MaterialIcons name="phone-in-talk" size={13} color="#FFFFFF" />
              <Text style={styles.emergencyText} numberOfLines={1}>
                24x7 Emergency
              </Text>
            </TouchableOpacity>
          </View>

          {/* Row 3: Search Bar */}
          <View>
            <View style={[styles.searchBar, isListening && styles.searchBarListening]}>
              <MaterialIcons name="search" size={22} color={AppColors.primaryEmerald} style={{ marginLeft: 14 }} />
              <TextInput
                value={searchFilter}
                onChangeText={(text) => {
                  if (voiceError) clearVoiceError();
                  setSearchFilter(text);
                }}
                placeholder="Search services, doctors, lab tests..."
                placeholderTextColor={AppColors.textLight}
                style={styles.searchInput}
              />
              {searchFilter.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setSearchFilter('');
                    clearVoiceError();
                  }}
                  style={styles.searchClearBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <MaterialIcons name="clear" size={18} color={AppColors.textSlate} />
                </TouchableOpacity>
              )}
              <View style={styles.searchDivider} />
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={toggleVoiceSearch}
                accessibilityRole="button"
                accessibilityLabel={isListening ? 'Stop voice search' : 'Search by voice'}
                style={[styles.searchMicBtn, isListening && styles.searchMicBtnActive]}
              >
                <MaterialIcons
                  name={isListening ? 'graphic-eq' : 'mic'}
                  size={19}
                  color={isListening ? '#FFFFFF' : AppColors.primaryEmerald}
                />
              </TouchableOpacity>
            </View>
            {isListening && (
              <View style={styles.voiceStatusRow}>
                <View style={styles.voiceStatusLeft}>
                  <View style={styles.listeningDot} />
                  <Text style={styles.voiceStatusText}>Listening... Speak a service name</Text>
                </View>
                <TouchableOpacity onPress={stopListening} accessibilityRole="button">
                  <Text style={styles.voiceStopText}>Stop</Text>
                </TouchableOpacity>
              </View>
            )}
            {!isListening && voiceError && (
              <View style={styles.voiceErrorRow}>
                <MaterialIcons name="error-outline" size={15} color={AppColors.error} />
                <Text style={styles.voiceErrorText}>{voiceError}</Text>
                <TouchableOpacity
                  onPress={clearVoiceError}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss voice search error"
                >
                  <MaterialIcons name="close" size={15} color={AppColors.textSlate} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* SEARCH RESULTS MODE */}
        {filteredServices !== null ? (
          <View style={styles.searchResultsWrap}>
            <Text style={styles.searchResultsHeading}>
              Search Results ({filteredServices.length})
            </Text>
            {filteredServices.length === 0 ? (
              <View style={styles.noSearchWrap}>
                <Text style={styles.noSearchText}>No healthcare services matching your search</Text>
              </View>
            ) : (
              filteredServices.map((service) => (
                <TouchableOpacity
                  key={service.id}
                  activeOpacity={0.85}
                  onPress={() => openService(service)}
                  style={styles.searchResultCard}
                >
                  <Image source={service.image} style={styles.searchResultImg} resizeMode="cover" />
                  <View style={{ flex: 1, marginHorizontal: 12 }}>
                    <Text style={styles.searchResultName}>{service.name}</Text>
                    <Text style={styles.searchResultDur}>⚡ {service.duration ?? '60 mins'}</Text>
                  </View>
                  <MaterialIcons name="arrow-forward" size={20} color={AppColors.primaryEmerald} />
                </TouchableOpacity>
              ))
            )}
          </View>
        ) : (
          <View>
            {/* 2. HERO AUTO-ROTATING BANNER SLIDER */}
            <HomeAutoBannerSlider />

            {/* 3. POPULAR HEALTH PROBLEMS */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="show-chart" size={20} color={AppColors.primaryEmerald} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  Popular Health Problems
                </Text>
              </View>
              <TouchableOpacity onPress={() => setTabIndex(1)} style={styles.viewAllRow}>
                <Text style={styles.viewAllText}>View All</Text>
                <MaterialIcons name="arrow-forward" size={16} color={AppColors.primaryEmerald} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizPad}
            >
              {HealthcareRepository.healthProblems.map((prob, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.85}
                  onPress={() => {
                    const target =
                      servicesCatalog.find((s) => s.id === prob.targetServiceId) ??
                      HealthcareRepository.getServiceById(prob.targetServiceId);
                    if (target) openService(target);
                  }}
                  style={styles.problemCard}
                >
                  <Image source={prob.image} style={styles.problemImg} resizeMode="cover" />
                  <Text style={styles.problemTitle} numberOfLines={2}>
                    {prob.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 4. POPULAR SERVICES */}
            <HomePopularServicesSection
              key={popularServices.map((service) => service.id).join('|')}
              items={popularServices}
              servicesCatalog={servicesCatalog}
              onSelectService={openService}
              onViewAll={() => setTabIndex(1)}
            />

            {upcomingCamps.length > 0 && (
              <View>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <MaterialIcons name="event-available" size={20} color={AppColors.primaryEmerald} />
                    <Text style={styles.sectionTitle} numberOfLines={1}>
                      Upcoming Health Camps
                    </Text>
                  </View>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizPad}
                >
                  {upcomingCamps.map((camp) => (
                    <View key={camp.campId} style={styles.campCard}>
                      {camp.imageUrl ? (
                        <Image
                          source={{ uri: camp.imageUrl }}
                          style={styles.campImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[styles.campImage, styles.campImagePlaceholder]}>
                          <MaterialIcons name="event" size={30} color={AppColors.primaryEmerald} />
                        </View>
                      )}
                      <View style={styles.campBody}>
                        <Text style={styles.campTitle} numberOfLines={2}>
                          {camp.name}
                        </Text>
                        <View style={styles.campMetaRow}>
                          <MaterialIcons name="calendar-today" size={13} color={AppColors.primaryEmerald} />
                          <Text style={styles.campMetaText} numberOfLines={1}>
                            {camp.date}{camp.time ? ` · ${camp.time}` : ''}
                          </Text>
                        </View>
                        <View style={styles.campMetaRow}>
                          <MaterialIcons name="location-on" size={14} color={AppColors.primaryEmerald} />
                          <Text style={styles.campMetaText} numberOfLines={1}>
                            {camp.location}
                          </Text>
                        </View>
                        {!!camp.description && (
                          <Text style={styles.campDescription} numberOfLines={2}>
                            {camp.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* 6. PATIENT REVIEWS */}
            <PatientReviewsCarousel
              reviews={HealthcareRepository.patientReviews}
              onGoogleProfilePress={openGoogleBusinessProfile}
            />

            {/* 5. HEALTH TIPS & ARTICLES */}
            {healthArticles.length > 0 && (
              <View>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <MaterialIcons name="menu-book" size={20} color={AppColors.primaryEmerald} />
                    <Text style={styles.sectionTitle} numberOfLines={1}>
                      Health Tips & Articles
                    </Text>
                  </View>
                  <View style={styles.viewAllRow}>
                    <Text style={styles.viewAllText}>View All</Text>
                    <MaterialIcons name="arrow-forward" size={16} color={AppColors.primaryEmerald} />
                  </View>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizPad}
                >
                  {healthArticles.map((art) => (
                    <TouchableOpacity
                      key={art.id}
                      activeOpacity={0.85}
                      onPress={() => setSelectedArticle(art)}
                      style={styles.articleCard}
                    >
                      <Image
                        source={art.imageUrl ? { uri: art.imageUrl } : art.image}
                        style={styles.articleImg}
                        resizeMode="cover"
                      />
                      <View style={styles.articleBody}>
                        <Text style={styles.articleTitle} numberOfLines={2}>
                          {art.title}
                        </Text>
                        <Text style={styles.articleDate}>📅 {art.date}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* 6. BOOK YOUR SERVICE NOW BANNER */}
            <View style={styles.bookNowCard}>
              <MaterialIcons name="edit-calendar" size={30} color={AppColors.primaryEmerald} />
              <View style={styles.bookNowTextCol}>
                <Text style={styles.bookNowTitle}>Book Your{'\n'}Service Now</Text>
                <Text style={styles.bookNowBullets}>
                  ✓ Select Service{'\n'}✓ Choose Date & Time{'\n'}✓ Instant Confirmation
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setTabIndex(1)}
                style={styles.bookNowBtn}
              >
                <Text style={styles.bookNowBtnText}>Book Now</Text>
                <MaterialIcons name="arrow-forward" size={13} color="#FFFFFF" style={{ marginLeft: 4 }} />
              </TouchableOpacity>
            </View>

            {/* 7. OUR SERVICE LOCATIONS IN LUCKNOW */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="location-on" size={22} color={AppColors.primary} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  Our Service Locations in Lucknow
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('SelectLocation', { isChangingLocation: true })}
                style={styles.viewAllRow}
              >
                <Text style={[styles.viewAllText, { color: AppColors.primary }]}>View All</Text>
                <MaterialIcons name="arrow-forward" size={16} color={AppColors.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizPad}
            >
              {HealthcareRepository.lucknowLocations.map((loc, idx) => {
                const isCurrent = selectedCity.toLowerCase().includes(loc.name.toLowerCase());
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.85}
                    onPress={() => {
                      selectCity(loc.name);
                      showToast(`Serving ${loc.name}, Lucknow with 24x7 Dr Jhatka Medicare teams!`, {
                        backgroundColor: AppColors.primary,
                      });
                    }}
                    style={[styles.locCard, isCurrent && styles.locCardActive]}
                  >
                    <Image source={loc.image} style={styles.locImg} resizeMode="cover" />
                    <View style={styles.locLabelRow}>
                      <MaterialIcons name="location-pin" size={12} color={AppColors.error} />
                      <Text style={styles.locName} numberOfLines={1}>
                        {loc.name}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* 8. OUR PARTNERS & NETWORK */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="handshake" size={22} color={AppColors.primary} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  Our Partners & Network
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  showToast('Dr Jhatka Medicare — Certified Lucknow Healthcare Network', {
                    backgroundColor: AppColors.primary,
                  })
                }
                style={styles.viewAllRow}
              >
                <Text style={[styles.viewAllText, { color: AppColors.primary }]}>View All</Text>
                <MaterialIcons name="arrow-forward" size={16} color={AppColors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.fourColRow}>
              {[
                {
                  title: 'Hospitals\nPartners',
                  icon: 'local-hospital',
                  info: '15+ Top NABH Accredited Partner Hospitals in Lucknow with priority admission.',
                },
                {
                  title: 'Lab\nPartners',
                  icon: 'science',
                  info: 'NABL Accredited Diagnostics & Pathology Network in Lucknow.',
                },
                {
                  title: 'Doctor\nNetwork',
                  icon: 'medical-services',
                  info: '50+ Verified Senior Specialists & Home Visit Doctors in Lucknow.',
                },
                {
                  title: 'Physiotherapist\nNetwork',
                  icon: 'accessibility-new',
                  info: 'Certified BPT & MPT Physiotherapists for home rehabilitation in Lucknow.',
                },
              ].map((p, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.85}
                  onPress={() => {
                    if (p.title.includes('Doctor')) {
                      navigation.navigate('DoctorVisitService');
                    } else if (p.title.includes('Physio')) {
                      navigation.navigate('PhysiotherapyService');
                    } else {
                      showToast(p.info, { backgroundColor: AppColors.primary });
                    }
                  }}
                  style={styles.gridMiniCard}
                >
                  <View style={styles.miniCircleIcon}>
                    <AppIcon name={p.icon} size={22} color={AppColors.primary} />
                  </View>
                  <Text style={styles.miniCardTitle} numberOfLines={2}>
                    {p.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 9. EXPLORE MORE */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="grid-view" size={20} color={AppColors.primary} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  Explore More
                </Text>
              </View>
            </View>

            <View style={styles.fourColRow}>
              {[
                {
                  title: 'Family\nProfile',
                  icon: 'people',
                  onPress: () => setTabIndex(4),
                },
                {
                  title: 'Add\nFamily Member',
                  icon: 'person-add-alt-1',
                  onPress: () => navigation.navigate('FamilyMembers'),
                },
                {
                  title: 'My\nReports',
                  icon: 'description',
                  onPress: () => setTabIndex(3),
                },
                {
                  title: 'Health\nRecords',
                  icon: 'health-and-safety',
                  onPress: () => navigation.navigate('HealthCard'),
                },
              ].map((it, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.85}
                  onPress={it.onPress}
                  style={styles.gridMiniCard}
                >
                  <View style={styles.miniCircleIcon}>
                    <MaterialIcons
                      name={it.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                      size={22}
                      color={AppColors.primary}
                    />
                  </View>
                  <Text style={styles.miniCardTitle} numberOfLines={2}>
                    {it.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 10. COMPLETE HEALTHCARE SUPPORT BANNER */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setTabIndex(1)}
              style={[styles.supportBannerWrap, { height: supportBannerHeight }]}
            >
              <Image source={AppAssets.homeBannerCare} style={styles.bannerImage} resizeMode="cover" />
            </TouchableOpacity>

            {/* 11. EMERGENCY ASSISTANCE */}
            <View style={styles.assistCard}>
              <View style={styles.assistIconCircle}>
                <MaterialIcons name="phone-in-talk" size={20} color={AppColors.primary} />
              </View>
              <View style={{ flex: 1, marginHorizontal: 8 }}>
                <Text style={styles.assistTitle} numberOfLines={1}>
                  Need Immediate Assistance?
                </Text>
                <Text style={styles.assistSub} numberOfLines={1}>
                  Talk to our care team now.
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setEmergencyModalVisible(true)}
                style={styles.assistCallBtn}
              >
                <MaterialIcons name="call" size={13} color="#FFFFFF" />
                <Text style={styles.assistCallText}>+91 80050 12345</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 24 }} />
          </View>
        )}
      </ScrollView>

      {/* Emergency Call Modal */}
      <Modal
        visible={emergencyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEmergencyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.emergencyDialog}>
            <View style={styles.emergencyDialogHeader}>
              <MaterialIcons name="phone-in-talk" size={28} color={AppColors.error} />
              <Text style={styles.emergencyDialogTitle}>24x7 Emergency Help</Text>
            </View>
            <Text style={styles.emergencyDialogBody}>
              Call Dr Jhatka Medicare 24x7 Emergency Ambulance & Helpline in Lucknow:
            </Text>
            <View style={styles.emergencyNumberBox}>
              <MaterialIcons name="call" size={22} color={AppColors.error} />
              <Text style={styles.emergencyNumber}>+91 80050 12345</Text>
            </View>
            <View style={styles.emergencyActions}>
              <TouchableOpacity
                onPress={() => setEmergencyModalVisible(false)}
                style={styles.closeTextBtn}
              >
                <Text style={styles.closeTextBtnLabel}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  setEmergencyModalVisible(false);
                  try {
                    await Linking.openURL('tel:+918005012345');
                  } catch {
                    showToast('24x7 Emergency Helpline: +91 80050 12345', {
                      backgroundColor: AppColors.primaryEmerald,
                    });
                  }
                }}
                style={styles.callNowBtn}
              >
                <Text style={styles.callNowBtnLabel}>Call Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <NotificationsModal
        visible={notifModalVisible}
        onClose={() => setNotifModalVisible(false)}
      />

      {/* Article Details Bottom Sheet Modal */}
      <Modal
        visible={selectedArticle !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedArticle(null)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setSelectedArticle(null)}
          />
          {selectedArticle && (
            <View style={styles.articleSheet}>
              <View style={styles.sheetHandle} />
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image
                  source={selectedArticle.imageUrl ? { uri: selectedArticle.imageUrl } : selectedArticle.image}
                  style={styles.sheetArticleImg}
                  resizeMode="cover"
                />
                <Text style={styles.sheetArticleTitle}>{selectedArticle.title}</Text>
                <Text style={styles.sheetArticleMeta}>
                  Published: {selectedArticle.date} • Dr Jhatka Medicare Medical Editorial
                </Text>
                <View style={styles.sheetDivider} />
                <Text style={styles.sheetArticleBody}>
                  {selectedArticle.fullContent || selectedArticle.description}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedArticle(null);
                    setTabIndex(1);
                  }}
                  style={styles.consultBtn}
                >
                  <Text style={styles.consultBtnText}>Consult Specialist Now</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerSection: {
    backgroundColor: '#00582B',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
  },
  headerRow1: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuBtn: {
    padding: 2,
  },
  brandRow: {
    flex: 1,
    alignItems: 'center',
    marginLeft: 10,
  },
  headerLogo: {
    width: '100%',
    height: 42,
  },
  notifBtn: {
    position: 'relative',
    padding: 2,
  },
  notifBadge: {
    position: 'absolute',
    right: -2,
    top: -2,
    backgroundColor: AppColors.error,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    color: '#FFFFFF',
  },
  avatarBtn: {
    marginLeft: 8,
  },
  headerRow2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: '48%',
  },
  locationText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    color: '#FFFFFF',
    marginLeft: 2,
    flexShrink: 1,
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.error,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    ...createShadow('#000000', 0.2, 4, 2, 3),
  },
  emergencyText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 11,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    height: 46,
    marginTop: 12,
    ...createShadow('#000000', 0.08, 8, 2, 3),
  },
  searchBarListening: {
    borderWidth: 1,
    borderColor: AppColors.primaryEmerald,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    color: AppColors.textDark,
  },
  searchClearBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  searchDivider: {
    width: 1,
    height: 20,
    backgroundColor: AppColors.mintStroke,
    marginRight: 6,
  },
  searchMicBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: AppColors.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  searchMicBtnActive: {
    backgroundColor: AppColors.primaryEmerald,
  },
  voiceStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
  },
  voiceStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  listeningDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.primaryEmerald,
    marginRight: 8,
  },
  voiceStatusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryEmerald,
  },
  voiceStopText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryEmerald,
    marginLeft: 8,
  },
  voiceErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  voiceErrorText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 11.5,
    color: '#B91C1C',
    marginHorizontal: 6,
  },
  searchResultsWrap: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchResultsHeading: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: '#00582B',
    marginBottom: 12,
  },
  noSearchWrap: {
    padding: 32,
    alignItems: 'center',
  },
  noSearchText: {
    fontFamily: FontFamily.regular,
    color: AppColors.textLight,
  },
  searchResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    padding: 12,
    marginBottom: 10,
  },
  searchResultImg: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  searchResultName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  searchResultDur: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textSlate,
    marginTop: 2,
  },
  bannerSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  bannerScroll: {
    height: 145,
    borderRadius: 18,
  },
  bannerSlide: {
    height: 145,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerDotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  bannerDot: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  bannerDotActive: {
    width: 20,
    backgroundColor: AppColors.primaryEmerald,
  },
  bannerDotInactive: {
    width: 6,
    backgroundColor: '#CBD5E1',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: AppColors.textDark,
    marginLeft: 6,
    flexShrink: 1,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  viewAllText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.primaryEmerald,
    marginRight: 2,
  },
  horizPad: {
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  problemCard: {
    width: 85,
    height: 102,
    marginRight: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    ...createShadow('#000000', 0.04, 6, 2, 2),
  },
  problemImg: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  problemTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: AppColors.textDark,
    textAlign: 'center',
    lineHeight: 12,
    marginTop: 6,
  },
  articleCard: {
    width: 175,
    height: 148,
    marginRight: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    ...createShadow('#000000', 0.04, 6, 2, 2),
  },
  articleImg: {
    width: '100%',
    height: 67,
  },
  articleBody: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  articleTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.textDark,
    lineHeight: 13,
  },
  articleDate: {
    fontFamily: FontFamily.medium,
    fontSize: 9.5,
    color: AppColors.textSlate,
    marginTop: 4,
  },
  campCard: {
    width: 270,
    marginRight: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    overflow: 'hidden',
    ...createShadow('#000000', 0.05, 7, 3, 2),
  },
  campImage: {
    width: '100%',
    height: 112,
    backgroundColor: AppColors.mintBackground,
  },
  campImagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  campBody: {
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  campTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    lineHeight: 17,
    color: AppColors.textDark,
    marginBottom: 5,
  },
  campMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  campMetaText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: AppColors.textMedium,
    marginLeft: 4,
  },
  campDescription: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    lineHeight: 14,
    color: AppColors.textSlate,
    marginTop: 5,
  },
  bookNowCard: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: AppColors.mintSoft,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: AppColors.mintStroke,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookNowTextCol: {
    flex: 1,
    marginHorizontal: 10,
  },
  bookNowTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 13.5,
    color: AppColors.textDark,
    lineHeight: 16,
  },
  bookNowBullets: {
    fontFamily: FontFamily.medium,
    fontSize: 9.5,
    color: '#15803D',
    lineHeight: 12.5,
    marginTop: 3,
  },
  bookNowBtn: {
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookNowBtnText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 11.5,
    color: '#FFFFFF',
  },
  locCard: {
    width: 90,
    height: 104,
    marginRight: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    ...createShadow('#000000', 0.04, 6, 2, 2),
  },
  locCardActive: {
    borderColor: AppColors.primary,
    borderWidth: 1.5,
  },
  locImg: {
    width: '100%',
    height: 70,
  },
  locLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  locName: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: AppColors.textDark,
    marginLeft: 2,
    flexShrink: 1,
  },
  fourColRow: {
    flexDirection: 'row',
    paddingHorizontal: 13,
  },
  gridMiniCard: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 12,
    paddingHorizontal: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    ...createShadow('#000000', 0.04, 6, 2, 2),
  },
  miniCircleIcon: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: AppColors.mintBackground,
  },
  miniCardTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: AppColors.textDark,
    textAlign: 'center',
    lineHeight: 12,
    marginTop: 8,
  },
  supportBannerWrap: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 6,
    borderRadius: 18,
    overflow: 'hidden',
  },
  supportBannerImg: {
    width: '100%',
    height: 145,
  },
  assistCard: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 10,
    padding: 10,
    backgroundColor: AppColors.mintSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    flexDirection: 'row',
    alignItems: 'center',
  },
  assistIconCircle: {
    padding: 7,
    borderRadius: 20,
    backgroundColor: AppColors.mintPillBg,
  },
  assistTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  assistSub: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: AppColors.textSlate,
    marginTop: 2,
  },
  assistCallBtn: {
    backgroundColor: AppColors.primary,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow(AppColors.primary, 0.3, 4, 2, 3),
  },
  assistCallText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 10.5,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emergencyDialog: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  emergencyDialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emergencyDialogTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: AppColors.textDark,
    marginLeft: 10,
  },
  emergencyDialogBody: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textMedium,
    lineHeight: 20,
  },
  emergencyNumberBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  emergencyNumber: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: '#B91C1C',
    marginLeft: 10,
  },
  emergencyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  closeTextBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  closeTextBtnLabel: {
    fontFamily: FontFamily.semiBold,
    color: AppColors.textMedium,
  },
  callNowBtn: {
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  callNowBtnLabel: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  articleSheet: {
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetArticleImg: {
    width: '100%',
    height: 180,
    borderRadius: 16,
  },
  sheetArticleTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: '#00582B',
    marginTop: 14,
  },
  sheetArticleMeta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textSlate,
    marginTop: 6,
  },
  sheetDivider: {
    height: 1,
    backgroundColor: AppColors.border,
    marginVertical: 14,
  },
  sheetArticleBody: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#334155',
    lineHeight: 21,
  },
  consultBtn: {
    marginTop: 20,
    marginBottom: 12,
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  consultBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
