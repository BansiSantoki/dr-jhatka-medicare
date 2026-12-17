import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { BackendSearchResult } from '../services/catalogApi';

interface SmartSearchResultsProps {
  results: BackendSearchResult[];
  loading: boolean;
  isFallback: boolean;
  onSelect: (item: BackendSearchResult) => void;
}

function getResultIcon(item: BackendSearchResult): React.ComponentProps<typeof MaterialIcons>['name'] {
  const url = (item.url || '').toLowerCase();
  if (url.includes('ambulance')) return 'airport-shuttle';
  if (url.includes('physio') || item.type === 'condition' || item.type === 'department') {
    return 'accessibility-new';
  }
  if (url.includes('doctor')) return 'medical-services';
  if (url.includes('icu')) return 'monitor-heart';
  if (url.includes('nursing') || url.includes('home-care')) return 'health-and-safety';
  if (url.includes('lab')) return 'science';
  if (url.includes('equipment')) return 'wheelchair-pickup';
  if (url.includes('health-card')) return 'badge';
  if (item.type === 'package') return 'inventory-2';
  if (item.type === 'category') return 'category';
  return 'local-hospital';
}

export const SmartSearchResults: React.FC<SmartSearchResultsProps> = ({
  results,
  loading,
  isFallback,
  onSelect,
}) => {
  if (!loading && results.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <MaterialIcons name="auto-awesome" size={16} color={AppColors.primaryEmerald} />
        <Text style={styles.heading}>
          {isFallback ? 'Related Care Recommendations' : 'Smart Care & Symptom Matches'}
        </Text>
        {loading && <ActivityIndicator size="small" color={AppColors.primaryEmerald} />}
      </View>

      {results.map((item) => (
        <TouchableOpacity
          key={`${item.type}_${item.id}`}
          activeOpacity={0.85}
          onPress={() => onSelect(item)}
          style={styles.card}
        >
          <View style={styles.iconBox}>
            <MaterialIcons name={getResultIcon(item)} size={22} color={AppColors.primaryEmerald} />
          </View>
          <View style={styles.textWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={[styles.badge, item.isRelated && styles.badgeRelated]}>
                <Text style={[styles.badgeText, item.isRelated && styles.badgeTextRelated]}>
                  {item.category}
                </Text>
              </View>
            </View>
            {Boolean(item.subtitle) && (
              <Text style={styles.subtitle} numberOfLines={2}>
                {item.subtitle}
              </Text>
            )}
          </View>
          <MaterialIcons name="arrow-forward" size={18} color={AppColors.primaryEmerald} />
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  heading: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: '#00582B',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintSoft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    padding: 11,
    marginBottom: 8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    marginHorizontal: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: AppColors.textDark,
    flexShrink: 1,
  },
  badge: {
    backgroundColor: '#E9F7EF',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeRelated: {
    backgroundColor: '#FEF3C7',
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: '#006B35',
  },
  badgeTextRelated: {
    color: '#92400E',
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: AppColors.textSlate,
    marginTop: 3,
  },
});
