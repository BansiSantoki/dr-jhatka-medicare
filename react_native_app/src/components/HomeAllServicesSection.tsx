import React, { useMemo } from 'react';
import {
  Image,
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

const BRAND_PRIMARY_GREEN = '#00843D';
const BRAND_LIGHT_GREEN = '#E9F7EF';
const BRAND_TEXT = '#17212B';
const BRAND_SECONDARY_TEXT = '#64748B';

const HOME_SERVICE_MATCHERS: ((s: ServiceModel) => boolean)[] = [
  (s) => s.id === 'doc_visit_1' || s.name.toLowerCase().includes('doctor visit'),
  (s) => s.id === 'physio_1' || s.name.toLowerCase().includes('physiotherapy'),
  (s) => s.id === 'icu_home_1' || s.name.toLowerCase().includes('icu at home'),
  (s) => s.id === 'amb_normal' || s.name.toLowerCase() === 'ambulance service',
  (s) => s.id === 'amb_oxygen' || s.name.toLowerCase().includes('oxygen ambulance'),
  (s) => s.id === 'nursing_1' || s.name.toLowerCase().includes('nursing'),
  (s) => s.id === 'health_card_1' || s.name.toLowerCase().includes('health card'),
  (s) =>
    s.id === 'lab_1' ||
    s.name.toLowerCase().includes('diagnostic') ||
    s.name.toLowerCase().includes('lab'),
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
  const imageHeight = Math.round(cardWidth * 0.58);

  return (
    <View style={styles.section}>
      {/* Section Heading */}
      <View style={[styles.headerRow, { paddingHorizontal: horizontalPadding }]}>
        <View style={styles.headerTextCol}>
          <View style={styles.titleRow}>
            <MaterialIcons name="medical-services" size={20} color={BRAND_PRIMARY_GREEN} />
            <Text style={styles.sectionTitle} numberOfLines={1}>
              All Services
            </Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Complete healthcare services at your doorstep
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

      {/* 2-Column Service Cards Grid */}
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
                accessibilityLabel={`${service.name}. ${service.shortDescription}`}
                style={[styles.card, { width: cardWidth }]}
              >
                <View style={[styles.imageWrap, { height: imageHeight }]}>
                  <Image
                    source={service.image}
                    style={styles.cardImage}
                    resizeMode="cover"
                  />
                </View>

                <View style={[styles.cardBody, isNarrowScreen && styles.cardBodyCompact]}>
                  <View>
                    <View style={styles.cardTitleRow}>
                      <View style={[styles.iconBadge, isNarrowScreen && styles.iconBadgeCompact]}>
                        <AppIcon
                          name={service.iconName}
                          size={isNarrowScreen ? 13 : 14}
                          color={BRAND_PRIMARY_GREEN}
                        />
                      </View>
                      <Text
                        style={[styles.cardTitle, isNarrowScreen && styles.cardTitleCompact]}
                        textBreakStrategy="simple"
                        lineBreakStrategyIOS="none"
                      >
                        {service.name}
                      </Text>
                    </View>

                    <Text
                      style={[styles.cardDesc, isNarrowScreen && styles.cardDescCompact]}
                      numberOfLines={2}
                    >
                      {service.shortDescription}
                    </Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.viewDetailsText}>View Details</Text>
                    <View style={styles.arrowCircle}>
                      <MaterialIcons name="arrow-forward" size={13} color="#FFFFFF" />
                    </View>
                  </View>
                </View>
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingBottom: 10,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: BRAND_TEXT,
    marginLeft: 6,
  },
  sectionSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: BRAND_SECONDARY_TEXT,
    marginTop: 2,
    lineHeight: 16,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 2,
  },
  viewAllText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: BRAND_PRIMARY_GREEN,
    marginRight: 2,
  },
  gridWrap: {
    paddingTop: 2,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    overflow: 'hidden',
    ...createShadow('#0F172A', 0.06, 8, 3, 2),
  },
  imageWrap: {
    width: '100%',
    backgroundColor: BRAND_LIGHT_GREEN,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  cardBodyCompact: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 9,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: BRAND_LIGHT_GREEN,
    borderWidth: 1,
    borderColor: '#C5E8D5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
    marginTop: 1,
  },
  iconBadgeCompact: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 6,
  },
  cardTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    lineHeight: 17,
    color: BRAND_TEXT,
  },
  cardTitleCompact: {
    fontSize: 11.5,
    lineHeight: 15.5,
  },
  cardDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 15,
    color: BRAND_SECONDARY_TEXT,
    marginTop: 6,
  },
  cardDescCompact: {
    fontSize: 10.5,
    lineHeight: 14.5,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  viewDetailsText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: BRAND_PRIMARY_GREEN,
  },
  arrowCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: BRAND_PRIMARY_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
