import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useSmartSearch } from '../hooks/useSmartSearch';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import { navigateToService, RootStackParamList } from '../navigation/types';
import { openSmartSearchResult } from '../utils/smartSearchNavigation';
import { NotificationsModal } from '../components/NotificationsModal';
import { ServiceCard } from '../components/ServiceCard';
import { SmartSearchResults } from '../components/SmartSearchResults';
import { ServiceModel, ServicePackage } from '../types/models';
import {
  isDiagnosticPackage,
  isDiagnosticService,
  isLabTestPackage,
  isLabTestService,
} from '../utils/serviceCategories';

const BRAND_PRIMARY_GREEN = '#00843D';
const BRAND_DARK_GREEN = '#006B35';
const BRAND_LIGHT_GREEN = '#E9F7EF';
const BRAND_TEXT = '#17212B';
const BRAND_SECONDARY_TEXT = '#64748B';

interface CategoryItem {
  label: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
}

interface ServiceListItem {
  key: string;
  service: ServiceModel;
}

function serviceWithPackage(service: ServiceModel, servicePackage: ServicePackage): ServiceModel {
  const packageDetails = servicePackage.features.join('. ');
  return {
    ...service,
    name: servicePackage.title,
    shortDescription: packageDetails || service.shortDescription,
    fullDescription: packageDetails || service.fullDescription,
    duration: servicePackage.duration,
    benefits: servicePackage.features,
    packages: [servicePackage],
  };
}

const CATEGORIES: CategoryItem[] = [
  { label: 'All', icon: 'grid-view' },
  { label: 'Physiotherapy', icon: 'accessibility-new' },
  { label: 'Ambulance', icon: 'airport-shuttle' },
  { label: 'Doctor Visit', icon: 'medical-services' },
  { label: 'Nursing', icon: 'health-and-safety' },
  { label: 'Diagnostic Services', icon: 'biotech' },
  { label: 'Lab Tests', icon: 'science' },
  { label: 'Other Healthcare Services', icon: 'health-and-safety' },
  { label: 'ICU at Home', icon: 'monitor-heart' },
  { label: 'Health Card', icon: 'badge' },
  { label: 'First Aid', icon: 'healing' },
  { label: 'Home Care', icon: 'elderly' },
];

const SERVICE_PRIORITY_MATCHERS: ((service: ServiceModel) => boolean)[][] = [
  [
    (s) => s.id === 'physio_1',
    (s) => s.category.toLowerCase().includes('physio') || s.name.toLowerCase().includes('physio'),
  ],
  [
    (s) => s.id === 'amb_normal' || s.name.toLowerCase() === 'ambulance service',
    (s) => s.category.toLowerCase().includes('ambulance') || s.name.toLowerCase().includes('ambulance'),
  ],
  [
    (s) => s.id === 'doc_visit_1',
    (s) => s.category.toLowerCase().includes('doctor') || s.name.toLowerCase().includes('doctor'),
  ],
  [
    (s) => s.id === 'nursing_1',
    (s) => s.category.toLowerCase().includes('nurs') || s.name.toLowerCase().includes('nurs'),
  ],
];

function orderServicesForDisplay(items: ServiceListItem[]): ServiceListItem[] {
  const prioritized: ServiceListItem[] = [];
  const usedKeys = new Set<string>();

  for (const matchers of SERVICE_PRIORITY_MATCHERS) {
    let matched: ServiceListItem | undefined;
    for (const matches of matchers) {
      matched = items.find((item) => !usedKeys.has(item.key) && matches(item.service));
      if (matched) break;
    }
    if (matched) {
      prioritized.push(matched);
      usedKeys.add(matched.key);
    }
  }

  for (const item of items) {
    if (!usedKeys.has(item.key)) {
      prioritized.push(item);
    }
  }

  return prioritized;
}

export const ServicesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: screenWidth } = useWindowDimensions();
  const {
    servicesCatalog,
    catalogLoading,
    refreshServicesCatalog,
    selectedServicesCategory: selectedCategory,
    setSelectedServicesCategory: setSelectedCategory,
    unreadNotificationsCount,
    refreshNotifications,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const { smartResults, isFallback: smartFallback, smartLoading } = useSmartSearch(searchQuery);

  const {
    isListening,
    voiceError,
    clearVoiceError,
    toggleVoiceSearch,
    stopListening,
  } = useVoiceSearch({
    onTranscript: (text) => {
      setSearchQuery(text);
    },
    onError: (message) => {
      showToast(message, { backgroundColor: AppColors.error });
    },
  });

  const serviceItems = useMemo<ServiceListItem[]>(() => {
    const asItem = (service: ServiceModel, key = service.id): ServiceListItem => ({ key, service });
    const packageItems = (
      service: ServiceModel,
      packages: ServicePackage[],
      prefix: string
    ): ServiceListItem[] =>
      packages.map((servicePackage) => ({
        key: `${prefix}:${service.id}:${servicePackage.id}`,
        service: serviceWithPackage(service, servicePackage),
      }));

    let list: ServiceListItem[];
    if (selectedCategory === 'Diagnostic Services') {
      list = servicesCatalog.flatMap((service) => {
        const diagnosticPackages = service.packages.filter(isDiagnosticPackage);
        const serviceItem =
          isDiagnosticService(service) && diagnosticPackages.length === 0 ? [asItem(service)] : [];
        return [...serviceItem, ...packageItems(service, diagnosticPackages, 'diagnostic')];
      });
    } else if (selectedCategory === 'Lab Tests') {
      list = servicesCatalog
        .filter(isLabTestService)
        .flatMap((service) => {
          const labPackages = service.packages.filter(isLabTestPackage);
          return labPackages.length > 0
            ? packageItems(service, labPackages, 'lab')
            : [asItem({ ...service, packages: [] })];
        });
    } else if (selectedCategory === 'Other Healthcare Services') {
      list = servicesCatalog
        .filter(
          (service) =>
            !isDiagnosticService(service) &&
            !isLabTestService(service) &&
            !service.packages.some(isDiagnosticPackage)
        )
        .map((service) => asItem(service));
    } else if (selectedCategory === 'All') {
      list = servicesCatalog.flatMap((service) => {
        const labPackages = service.packages.filter(isLabTestPackage);
        const diagnosticPackages = service.packages.filter(isDiagnosticPackage);
        if (isLabTestService(service)) {
          return [
            asItem({ ...service, packages: labPackages }),
            ...packageItems(service, diagnosticPackages, 'diagnostic'),
          ];
        }
        if (isDiagnosticService(service) || diagnosticPackages.length > 0) {
          return diagnosticPackages.length > 0
            ? packageItems(service, diagnosticPackages, 'diagnostic')
            : [asItem(service)];
        }
        return [asItem(service)];
      });
    } else {
      const filter = selectedCategory.toLowerCase();
      list = servicesCatalog
        .filter((service) => {
          const cat = service.category.toLowerCase();
          const name = service.name.toLowerCase();
          if (filter === 'ambulance') return cat.includes('ambulance') || name.includes('ambulance');
          if (filter === 'icu at home') return cat.includes('icu') || name.includes('icu');
          if (filter === 'health card') return cat.includes('health card') || name.includes('card');
          if (filter === 'doctor visit') return cat.includes('doctor') || name.includes('doctor');
          if (filter === 'physiotherapy') return cat.includes('physio') || name.includes('physio');
          if (filter === 'nursing') return cat.includes('nurs') || name.includes('nurs');
          if (filter === 'first aid') return cat.includes('first aid') || name.includes('first aid');
          if (filter === 'home care') return cat.includes('home care') || name.includes('home care');
          return cat === filter;
        })
        .map((service) => asItem(service));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        ({ service }) =>
          service.name.toLowerCase().includes(q) ||
          service.category.toLowerCase().includes(q) ||
          service.shortDescription.toLowerCase().includes(q) ||
          service.diseaseTags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    if (selectedCategory === 'All' || selectedCategory === 'Other Healthcare Services') {
      return orderServicesForDisplay(list);
    }
    return list;
  }, [searchQuery, selectedCategory, servicesCatalog]);

  const isNarrowScreen = screenWidth < 360;
  const horizontalPadding = isNarrowScreen ? 12 : 16;
  const columnGap = isNarrowScreen ? 10 : 12;
  const cardWidth = Math.floor((screenWidth - horizontalPadding * 2 - columnGap) / 2);
  const useScrollFallback = screenWidth < 320 || CATEGORIES.length > 10;

  const renderCategoryChip = (item: CategoryItem, inScroll = false) => {
    const isSelected = selectedCategory === item.label;
    return (
      <TouchableOpacity
        key={item.label}
        activeOpacity={0.78}
        hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
        onPress={() => setSelectedCategory(item.label)}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        style={[
          styles.chip,
          isNarrowScreen && styles.chipCompact,
          inScroll && styles.chipScrollItem,
          isSelected ? styles.chipActive : styles.chipInactive,
        ]}
      >
        <MaterialIcons
          name={item.icon}
          size={isNarrowScreen ? 12.5 : 13.5}
          color={isSelected ? '#FFFFFF' : BRAND_DARK_GREEN}
          style={styles.chipIcon}
        />
        <Text
          numberOfLines={1}
          style={[
            styles.chipText,
            isNarrowScreen && styles.chipTextCompact,
            isSelected ? styles.chipTextActive : styles.chipTextInactive,
          ]}
        >
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <Text style={styles.headerTitle}>Services</Text>
        <TouchableOpacity
          onPress={() => {
            refreshNotifications();
            setNotifModalVisible(true);
          }}
          accessibilityLabel="Notifications"
          style={styles.bellWrap}
        >
          <MaterialIcons name="notifications" size={27} color={BRAND_PRIMARY_GREEN} />
          {unreadNotificationsCount > 0 && (
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>{unreadNotificationsCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <NotificationsModal
        visible={notifModalVisible}
        onClose={() => setNotifModalVisible(false)}
      />

      {/* Search Bar with Voice Mic */}
      <View style={[styles.searchWrap, { paddingHorizontal: horizontalPadding }]}>
        <View
          style={[
            styles.searchBox,
            searchFocused && styles.searchBoxFocused,
            isListening && styles.searchBoxListening,
          ]}
        >
          <MaterialIcons
            name="search"
            size={21}
            color={searchFocused || isListening ? BRAND_PRIMARY_GREEN : BRAND_SECONDARY_TEXT}
            style={styles.searchIconLeft}
          />
          <TextInput
            value={searchQuery}
            onChangeText={(text) => {
              if (voiceError) clearVoiceError();
              setSearchQuery(text);
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search services, symptoms (bukhar, kamar dard)..."
            placeholderTextColor={BRAND_SECONDARY_TEXT}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                clearVoiceError();
              }}
              accessibilityLabel="Clear search"
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              style={styles.clearBtn}
            >
              <MaterialIcons name="close" size={18} color={BRAND_SECONDARY_TEXT} />
            </TouchableOpacity>
          )}
          <View style={styles.searchDivider} />
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={toggleVoiceSearch}
            accessibilityRole="button"
            accessibilityLabel={isListening ? 'Stop voice search' : 'Search by voice'}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
            style={[styles.micBtn, isListening && styles.micBtnActive]}
          >
            <MaterialIcons
              name={isListening ? 'graphic-eq' : 'mic'}
              size={19}
              color={isListening ? '#FFFFFF' : BRAND_PRIMARY_GREEN}
            />
          </TouchableOpacity>
        </View>

        {isListening && (
          <View style={styles.voiceStatusRow}>
            <View style={styles.voiceStatusLeft}>
              <View style={styles.listeningDot} />
              <Text style={styles.voiceStatusText}>Listening... Speak a service name</Text>
            </View>
            <TouchableOpacity onPress={stopListening} hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}>
              <Text style={styles.voiceStopText}>Stop</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isListening && Boolean(voiceError) && (
          <View style={styles.voiceErrorRow}>
            <MaterialIcons name="error-outline" size={15} color={AppColors.error} />
            <Text style={styles.voiceErrorText}>{voiceError}</Text>
            <TouchableOpacity
              onPress={clearVoiceError}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialIcons name="close" size={15} color={BRAND_SECONDARY_TEXT} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Compact Category Filters */}
      <View style={styles.categoriesSection}>
        {useScrollFallback ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.chipsScroll, { paddingHorizontal: horizontalPadding }]}
          >
            {CATEGORIES.map((item) => renderCategoryChip(item, true))}
          </ScrollView>
        ) : (
          <View style={[styles.chipsGrid, { paddingHorizontal: horizontalPadding }]}>
            {CATEGORIES.map((item) => renderCategoryChip(item, false))}
          </View>
        )}
      </View>

      {/* 2-Column Services Grid */}
      {serviceItems.length === 0 ? (
        smartLoading || smartResults.length > 0 ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: horizontalPadding, paddingTop: 10, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <SmartSearchResults
              results={smartResults}
              loading={smartLoading}
              isFallback={smartFallback}
              onSelect={(item) =>
                openSmartSearchResult(item, {
                  navigation,
                  servicesCatalog,
                  setSelectedServicesCategory: setSelectedCategory,
                  clearSearch: () => setSearchQuery(''),
                })
              }
            />
          </ScrollView>
        ) : (
          <View style={styles.emptyWrap}>
            {selectedCategory !== 'All' && (
              <Text style={styles.listHeading}>{selectedCategory}</Text>
            )}
            <MaterialIcons name="search-off" size={38} color="#94A3B8" />
            <Text style={styles.emptyText}>
              {selectedCategory === 'Diagnostic Services'
                ? 'No diagnostic services are currently available in the service catalogue.'
                : selectedCategory === 'Lab Tests'
                  ? 'No lab tests are currently available in the service catalogue.'
                  : 'No services found matching your criteria'}
            </Text>
            {(searchQuery.trim().length > 0 || selectedCategory !== 'All') && (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Show All Services</Text>
              </TouchableOpacity>
            )}
          </View>
        )
      ) : (
        <FlatList
          data={serviceItems}
          numColumns={2}
          keyExtractor={(item) => item.key}
          ListHeaderComponent={
            <View>
              {searchQuery.trim().length >= 2 && (
                <View style={{ paddingTop: 6 }}>
                  <SmartSearchResults
                    results={smartResults}
                    loading={smartLoading}
                    isFallback={smartFallback}
                    onSelect={(item) =>
                      openSmartSearchResult(item, {
                        navigation,
                        servicesCatalog,
                        setSelectedServicesCategory: setSelectedCategory,
                        clearSearch: () => setSearchQuery(''),
                      })
                    }
                  />
                </View>
              )}
              <View style={styles.listHeader}>
                <Text style={styles.listHeading}>
                  {selectedCategory === 'All' ? 'All Healthcare Services' : selectedCategory}
                </Text>
                <Text style={styles.listCount}>
                  {serviceItems.length} {serviceItems.length === 1 ? 'service' : 'services'}
                </Text>
              </View>
            </View>
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.gridContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          columnWrapperStyle={[styles.gridRow, { marginBottom: columnGap }]}
          refreshControl={
            <RefreshControl
              refreshing={catalogLoading}
              onRefresh={refreshServicesCatalog}
              colors={[BRAND_DARK_GREEN]}
              tintColor={BRAND_DARK_GREEN}
            />
          }
          renderItem={({ item }) => (
            <View style={{ width: cardWidth }}>
              <ServiceCard
                service={item.service}
                isGridMode
                cardWidth={cardWidth}
                onPress={() => navigateToService(navigation, item.service)}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 6,
  },
  headerTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 25,
    color: BRAND_DARK_GREEN,
    letterSpacing: -0.5,
  },
  bellWrap: {
    padding: 5,
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    right: 3,
    top: 2,
    backgroundColor: AppColors.error,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: '#FFFFFF',
  },
  searchWrap: {
    paddingTop: 2,
    paddingBottom: 6,
  },
  searchBox: {
    height: 46,
    backgroundColor: '#F8FAFC',
    borderRadius: 23,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 6,
  },
  searchBoxFocused: {
    borderColor: BRAND_PRIMARY_GREEN,
    backgroundColor: '#FFFFFF',
  },
  searchBoxListening: {
    borderColor: BRAND_DARK_GREEN,
    backgroundColor: '#F4FBF7',
  },
  searchIconLeft: {
    marginLeft: 14,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: BRAND_TEXT,
  },
  clearBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  searchDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E2E8F0',
    marginRight: 6,
  },
  micBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BRAND_LIGHT_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: BRAND_DARK_GREEN,
  },
  voiceStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: BRAND_LIGHT_GREEN,
    borderWidth: 1,
    borderColor: '#BCE6CD',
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
    backgroundColor: BRAND_PRIMARY_GREEN,
    marginRight: 8,
  },
  voiceStatusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: BRAND_DARK_GREEN,
  },
  voiceStopText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: BRAND_DARK_GREEN,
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
  categoriesSection: {
    paddingTop: 2,
    paddingBottom: 8,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipsScroll: {
    paddingVertical: 2,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5.5,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipCompact: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  chipScrollItem: {
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: BRAND_DARK_GREEN,
    borderColor: BRAND_DARK_GREEN,
  },
  chipInactive: {
    backgroundColor: BRAND_LIGHT_GREEN,
    borderColor: '#98D8B3',
  },
  chipIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  chipTextCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
  chipTextActive: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
  },
  chipTextInactive: {
    fontFamily: FontFamily.semiBold,
    color: BRAND_DARK_GREEN,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    marginTop: 10,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: BRAND_SECONDARY_TEXT,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: BRAND_LIGHT_GREEN,
    borderWidth: 1,
    borderColor: BRAND_PRIMARY_GREEN,
  },
  resetBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12.5,
    color: BRAND_DARK_GREEN,
  },
  gridContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 12,
  },
  listHeading: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: BRAND_TEXT,
  },
  listCount: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: BRAND_SECONDARY_TEXT,
  },
  gridRow: {
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },
});
