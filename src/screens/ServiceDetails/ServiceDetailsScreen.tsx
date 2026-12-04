import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';
import { useCart } from '../../context/CartContext';
import { ServicePackage } from '../../types/models';

type ServiceDetailsRouteProp = RouteProp<RootStackParamList, 'ServiceDetails'>;

export const ServiceDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ServiceDetailsRouteProp>();
  const { service } = route.params;
  const { addItem } = useCart();

  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | undefined>(
    service.packages[0]
  );
  const [activeTab, setActiveTab] = useState<'overview' | 'packages' | 'benefits'>('overview');

  const handleAddToCart = () => {
    addItem(service, selectedPackage, 1);
    navigation.navigate('MainTabs', { screen: 'CartTab' } as any);
  };

  const handleBookNow = () => {
    addItem(service, selectedPackage, 1);
    navigation.navigate('Payment', {
      serviceName: service.name,
      totalAmount: selectedPackage ? selectedPackage.price : service.basePrice,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title={service.name} showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Large Service Photograph */}
        <Image source={service.image} style={styles.serviceImage} resizeMode="cover" />

        {/* Basic Info */}
        <View style={styles.infoSection}>
          <View style={styles.ratingRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.ratingText}>{service.rating}</Text>
            </View>
            <Text style={styles.reviewCount}>({service.reviewCount.toLocaleString()} reviews)</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{service.category}</Text>
            </View>
          </View>

          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.shortDesc}>{service.shortDescription}</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {(['overview', 'packages', 'benefits'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Service Description</Text>
            <Text style={styles.bodyText}>{service.fullDescription}</Text>

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Suitable For</Text>
            <View style={styles.tagsContainer}>
              {service.diseaseTags.map((tag, i) => (
                <View key={i} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {activeTab === 'packages' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Available Packages</Text>
            {service.packages.map(pkg => {
              const isSelected = selectedPackage?.id === pkg.id;
              return (
                <TouchableOpacity
                  key={pkg.id}
                  style={[styles.packageCard, isSelected && styles.packageCardSelected]}
                  onPress={() => setSelectedPackage(pkg)}
                >
                  <View style={styles.pkgHeader}>
                    <Text style={styles.pkgTitle}>{pkg.title}</Text>
                    <Text style={styles.pkgPrice}>₹{pkg.price}</Text>
                  </View>
                  <Text style={styles.pkgDuration}>Duration: {pkg.duration}</Text>
                  {pkg.features.map((feat, fIdx) => (
                    <View key={fIdx} style={styles.featRow}>
                      <Ionicons name="checkmark-circle" size={13} color={AppColors.primary} />
                      <Text style={styles.featText}>{feat}</Text>
                    </View>
                  ))}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab === 'benefits' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Key Service Benefits</Text>
            {service.benefits.map((b, i) => (
              <View key={i} style={styles.benefitRow}>
                <Ionicons name="shield-checkmark" size={16} color={AppColors.primary} />
                <Text style={styles.benefitText}>{b}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.priceLabel}>Starting from</Text>
          <Text style={styles.priceValue}>
            ₹{selectedPackage ? selectedPackage.price : service.basePrice}
          </Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.cartBtn} onPress={handleAddToCart}>
            <Ionicons name="cart-outline" size={18} color={AppColors.primaryDark} />
            <Text style={styles.cartBtnText}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bookNowBtn} onPress={handleBookNow}>
            <Text style={styles.bookNowText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 90,
  },
  serviceImage: {
    width: '100%',
    height: 220,
  },
  infoSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  reviewCount: {
    fontSize: 12,
    color: AppColors.textLight,
  },
  categoryBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.primary,
  },
  serviceName: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 6,
  },
  shortDesc: {
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 18,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
    paddingHorizontal: 16,
  },
  tabBtn: {
    paddingVertical: 12,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: AppColors.primaryDark,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  tabTextActive: {
    color: AppColors.primaryDark,
    fontWeight: '700',
  },
  tabContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    color: AppColors.textDark,
    fontWeight: '500',
  },
  packageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  packageCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  pkgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pkgTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  pkgPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  pkgDuration: {
    fontSize: 12,
    color: AppColors.textLight,
    marginBottom: 6,
  },
  featRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  featText: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 13,
    color: AppColors.textDark,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  priceLabel: {
    fontSize: 10,
    color: AppColors.textLight,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: AppColors.primaryDark,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  cartBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  bookNowBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  bookNowText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
