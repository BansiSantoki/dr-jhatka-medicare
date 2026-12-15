import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { ServiceModel } from '../types/models';
import { getServiceDisplayName } from '../utils/serviceCategories';
import { AppIcon } from './AppIcon';

interface ServiceCardProps {
  service: ServiceModel;
  onPress: () => void;
  isGridMode?: boolean;
  cardWidth?: number;
}

const BRAND_GREEN = '#00843D';
const BRAND_LIGHT_GREEN = '#E9F7EF';
const BRAND_TEXT = '#17212B';
const BRAND_SECONDARY_TEXT = '#64748B';

export function getServiceDuration(service: ServiceModel): string {
  const name = service.name.toLowerCase();
  const cat = service.category.toLowerCase();
  if (name.includes('card') || cat.includes('health card')) return 'Available';
  if (service.duration && service.duration.trim().length > 0) {
    return service.duration.replace(/^24x7$/i, '24/7');
  }
  if (name.includes('ambulance') || cat.includes('ambulance')) return '24/7';
  if (name.includes('physio') || cat.includes('physio')) return '60 mins';
  if (name.includes('doctor') || cat.includes('doctor')) return '60 mins';
  if (name.includes('icu') || cat.includes('icu')) return '60 mins';
  if (name.includes('nursing') || cat.includes('nursing')) return '45 mins';
  if (name.includes('first aid')) return '30 mins';
  if (name.includes('diag') || name.includes('lab')) return '60 mins';
  if (name.includes('home care')) return '24x7 Care';
  return '45 mins';
}

function getIconKey(service: ServiceModel): string {
  const name = service.name.toLowerCase();
  const cat = service.category.toLowerCase();
  if (name.includes('doctor') || cat.includes('doctor')) return 'medical-services';
  if (name.includes('physio')) return 'accessibility-new';
  if (name.includes('icu')) return 'monitor-heart';
  if (name.includes('oxygen')) return 'emergency';
  if (name.includes('ambulance')) return 'airport-shuttle';
  if (name.includes('card')) return 'badge';
  if (name.includes('nurs')) return 'health-and-safety';
  if (name.includes('first aid') || name.includes('aid')) return 'healing';
  if (name.includes('diag') || name.includes('lab')) return 'biotech';
  if (name.includes('home care')) return 'elderly';
  return service.iconName;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onPress,
  isGridMode = false,
  cardWidth,
}) => {
  const duration = getServiceDuration(service);
  const iconKey = getIconKey(service);
  const resolvedWidth = cardWidth ?? 168;
  const isCompact = resolvedWidth < 156;
  const imageHeight = Math.round(resolvedWidth / 1.85);

  if (isGridMode) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${getServiceDisplayName(service)}, ${duration}`}
        style={[styles.gridCard, cardWidth ? { width: cardWidth } : null]}
      >
        <View style={[styles.gridImageWrap, { height: imageHeight }]}>
          <Image source={service.image} style={styles.gridImage} resizeMode="cover" />
        </View>

        <View style={[styles.gridBottom, isCompact && styles.gridBottomCompact]}>
          <View style={[styles.gridCircleIcon, isCompact && styles.gridCircleIconCompact]}>
            <AppIcon name={iconKey} size={isCompact ? 15 : 16} color="#FFFFFF" />
          </View>

          <View style={styles.gridContentCol}>
            <View style={[styles.gridTitleWrap, isCompact && styles.gridTitleWrapCompact]}>
              <Text
                style={[styles.gridTitle, isCompact && styles.gridTitleCompact]}
                textBreakStrategy="simple"
                lineBreakStrategyIOS="none"
              >
                {getServiceDisplayName(service)}
              </Text>
            </View>
            <Text
              style={[styles.gridDescription, isCompact && styles.gridDescriptionCompact]}
              numberOfLines={2}
            >
              {service.shortDescription}
            </Text>

            <View style={styles.gridFooterRow}>
              <View style={styles.durationRow}>
                <MaterialIcons name="bolt" size={13} color="#F59E0B" />
                <Text style={styles.durationText} numberOfLines={1}>
                  {duration}
                </Text>
              </View>

              <View style={styles.gridArrowBtn}>
                <MaterialIcons name="arrow-forward" size={14} color="#FFFFFF" />
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.horizCard}>
      <Image source={service.image} style={styles.horizImage} resizeMode="cover" />
      <View style={styles.horizBottom}>
        <View style={styles.horizCircleIcon}>
          <AppIcon name={iconKey} size={15} color="#FFFFFF" />
        </View>
        <View style={styles.horizTextCol}>
          <Text style={styles.horizTitle} numberOfLines={1}>
            {getServiceDisplayName(service)}
          </Text>
          <View style={styles.horizDurationRow}>
            <MaterialIcons name="bolt" size={12} color="#F59E0B" />
            <Text style={styles.horizDuration} numberOfLines={1}>
              {duration}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gridCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    overflow: 'hidden',
    ...createShadow('#0F172A', 0.06, 10, 4, 3),
  },
  gridImageWrap: {
    width: '100%',
    backgroundColor: BRAND_LIGHT_GREEN,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridBottom: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 10,
  },
  gridBottomCompact: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 9,
  },
  gridCircleIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: BRAND_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginTop: 1,
    marginRight: 8,
  },
  gridCircleIconCompact: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginRight: 6,
  },
  gridContentCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  gridTitleWrap: {
    minHeight: 34,
    justifyContent: 'flex-start',
  },
  gridTitleWrapCompact: {
    minHeight: 31,
  },
  gridTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    lineHeight: 17,
    color: BRAND_TEXT,
  },
  gridTitleCompact: {
    fontSize: 11.5,
    lineHeight: 15.5,
  },
  gridDescription: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    lineHeight: 13,
    color: BRAND_SECONDARY_TEXT,
    marginTop: 2,
  },
  gridDescriptionCompact: {
    fontSize: 9,
    lineHeight: 12,
  },
  gridFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 6,
  },
  durationText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: BRAND_SECONDARY_TEXT,
    marginLeft: 2,
    flexShrink: 1,
  },
  gridArrowBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: BRAND_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizCard: {
    width: 150,
    marginRight: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    ...createShadow('#000000', 0.04, 8, 3, 2),
  },
  horizImage: {
    width: '100%',
    height: 100,
    backgroundColor: AppColors.mintBackground,
  },
  horizBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  horizCircleIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppColors.primaryEmerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizTextCol: {
    flex: 1,
    marginLeft: 6,
    marginRight: 4,
  },
  horizTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  horizDurationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  horizDuration: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: AppColors.textMedium,
    marginLeft: 2,
  },
});
