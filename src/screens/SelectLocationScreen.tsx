import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CenterDetailModal } from '../components/CenterDetailModal';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import {
  BackendCenterItem,
  catalogApi,
  getCenterImageSource,
} from '../services/catalogApi';

type Props = NativeStackScreenProps<RootStackParamList, 'SelectLocation'>;

export const SelectLocationScreen: React.FC<Props> = ({ navigation, route }) => {
  const isChangingLocation = route.params?.isChangingLocation ?? false;
  const { citySearchQuery, setCitySearchQuery, filteredCities, selectedCity, selectCity, showToast } =
    useApp();
  const availableCities = filteredCities.filter((city) => city.isAvailable !== false);

  const [centers, setCenters] = useState<BackendCenterItem[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState<BackendCenterItem | null>(null);

  const loadCenters = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const list = await catalogApi.getCenters();
      setCenters(list);
    } catch {
      // keep previous centers if offline
    } finally {
      setLoadingCenters(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    catalogApi
      .getCenters()
      .then((list) => {
        if (!active) return;
        setCenters(list);
        setLoadingCenters(false);
      })
      .catch(() => {
        if (active) setLoadingCenters(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCenters = useMemo(() => {
    const q = citySearchQuery.trim().toLowerCase();
    if (!q) return centers;
    return centers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        (c.subtitle || '').toLowerCase().includes(q) ||
        (c.treatments || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [centers, citySearchQuery]);

  const onCitySelected = async (cityName: string) => {
    await selectCity(cityName);
    if (isChangingLocation) {
      navigation.goBack();
    } else {
      navigation.replace('MainTabs');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* AppBar */}
      <View style={styles.header}>
        {isChangingLocation && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <MaterialIcons name="close" size={24} color={AppColors.textDark} />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>Choose your location</Text>
      </View>

      <View style={styles.introCard}>
        <View style={styles.introIcon}>
          <MaterialIcons name="location-on" size={24} color={AppColors.primaryDark} />
        </View>
        <View style={styles.introCopy}>
          <Text style={styles.introTitle}>Where do you need care?</Text>
          <Text style={styles.introSubtitle}>
            Select your city or inspect our live service centers
          </Text>
        </View>
      </View>

      <View style={[styles.searchWrap, { marginTop: 14 }]}>
        <View style={styles.searchBox}>
          <MaterialIcons
            name="search"
            size={21}
            color={AppColors.textLight}
            style={styles.searchIcon}
          />
          <TextInput
            value={citySearchQuery}
            onChangeText={setCitySearchQuery}
            placeholder="Search city, area, or center name"
            placeholderTextColor={AppColors.textLight}
            style={styles.searchInput}
            accessibilityLabel="Search cities and centers"
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadCenters(true)}
            colors={[AppColors.primaryDark]}
            tintColor={AppColors.primaryDark}
          />
        }
      >
        <View style={styles.sectionHeaderInline}>
          <Text style={styles.sectionTitle}>Available cities</Text>
          <Text style={styles.cityCount}>
            {availableCities.length} {availableCities.length === 1 ? 'city' : 'cities'}
          </Text>
        </View>

        {availableCities.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialIcons name="location-city" size={26} color={AppColors.textLight} />
            <Text style={styles.emptyTitle}>
              {citySearchQuery.trim() ? 'No matching cities' : 'No active cities yet'}
            </Text>
          </View>
        ) : (
          availableCities.map((item) => {
            const isSelected = item.name.toLowerCase() === selectedCity.toLowerCase();
            return (
              <TouchableOpacity
                key={item.name}
                activeOpacity={0.7}
                onPress={() => onCitySelected(item.name)}
                style={[styles.cityCard, isSelected && styles.cityCardSelected]}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.state}${isSelected ? ', selected' : ''}`}
              >
                <View style={styles.cityIcon}>
                  <MaterialIcons name="location-city" size={21} color={AppColors.primaryDark} />
                </View>
                <View style={styles.cityDetails}>
                  <Text style={[styles.cityName, isSelected && styles.cityNameSelected]}>
                    {item.name}
                  </Text>
                  <Text style={styles.cityState}>{item.state}</Text>
                </View>
                <View style={[styles.statusBadge, isSelected && styles.statusBadgeSelected]}>
                  <Text style={[styles.statusText, isSelected && styles.statusTextSelected]}>
                    {isSelected ? 'Selected' : 'Active'}
                  </Text>
                </View>
                <MaterialIcons
                  name={isSelected ? 'check-circle' : 'chevron-right'}
                  size={isSelected ? 22 : 23}
                  color={isSelected ? AppColors.primaryDark : AppColors.textLight}
                />
              </TouchableOpacity>
            );
          })
        )}

        <View style={[styles.sectionHeaderInline, { marginTop: 18 }]}>
          <Text style={styles.sectionTitle}>Live Service Centers</Text>
          {loadingCenters ? (
            <ActivityIndicator size="small" color={AppColors.primaryDark} />
          ) : (
            <Text style={styles.cityCount}>
              {filteredCenters.length} {filteredCenters.length === 1 ? 'center' : 'centers'}
            </Text>
          )}
        </View>

        {!loadingCenters && filteredCenters.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialIcons name="local-hospital" size={26} color={AppColors.textLight} />
            <Text style={styles.emptyTitle}>
              {citySearchQuery.trim()
                ? 'No service centers match your search'
                : 'No live service centers published yet'}
            </Text>
          </View>
        ) : (
          filteredCenters.map((center) => (
            <TouchableOpacity
              key={center._id}
              activeOpacity={0.78}
              onPress={() => setSelectedCenter(center)}
              style={styles.centerRowCard}
            >
              <Image
                source={getCenterImageSource(center)}
                style={styles.centerThumb}
                resizeMode="cover"
              />
              <View style={styles.cityDetails}>
                <View style={styles.centerTitleRow}>
                  <Text style={styles.centerNameText} numberOfLines={1}>
                    {center.name}
                  </Text>
                  {typeof center.rating === 'number' && center.rating > 0 && (
                    <View style={styles.ratingPill}>
                      <MaterialIcons name="star" size={11} color="#F59E0B" />
                      <Text style={styles.ratingText}>{center.rating.toFixed(1)}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.cityState} numberOfLines={1}>
                  {center.location}
                </Text>
                <Text style={styles.centerHint}>
                  {center.openTime && center.closeTime
                    ? `${center.openTime} - ${center.closeTime} · `
                    : ''}
                  Tap for treatments & contact
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={AppColors.primaryDark} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <CenterDetailModal
        center={selectedCenter}
        visible={selectedCenter !== null}
        onClose={() => setSelectedCenter(null)}
        onSelectLocation={(locName) => {
          showToast(`Selected area: ${locName}`, { backgroundColor: AppColors.primaryDark });
          void onCitySelected(locName);
        }}
        onBookPhysio={() => navigation.navigate('PhysiotherapyService')}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 62,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surface,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: AppColors.textDark,
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 18,
    borderRadius: 20,
    backgroundColor: AppColors.mintSurface,
  },
  introIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introCopy: {
    flex: 1,
    marginLeft: 14,
  },
  introTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  introSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    marginTop: 4,
  },
  sectionHeaderInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: AppColors.textDark,
  },
  cityCount: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 13,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textDark,
    paddingVertical: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
  },
  cityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 76,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  cityCardSelected: {
    borderColor: AppColors.mintBorder,
    backgroundColor: AppColors.mintSoft,
  },
  cityIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: AppColors.mintSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cityDetails: {
    flex: 1,
  },
  cityName: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: AppColors.textDark,
  },
  cityNameSelected: {
    fontFamily: FontFamily.bold,
    color: AppColors.primaryDark,
  },
  cityState: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 3,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: AppColors.mintSoft,
    marginRight: 8,
  },
  statusBadgeSelected: {
    backgroundColor: AppColors.primaryDark,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: AppColors.primaryDark,
  },
  statusTextSelected: {
    color: AppColors.surface,
  },
  centerRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: AppColors.surface,
    gap: 12,
  },
  centerThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
  },
  centerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  centerNameText: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ratingText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#92400E' },
  centerHint: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: AppColors.primaryDark,
    marginTop: 4,
  },
  emptyCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  emptyTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    color: AppColors.textMedium,
    textAlign: 'center',
  },
});
