import React from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SelectLocation'>;

export const SelectLocationScreen: React.FC<Props> = ({ navigation, route }) => {
  const isChangingLocation = route.params?.isChangingLocation ?? false;
  const { citySearchQuery, setCitySearchQuery, filteredCities, selectedCity, selectCity } = useApp();
  const availableCities = filteredCities.filter((city) => city.isAvailable !== false);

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
          <Text style={styles.introSubtitle}>Select a city to continue</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Available cities</Text>
        <Text style={styles.cityCount}>
          {availableCities.length} {availableCities.length === 1 ? 'city' : 'cities'}
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={21} color={AppColors.textLight} style={styles.searchIcon} />
          <TextInput
            value={citySearchQuery}
            onChangeText={setCitySearchQuery}
            placeholder="Search by city or state"
            placeholderTextColor={AppColors.textLight}
            style={styles.searchInput}
            accessibilityLabel="Search cities"
          />
        </View>
      </View>

      {availableCities.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <MaterialIcons name="location-city" size={27} color={AppColors.textLight} />
          </View>
          <Text style={styles.emptyTitle}>
            {citySearchQuery.trim() ? 'No matching cities' : 'No active cities yet'}
          </Text>
          <Text style={styles.emptyText}>
            {citySearchQuery.trim()
              ? 'Try another city or state name.'
              : 'Please check back soon for available locations.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={availableCities}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isSelected = item.name.toLowerCase() === selectedCity.toLowerCase();
            return (
              <TouchableOpacity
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
                  <Text style={[styles.cityName, isSelected && styles.cityNameSelected]}>{item.name}</Text>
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
          }}
        />
      )}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 26,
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
    paddingTop: 2,
    paddingBottom: 24,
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
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 48,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: AppColors.textDark,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 6,
  },
});
