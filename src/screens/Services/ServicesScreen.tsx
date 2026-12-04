import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppColors } from '../../constants/colors';
import { servicesData } from '../../services/healthcareData';
import { ServiceModel } from '../../types/models';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

const categories = [
  'All',
  'Ambulance',
  'ICU at Home',
  'Health Card',
  'Doctor Visit',
  'Physiotherapy',
  'Nursing',
  'Diagnostics',
  'Home Care',
];

export const ServicesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredServices = servicesData.filter(service => {
    const matchesCategory =
      selectedCategory === 'All' ||
      service.category.toLowerCase().includes(selectedCategory.toLowerCase());
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenService = (service: ServiceModel) => {
    const cat = service.category.toLowerCase();
    const name = service.name.toLowerCase();

    if (service.id === 'health_card_1' || cat.includes('health card') || name.includes('health card')) {
      navigation.navigate('HealthCard');
    } else if (service.id === 'icu_home_1' || cat.includes('icu') || name.includes('icu')) {
      navigation.navigate('IcuAtHome');
    } else if (cat.includes('ambulance') || service.id.startsWith('amb_') || name.includes('ambulance')) {
      const initialCat = name.includes('oxygen') ? 'Oxygen Ambulance' : 'Normal Ambulance';
      navigation.navigate('AmbulanceService', { initialCategory: initialCat });
    } else if (service.id === 'doc_visit_1' || cat.includes('doctor') || name.includes('doctor')) {
      navigation.navigate('DoctorVisitService');
    } else if (service.id === 'physio_1' || cat.includes('physio') || name.includes('physio')) {
      navigation.navigate('PhysiotherapyService');
    } else {
      navigation.navigate('ServiceDetails', { service });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services</Text>
        <TouchableOpacity style={styles.notifBtn}>
          <Ionicons name="notifications-outline" size={24} color={AppColors.textDark} />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>2</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={AppColors.textLight} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search services..."
          placeholderTextColor={AppColors.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Categories Filter Horizontal Chips */}
      <View style={styles.chipsContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={item => item}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item;
            return (
              <TouchableOpacity
                style={[styles.chip, isSelected && styles.activeChip]}
                onPress={() => setSelectedCategory(item)}
              >
                <Text style={[styles.chipText, isSelected && styles.activeChipText]}>{item}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* 2-Column Services Grid */}
      <FlatList
        data={filteredServices}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.rowWrapper}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleOpenService(item)}
            activeOpacity={0.85}
          >
            <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
            <View style={styles.cardBody}>
              <View style={styles.cardHeader}>
                <View style={styles.iconCircle}>
                  <Ionicons name="medkit" size={16} color={AppColors.primary} />
                </View>
                <TouchableOpacity style={styles.arrowCircle}>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.name}
              </Text>
              <View style={styles.cardDurationRow}>
                <Text style={styles.lightning}>⚡</Text>
                <Text style={styles.cardDuration}>{item.duration || '60 mins'}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  notifBtn: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#EF4444',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: AppColors.textDark,
  },
  chipsContainer: {
    marginVertical: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeChip: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 8,
  },
  rowWrapper: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: 125,
  },
  cardBody: {
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
    minHeight: 38,
    marginBottom: 4,
  },
  cardDurationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lightning: {
    fontSize: 11,
    color: '#F59E0B',
  },
  cardDuration: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
});
