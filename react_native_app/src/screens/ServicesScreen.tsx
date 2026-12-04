import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { navigateToService, RootStackParamList } from '../navigation/types';
import { NotificationsModal } from '../components/NotificationsModal';
import { ServiceCard } from '../components/ServiceCard';

const CATEGORIES = [
  'All',
  'Ambulance',
  'ICU at Home',
  'Health Card',
  'Doctor Visit',
  'Physiotherapy',
  'Nursing',
  'Diagnostics',
  'First Aid',
  'Home Care',
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ServicesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    servicesCatalog,
    catalogLoading,
    refreshServicesCatalog,
    unreadNotificationsCount,
    refreshNotifications,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const services = useMemo(() => {
    let list = servicesCatalog;
    if (selectedCategory !== 'All') {
      const filter = selectedCategory.toLowerCase();
      list = list.filter((s) => {
        const cat = s.category.toLowerCase();
        const name = s.name.toLowerCase();
        if (filter === 'ambulance') return cat.includes('ambulance') || name.includes('ambulance');
        if (filter === 'icu at home') return cat.includes('icu') || name.includes('icu');
        if (filter === 'health card') return cat.includes('health card') || name.includes('card');
        if (filter === 'doctor visit') return cat.includes('doctor') || name.includes('doctor');
        if (filter === 'physiotherapy') return cat.includes('physio') || name.includes('physio');
        if (filter === 'nursing') return cat.includes('nurs') || name.includes('nurs');
        if (filter === 'diagnostics') return cat.includes('diag') || cat.includes('lab') || name.includes('diag');
        if (filter === 'first aid') return cat.includes('first aid') || name.includes('first aid');
        if (filter === 'home care') return cat.includes('home care') || name.includes('home care');
        return cat === filter;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.diseaseTags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return list;
  }, [searchQuery, selectedCategory, servicesCatalog]);

  const cardWidth = (SCREEN_WIDTH - 32 - 14) / 2;
  const aspectRatio = SCREEN_WIDTH < 360 ? 0.78 : 0.82;
  const cardHeight = cardWidth / aspectRatio;

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services</Text>
        <TouchableOpacity
          onPress={() => {
            refreshNotifications();
            setNotifModalVisible(true);
          }}
          style={styles.bellWrap}
        >
          <MaterialIcons name="notifications" size={28} color={AppColors.primaryEmerald} />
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

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={22} color={AppColors.textSlate} style={{ marginLeft: 14 }} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search services..."
            placeholderTextColor={AppColors.textLight}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ paddingRight: 12 }}>
              <MaterialIcons name="clear" size={18} color={AppColors.textSlate} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter Chips */}
      <View style={styles.chipsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.8}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, isSelected ? styles.chipActive : styles.chipInactive]}
              >
                <Text style={[styles.chipText, isSelected ? styles.chipTextActive : styles.chipTextInactive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 2-Column Services Grid */}
      {services.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No services found matching your criteria</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          numColumns={2}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.gridRow}
          refreshControl={
            <RefreshControl
              refreshing={catalogLoading}
              onRefresh={refreshServicesCatalog}
              colors={[AppColors.primaryDark]}
              tintColor={AppColors.primaryDark}
            />
          }
          renderItem={({ item }) => (
            <View style={{ width: cardWidth, height: cardHeight }}>
              <ServiceCard
                service={item}
                isGridMode
                cardWidth={cardWidth}
                onPress={() => navigateToService(navigation, item)}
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  headerTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 26,
    color: '#00582B',
    letterSpacing: -0.5,
  },
  bellWrap: {
    padding: 6,
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    right: 4,
    top: 2,
    backgroundColor: AppColors.error,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: '#FFFFFF',
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  searchBox: {
    height: 48,
    backgroundColor: '#F1F5F9',
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textDark,
  },
  chipsWrap: {
    height: 46,
    marginBottom: 4,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.2,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#006837',
    borderColor: '#006837',
  },
  chipInactive: {
    backgroundColor: AppColors.mintSoft,
    borderColor: AppColors.mintStroke,
  },
  chipText: {
    fontSize: 12.5,
  },
  chipTextActive: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
  },
  chipTextInactive: {
    fontFamily: FontFamily.semiBold,
    color: '#006837',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textLight,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
});
