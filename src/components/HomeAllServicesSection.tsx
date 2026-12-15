import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { ServiceModel } from '../types/models';
import { AppIcon } from './AppIcon';
import { getServiceDuration } from './ServiceCard';

const BRAND_PRIMARY_GREEN = '#00843D';
const BRAND_LIGHT_GREEN = '#E9F7EF';
const BRAND_TEXT = '#17212B';
const BRAND_SECONDARY_TEXT = '#64748B';

const HOME_SERVICE_MATCHERS: ((s: ServiceModel) => boolean)[] = [
  (s) => s.id === 'physio_1' || s.name.toLowerCase().includes('physiotherapy'),
  (s) => s.id === 'icu_home_1' || s.name.toLowerCase().includes('icu at home'),
  (s) => s.id === 'amb_normal' || s.name.toLowerCase() === 'ambulance service',
  (s) => s.id === 'health_card_1' || s.name.toLowerCase().includes('health card'),
];

interface HomeAllServicesSectionProps {
  servicesCatalog: ServiceModel[];
  onSelectService: (service: ServiceModel) => void;
  onViewAll: () => void;
}

export const HomeAllServicesSection: React.FC<HomeAllServicesSectionProps> = ({
  servicesCatalog,
  onSelectService,
  onViewAll,
}) => {
  const { width: screenWidth } = useWindowDimensions();

  const featuredServices = useMemo(() => {
    const picked: ServiceModel[] = [];
    const usedIds = new Set<string>();

    for (const matches of HOME_SERVICE_MATCHERS) {
      const found = servicesCatalog.find((s) => !usedIds.has(s.id) && matches(s));
      if (found) {
        picked.push(found);
        usedIds.add(found.id);
      }
    }

    for (const service of servicesCatalog) {
      if (!usedIds.has(service.id)) {
        picked.push(service);
        usedIds.add(service.id);
      }
    }

    return picked;
  }, [servicesCatalog]);

  const rows = useMemo(() => {
    const pairs: ServiceModel[][] = [];
    for (let i = 0; i < featuredServices.length; i += 2) {
      pairs.push(featuredServices.slice(i, i + 2));
    }
    return pairs;
  }, [featuredServices]);

  if (featuredServices.length === 0) {
    return null;
  }

  const isNarrowScreen = screenWidth < 360;
  const horizontalPadding = isNarrowScreen ? 12 : 16;
  const columnGap = isNarrowScreen ? 10 : 12;
  const cardWidth = Math.floor((screenWidth - horizontalPadding * 2 - columnGap) / 2);
  return (
    <View style={styles.section}>
      <View style={[styles.headerRow, { paddingHorizontal: horizontalPadding }]}>
        <View style={styles.titleRow}>
          <MaterialIcons name="medical-services" size={19} color={BRAND_PRIMARY_GREEN} />
          <Text style={styles.sectionTitle} numberOfLines={1}>
            Quick Services
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onViewAll}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="View all services"
          style={styles.viewAllBtn}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <MaterialIcons name="arrow-forward" size={16} color={BRAND_PRIMARY_GREEN} />
        </TouchableOpacity>
      </View>

      <View style={[styles.gridWrap, { paddingHorizontal: horizontalPadding }]}>
        {rows.map((pair, rowIndex) => (
          <View
            key={pair.map((s) => s.id).join('_')}
            style={[
              styles.gridRow,
              rowIndex < rows.length - 1 && { marginBottom: columnGap },
            ]}
          >
            {pair.map((service) => (
              <TouchableOpacity
                key={service.id}
                activeOpacity={0.86}
                onPress={() => onSelectService(service)}
                accessibilityRole="button"
                accessibilityLabel={`${service.name}, ${getServiceDuration(service)}`}
                style={[styles.serviceCard, { width: cardWidth }]}
              >
                <View style={[styles.iconBadge, isNarrowScreen && styles.iconBadgeCompact]}>
                  <AppIcon
                    name={service.iconName}
                    size={isNarrowScreen ? 15 : 16}
                    color={BRAND_PRIMARY_GREEN}
                  />
                </View>
                <View style={styles.serviceText}>
                  <Text
                    style={[styles.cardTitle, isNarrowScreen && styles.cardTitleCompact]}
                    numberOfLines={2}
                  >
                    {service.name}
                  </Text>
                  <Text style={styles.durationText} numberOfLines={1}>
                    {getServiceDuration(service) === 'Available'
                      ? 'Available'
                      : `Est. ${getServiceDuration(service)}`}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={18} color={BRAND_PRIMARY_GREEN} />
              </TouchableOpacity>
            ))}

            {pair.length === 1 && <View style={{ width: cardWidth }} />}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: BRAND_TEXT,
    marginLeft: 6,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  viewAllText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: BRAND_PRIMARY_GREEN,
    marginRight: 2,
  },
  gridWrap: {
    paddingTop: 1,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceCard: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    paddingHorizontal: 8,
    paddingVertical: 8,
    ...createShadow('#0F172A', 0.04, 5, 2, 1),
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: BRAND_LIGHT_GREEN,
    borderWidth: 1,
    borderColor: '#C5E8D5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  iconBadgeCompact: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
  },
  serviceText: {
    flex: 1,
  },
  cardTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 12,
    lineHeight: 15,
    color: BRAND_TEXT,
  },
  cardTitleCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
  durationText: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: BRAND_SECONDARY_TEXT,
    marginTop: 2,
  },
});
