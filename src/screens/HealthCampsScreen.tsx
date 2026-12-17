import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CampRegistrationModal } from '../components/CampRegistrationModal';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { LocalStorageRepository } from '../repositories/localStorage';
import {
  BackendCampItem,
  CampRegistrationResponse,
  contentApi,
  isActiveOrUpcomingCamp,
  sortCampsForDisplay,
} from '../services/contentApi';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthCamps'>;

type CampFilterTab = 'active' | 'registered' | 'all';

const DEMO_PATIENT_ID = 'DJM-PT-000001';

export const HealthCampsScreen: React.FC<Props> = ({ navigation }) => {
  const { user, healthCard, showToast } = useApp();

  const realPatientId =
    user.patientId && user.patientId !== DEMO_PATIENT_ID
      ? user.patientId
      : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
        ? healthCard.patientId
        : undefined;

  const [camps, setCamps] = useState<BackendCampItem[]>([]);
  const [registeredCampIds, setRegisteredCampIds] = useState<string[]>([]);
  const [selectedCamp, setSelectedCamp] = useState<BackendCampItem | null>(null);
  const [filterTab, setFilterTab] = useState<CampFilterTab>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCamps = useCallback(
    async (isPullRefresh = false) => {
      if (isPullRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const [{ camps: remoteCamps, registeredCampIds: serverIds }, localIds] = await Promise.all([
          contentApi.getCamps(realPatientId, { status: 'All' }),
          LocalStorageRepository.getRegisteredCampIds(),
        ]);
        setCamps(sortCampsForDisplay(remoteCamps));
        setRegisteredCampIds(Array.from(new Set([...serverIds, ...localIds])));
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to load health camps.', {
          backgroundColor: AppColors.error,
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [realPatientId, showToast]
  );

  useFocusEffect(
    useCallback(() => {
      void loadCamps(false);
    }, [loadCamps])
  );

  const handleCampRegistered = useCallback(
    (campId: string, response: CampRegistrationResponse) => {
      setRegisteredCampIds((prev) => (prev.includes(campId) ? prev : [...prev, campId]));
      void LocalStorageRepository.addRegisteredCampId(campId);
      if (!response.alreadyRegistered) {
        setCamps((prev) =>
          prev.map((camp) =>
            camp.campId === campId
              ? { ...camp, totalRegistered: (camp.totalRegistered ?? 0) + 1 }
              : camp
          )
        );
        setSelectedCamp((prev) =>
          prev && prev.campId === campId
            ? { ...prev, totalRegistered: (prev.totalRegistered ?? 0) + 1 }
            : prev
        );
      }
    },
    []
  );

  const filteredCamps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return camps.filter((camp) => {
      if (filterTab === 'active' && !isActiveOrUpcomingCamp(camp)) return false;
      if (filterTab === 'registered' && !registeredCampIds.includes(camp.campId)) return false;
      if (!q) return true;
      return (
        camp.name.toLowerCase().includes(q) ||
        camp.location.toLowerCase().includes(q) ||
        (camp.city || '').toLowerCase().includes(q) ||
        (camp.campType || '').toLowerCase().includes(q) ||
        (camp.description || '').toLowerCase().includes(q)
      );
    });
  }, [camps, filterTab, registeredCampIds, searchQuery]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Free Health Camps</Text>
        <TouchableOpacity
          onPress={() => void loadCamps(true)}
          style={styles.refreshBtn}
          accessibilityRole="button"
          accessibilityLabel="Refresh health camps"
        >
          <MaterialIcons name="refresh" size={22} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={AppColors.primaryEmerald} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search camps by name or location..."
            placeholderTextColor={AppColors.textLight}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="clear" size={18} color={AppColors.textSlate} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.tabsRow}>
        {(
          [
            { id: 'active', label: 'Active & Upcoming' },
            { id: 'registered', label: `Registered (${registeredCampIds.length})` },
            { id: 'all', label: 'All Camps' },
          ] as { id: CampFilterTab; label: string }[]
        ).map((tab) => {
          const active = filterTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.85}
              onPress={() => setFilterTab(tab.id)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading && camps.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={AppColors.primaryEmerald} />
          <Text style={styles.centerText}>Loading health camps...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredCamps}
          keyExtractor={(item) => item.campId}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadCamps(true)}
              colors={[AppColors.primaryEmerald]}
              tintColor={AppColors.primaryEmerald}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerState}>
              <MaterialIcons name="event-busy" size={48} color={AppColors.textLight} />
              <Text style={styles.emptyTitle}>
                {filterTab === 'registered'
                  ? 'No Camp Registrations Yet'
                  : 'No Matching Health Camps'}
              </Text>
              <Text style={styles.centerText}>
                {filterTab === 'registered'
                  ? 'Register for any active camp to view it here.'
                  : 'Pull down to refresh or switch filters to see all camps.'}
              </Text>
            </View>
          }
          renderItem={({ item: camp }) => {
            const isRegistered = registeredCampIds.includes(camp.campId);
            const statusLabel = camp.status || 'Active';
            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setSelectedCamp(camp)}
                style={styles.campCard}
              >
                {camp.imageUrl ? (
                  <Image source={{ uri: camp.imageUrl }} style={styles.campImage} resizeMode="cover" />
                ) : (
                  <View style={[styles.campImage, styles.campImagePlaceholder]}>
                    <MaterialIcons name="event-available" size={34} color={AppColors.primaryEmerald} />
                  </View>
                )}

                <View style={styles.cardBody}>
                  <View style={styles.badgeRow}>
                    <View style={styles.typePill}>
                      <Text style={styles.typePillText} numberOfLines={1}>
                        {camp.campType || 'Free Health Camp'}
                      </Text>
                    </View>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusPillText}>{statusLabel}</Text>
                    </View>
                  </View>

                  <Text style={styles.campName}>{camp.name}</Text>

                  <View style={styles.metaRow}>
                    <MaterialIcons name="calendar-today" size={14} color={AppColors.primaryEmerald} />
                    <Text style={styles.metaText}>
                      {camp.date}
                      {camp.time ? ` · ${camp.time}` : ''}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <MaterialIcons name="location-on" size={15} color={AppColors.primaryEmerald} />
                    <Text style={styles.metaText}>
                      {camp.address || camp.location}
                      {camp.city ? `, ${camp.city}` : ''}
                    </Text>
                  </View>

                  {!!camp.description && (
                    <Text style={styles.campDesc} numberOfLines={2}>
                      {camp.description}
                    </Text>
                  )}

                  <View style={styles.footerRow}>
                    <Text style={styles.countText}>
                      {(camp.totalRegistered ?? 0) > 0
                        ? `${camp.totalRegistered} registered`
                        : 'Free Health Check-up'}
                    </Text>
                    <View style={[styles.ctaPill, isRegistered && styles.ctaPillRegistered]}>
                      <MaterialIcons
                        name={isRegistered ? 'check-circle' : 'how-to-reg'}
                        size={14}
                        color={isRegistered ? AppColors.primaryDark : '#FFFFFF'}
                      />
                      <Text style={[styles.ctaText, isRegistered && styles.ctaTextRegistered]}>
                        {isRegistered ? 'Registered' : 'Register Free'}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      <CampRegistrationModal
        camp={selectedCamp}
        visible={selectedCamp !== null}
        isRegistered={selectedCamp ? registeredCampIds.includes(selectedCamp.campId) : false}
        onClose={() => setSelectedCamp(null)}
        onRegistered={handleCampRegistered}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
  },
  appBarTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  refreshBtn: {
    padding: 6,
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.searchBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    color: AppColors.textDark,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: AppColors.searchBg,
  },
  filterChipActive: {
    backgroundColor: AppColors.primaryEmerald,
  },
  filterChipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  campCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    overflow: 'hidden',
    marginBottom: 14,
    ...createShadow('#000000', 0.05, 8, 3, 2),
  },
  campImage: {
    width: '100%',
    height: 135,
    backgroundColor: AppColors.mintBackground,
  },
  campImagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  typePill: {
    flexShrink: 1,
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  typePillText: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: AppColors.primaryDark,
  },
  statusPill: {
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: AppColors.primaryEmerald,
  },
  campName: {
    fontFamily: FontFamily.extraBold,
    fontSize: 15.5,
    color: AppColors.textDark,
    lineHeight: 21,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
    marginLeft: 6,
  },
  campDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textSlate,
    lineHeight: 17,
    marginTop: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  countText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  ctaPillRegistered: {
    backgroundColor: AppColors.mintIconBg,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
  },
  ctaText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 5,
  },
  ctaTextRegistered: {
    color: AppColors.primaryDark,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginTop: 12,
    marginBottom: 4,
  },
  centerText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textSlate,
    textAlign: 'center',
    marginTop: 6,
  },
});
