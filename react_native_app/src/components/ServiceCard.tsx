import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { ServiceModel } from '../types/models';
import { AppIcon } from './AppIcon';

interface ServiceCardProps {
  service: ServiceModel;
  onPress: () => void;
  isGridMode?: boolean;
  cardWidth?: number;
}

function getDuration(service: ServiceModel): string {
  if (service.duration && service.duration.trim().length > 0) return service.duration;
  const name = service.name.toLowerCase();
  const cat = service.category.toLowerCase();
  if (name.includes('ambulance') || cat.includes('ambulance')) return '24x7';
  if (name.includes('physio') || cat.includes('physio')) return '60 mins';
  if (name.includes('doctor') || cat.includes('doctor')) return '60 mins';
  if (name.includes('icu') || cat.includes('icu')) return '60 mins';
  if (name.includes('card') || cat.includes('health card')) return 'Instant';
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
  const duration = getDuration(service);
  const iconKey = getIconKey(service);

  if (isGridMode) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[styles.gridCard, cardWidth ? { width: cardWidth } : null]}
      >
        <View style={styles.gridImageWrap}>
          <Image source={service.image} style={styles.gridImage} resizeMode="cover" />
        </View>
        <View style={styles.gridBottom}>
          <View style={styles.gridCircleIcon}>
            <AppIcon name={iconKey} size={18} color="#FFFFFF" />
          </View>
          <View style={styles.gridTextCol}>
            <Text style={styles.gridTitle} numberOfLines={2}>
              {service.name}
            </Text>
            <View style={styles.durationRow}>
              <MaterialIcons name="bolt" size={13} color="#F59E0B" />
              <Text style={styles.durationText} numberOfLines={1}>
                {duration}
              </Text>
            </View>
          </View>
          <View style={styles.gridArrowBtn}>
            <MaterialIcons name="arrow-forward" size={15} color="#FFFFFF" />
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
        <View style={styles.gridTextCol}>
          <Text style={styles.horizTitle} numberOfLines={1}>
            {service.name}
          </Text>
          <View style={styles.durationRow}>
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
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    ...createShadow('#000000', 0.05, 10, 4, 3),
  },
  gridImageWrap: {
    flex: 1,
    width: '100%',
    backgroundColor: AppColors.mintBackground,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  gridCircleIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: AppColors.primaryEmerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridTextCol: {
    flex: 1,
    marginLeft: 6,
    marginRight: 4,
  },
  gridTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.textDark,
    lineHeight: 14.5,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  durationText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: AppColors.textSlate,
    marginLeft: 2,
    flexShrink: 1,
  },
  gridArrowBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: AppColors.primaryEmerald,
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
  horizTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  horizDuration: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: AppColors.textMedium,
    marginLeft: 2,
  },
});
