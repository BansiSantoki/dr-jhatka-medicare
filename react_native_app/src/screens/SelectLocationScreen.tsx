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
        <Text style={styles.headerTitle}>Select City</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={22} color={AppColors.textLight} style={{ marginRight: 10 }} />
          <TextInput
            value={citySearchQuery}
            onChangeText={setCitySearchQuery}
            placeholder="Search city..."
            placeholderTextColor={AppColors.textLight}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* City List */}
      {filteredCities.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No service cities found</Text>
        </View>
      ) : (
        <FlatList
          data={filteredCities}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
          renderItem={({ item }) => {
            const isSelected = item.name.toLowerCase() === selectedCity.toLowerCase();
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onCitySelected(item.name)}
                style={styles.cityRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cityName, isSelected && styles.cityNameSelected]}>
                    {item.name}
                  </Text>
                  <Text style={styles.cityState}>{item.state}</Text>
                </View>
                {isSelected ? (
                  <View style={styles.checkBadge}>
                    <MaterialIcons name="check" size={16} color="#FFFFFF" />
                  </View>
                ) : (
                  <MaterialIcons name="chevron-right" size={20} color={AppColors.textLight} />
                )}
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
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
  },
  closeBtn: {
    marginRight: 14,
    padding: 4,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textDark,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 14,
  },
  cityName: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    color: AppColors.textDark,
  },
  cityNameSelected: {
    fontFamily: FontFamily.bold,
    color: AppColors.primaryDark,
  },
  cityState: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.divider,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textLight,
  },
});
