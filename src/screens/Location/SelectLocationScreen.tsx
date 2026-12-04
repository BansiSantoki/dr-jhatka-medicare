import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../types/navigation';
import { AppColors } from '../../constants/colors';
import { useLocation } from '../../context/LocationContext';

type SelectLocationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'SelectLocation'>;

interface Props {
  navigation: SelectLocationNavigationProp;
}

export const SelectLocationScreen: React.FC<Props> = ({ navigation }) => {
  const { selectedCity, availableCities, setCity } = useLocation();
  const [query, setQuery] = useState<string>('');

  const filteredCities = availableCities.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelectCity = async (cityName: string) => {
    await setCity(cityName);
    navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select City</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={AppColors.textLight} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search city..."
          placeholderTextColor={AppColors.textLight}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* Current Location Quick Option */}
      <TouchableOpacity
        style={styles.currentLocBtn}
        onPress={() => handleSelectCity('Lucknow')}
        activeOpacity={0.8}
      >
        <View style={styles.locIconWrap}>
          <Ionicons name="locate" size={22} color={AppColors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.currentLocTitle}>Use Current Location</Text>
          <Text style={styles.currentLocSubtitle}>Lucknow, Uttar Pradesh (Detected)</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Available Cities</Text>
      </View>

      {/* Cities List */}
      <FlatList
        data={filteredCities}
        keyExtractor={item => item.name}
        renderItem={({ item }) => {
          const isSelected = selectedCity === item.name;
          return (
            <TouchableOpacity
              style={[styles.cityCard, isSelected && styles.cityCardSelected]}
              onPress={() => handleSelectCity(item.name)}
              activeOpacity={0.85}
            >
              <View style={styles.cityInfo}>
                <View style={styles.cityNameRow}>
                  <Text style={styles.cityName}>{item.name}</Text>
                  <View style={styles.availableBadge}>
                    <Text style={styles.availableBadgeText}>{item.tag}</Text>
                  </View>
                </View>
                <Text style={styles.cityState}>{item.state}</Text>
              </View>
              {isSelected ? (
                <Ionicons name="checkmark-circle" size={24} color={AppColors.primary} />
              ) : (
                <Ionicons name="chevron-forward" size={20} color={AppColors.textLight} />
              )}
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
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
    height: 56,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: AppColors.textDark,
  },
  currentLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    backgroundColor: '#E8F7ED',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7EBD4',
  },
  locIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  currentLocTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.primaryDark,
    marginBottom: 2,
  },
  currentLocSubtitle: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  cityCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  cityInfo: {
    flex: 1,
  },
  cityNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textDark,
    marginRight: 8,
  },
  availableBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  availableBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: AppColors.primary,
  },
  cityState: {
    fontSize: 13,
    color: AppColors.textMedium,
  },
});
