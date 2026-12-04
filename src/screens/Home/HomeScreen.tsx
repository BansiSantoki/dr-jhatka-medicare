import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useLocation } from '../../context/LocationContext';
import { HomeAutoBannerSlider } from '../../components/HomeAutoBannerSlider';
import { EmergencyCallModal } from '../../components/EmergencyCallModal';
import {
  popularProblemsData,
  reviewsData,
  articlesData,
  lucknowLocations,
  servicesData,
} from '../../services/healthcareData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedCity } = useLocation();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  const handleOpenProblem = (problemId: string) => {
    navigation.navigate('PhysiotherapyService', { initialStep: 3, problemId });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <Image source={AppAssets.dmLogo} style={styles.headerLogo} resizeMode="contain" />
          <View>
            <Text style={styles.brandName}>
              Dr Jhatka<Text style={styles.brandTm}>™</Text>
            </Text>
            <Text style={styles.brandTagline}>MEDICARE</Text>
            <Text style={styles.brandMotto}>Speed, Care & Trust — All in One</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="notifications-outline" size={24} color={AppColors.textDark} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => (navigation as any).navigate('ProfileTab')}
          >
            <Ionicons name="person-circle-outline" size={32} color={AppColors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* City Location & 24x7 Helpline Bar */}
        <View style={styles.locationBar}>
          <TouchableOpacity
            style={styles.citySelector}
            onPress={() => navigation.navigate('SelectLocation')}
          >
            <Ionicons name="location" size={18} color={AppColors.primary} />
            <Text style={styles.cityText}>Serving {selectedCity} with Care</Text>
            <Ionicons name="chevron-down" size={14} color={AppColors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.emergencyPill}
            onPress={() => setShowEmergencyModal(true)}
          >
            <Ionicons name="call" size={14} color="#EF4444" style={{ marginRight: 4 }} />
            <Text style={styles.emergencyPillText}>24x7: +91 80050 12345</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={AppColors.textLight} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search doctors, ambulance, physio, tests..."
            placeholderTextColor={AppColors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Popular Health Problems */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="pulse" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Popular Health Problems</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('PhysiotherapyService', { initialStep: 1 })}>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollList}
        >
          {popularProblemsData.map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.problemCard}
              onPress={() => handleOpenProblem(item.problemId)}
              activeOpacity={0.85}
            >
              <Image source={item.image} style={styles.problemImage} resizeMode="cover" />
              <Text style={styles.problemName}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Home Auto Rotating Banner Slider */}
        <HomeAutoBannerSlider
          onPressAmbulance={() => navigation.navigate('AmbulanceService', { initialCategory: 'Normal Ambulance' })}
          onPressPhysio={() => navigation.navigate('PhysiotherapyService', { initialStep: 0 })}
        />

        {/* Patient Reviews */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="chatbubbles" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>What Our Patients Say</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollList}
        >
          {reviewsData.map(review => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Image source={review.avatar} style={styles.reviewAvatar} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.reviewerName}>{review.name}</Text>
                  <View style={styles.starsRow}>
                    {[...Array(5)].map((_, i) => (
                      <Ionicons key={i} name="star" size={13} color="#F59E0B" />
                    ))}
                  </View>
                </View>
              </View>
              <Text style={styles.reviewComment}>{review.comment}</Text>
              <Text style={styles.reviewService}>{review.service}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Health Tips & Articles */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="book" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Health Tips & Articles</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollList}
        >
          {articlesData.map(article => (
            <View key={article.id} style={styles.articleCard}>
              <Image source={article.image} style={styles.articleImage} resizeMode="cover" />
              <View style={styles.articleContent}>
                <Text style={styles.articleDate}>📅 {article.date}</Text>
                <Text style={styles.articleTitle} numberOfLines={2}>
                  {article.title}
                </Text>
                <Text style={styles.articleSummary} numberOfLines={2}>
                  {article.summary}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Book Your Service Now Banner */}
        <View style={styles.bookNowBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bookNowTitle}>Book Your Service Now</Text>
            <Text style={styles.bookNowBullet}>✓ Select Service</Text>
            <Text style={styles.bookNowBullet}>✓ Choose Date & Time</Text>
            <Text style={styles.bookNowBullet}>✓ Get Confirmation Instantly</Text>
          </View>
          <TouchableOpacity
            style={styles.bookNowBtn}
            onPress={() => (navigation as any).navigate('ServicesTab')}
          >
            <Text style={styles.bookNowBtnText}>Book Now →</Text>
          </TouchableOpacity>
        </View>

        {/* Service Locations in Lucknow */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="navigate" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Our Service Locations in Lucknow</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollList}
        >
          {lucknowLocations.map((loc, index) => (
            <View key={index} style={styles.locationCard}>
              <Image source={loc.image} style={styles.locationImage} resizeMode="cover" />
              <View style={styles.locationInfo}>
                <Ionicons name="location-sharp" size={14} color="#EF4444" />
                <Text style={styles.locationName}>{loc.name}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Partners & Network */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="people" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitle}>Our Partners & Network</Text>
          </View>
        </View>

        <View style={styles.grid2x2}>
          <View style={styles.partnerCard}>
            <Ionicons name="business" size={28} color={AppColors.primary} />
            <Text style={styles.partnerLabel}>Hospitals Partners</Text>
          </View>
          <View style={styles.partnerCard}>
            <Ionicons name="flask" size={28} color={AppColors.primary} />
            <Text style={styles.partnerLabel}>Lab Partners</Text>
          </View>
          <View style={styles.partnerCard}>
            <Ionicons name="medkit" size={28} color={AppColors.primary} />
            <Text style={styles.partnerLabel}>Doctor Network</Text>
          </View>
          <View style={styles.partnerCard}>
            <Ionicons name="fitness" size={28} color={AppColors.primary} />
            <Text style={styles.partnerLabel}>Physiotherapist Network</Text>
          </View>
        </View>

        {/* Complete Healthcare Support Banner */}
        <View style={styles.completeSupportBanner}>
          <Image source={AppAssets.homeBannerCare} style={styles.completeSupportBg} resizeMode="cover" />
          <View style={styles.completeSupportOverlay}>
            <Text style={styles.completeSupportQuote}>“</Text>
            <Text style={styles.completeSupportTitle}>
              Complete Healthcare Support for You & Your Family
            </Text>
            <View style={styles.completeSupportTags}>
              <Text style={styles.supportTag}>✓ At Home</Text>
              <Text style={styles.supportTag}>✓ On Time</Text>
              <Text style={styles.supportTag}>✓ With Care</Text>
            </View>
          </View>
        </View>

        {/* Immediate Assistance Banner */}
        <View style={styles.assistanceBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.assistanceTitle}>Need Immediate Assistance?</Text>
            <Text style={styles.assistanceSubtitle}>Talk to our Lucknow care team now.</Text>
          </View>
          <TouchableOpacity
            style={styles.assistanceBtn}
            onPress={() => setShowEmergencyModal(true)}
          >
            <Ionicons name="call" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            <View>
              <Text style={styles.assistanceBtnSmall}>Call Now</Text>
              <Text style={styles.assistanceBtnPhone}>+91 80050 12345</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer Artwork */}
        <View style={styles.footer}>
          <Image source={AppAssets.homeLucknowSkyline} style={styles.skylineImage} resizeMode="contain" />
          <View style={styles.footerRow}>
            <Ionicons name="location" size={16} color={AppColors.primary} />
            <Text style={styles.footerServing}>Serving Lucknow with Care</Text>
            <Text style={styles.footerBrand}>Dr Jhatka™ MEDICARE</Text>
          </View>
          <Text style={styles.footerHeadquarters}>
            Headquarters: Gomti Nagar & Alambagh, Lucknow, Uttar Pradesh
          </Text>
          <Text style={styles.footerHelpline}>Emergency Helpline: +91 80050 12345</Text>
          <Text style={styles.footerMotto}>Speed, Care & Trust — All in One.</Text>
          <Text style={styles.footerCopyright}>© 2026 Dr Jhatka Medicare. All rights reserved.</Text>
        </View>
      </ScrollView>

      {/* Emergency Call Modal */}
      <EmergencyCallModal
        visible={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 44,
    height: 44,
    marginRight: 10,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  brandTm: {
    fontSize: 10,
    fontWeight: '700',
  },
  brandTagline: {
    fontSize: 11,
    fontWeight: '800',
    color: AppColors.primary,
    letterSpacing: 2,
    marginTop: -2,
  },
  brandMotto: {
    fontSize: 9,
    color: AppColors.textMedium,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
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
  profileButton: {
    padding: 2,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F8FAF9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  citySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cityText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  emergencyPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primary,
  },
  horizontalScrollList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  problemCard: {
    width: 105,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 8,
    alignItems: 'center',
  },
  problemImage: {
    width: 75,
    height: 75,
    borderRadius: 12,
    marginBottom: 8,
  },
  problemName: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textDark,
    textAlign: 'center',
  },
  reviewCard: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  reviewComment: {
    fontSize: 12,
    color: AppColors.textMedium,
    lineHeight: 18,
    marginBottom: 8,
  },
  reviewService: {
    fontSize: 11,
    fontWeight: '600',
    color: AppColors.primary,
  },
  articleCard: {
    width: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  articleImage: {
    width: '100%',
    height: 120,
  },
  articleContent: {
    padding: 12,
  },
  articleDate: {
    fontSize: 11,
    color: AppColors.textLight,
    marginBottom: 4,
  },
  articleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
    marginBottom: 4,
  },
  articleSummary: {
    fontSize: 11,
    color: AppColors.textMedium,
    lineHeight: 16,
  },
  bookNowBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F7ED',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C7EBD4',
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
  },
  bookNowTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
    marginBottom: 6,
  },
  bookNowBullet: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textMedium,
    marginBottom: 2,
  },
  bookNowBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bookNowBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  locationCard: {
    width: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  locationImage: {
    width: '100%',
    height: 80,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 4,
  },
  locationName: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  grid2x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  partnerCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#F8FAF9',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    alignItems: 'center',
  },
  partnerLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
    marginTop: 8,
    textAlign: 'center',
  },
  completeSupportBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#005B32',
  },
  completeSupportBg: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  completeSupportOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 40, 20, 0.6)',
    padding: 16,
    justifyContent: 'center',
  },
  completeSupportQuote: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F59E0B',
    lineHeight: 28,
  },
  completeSupportTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  completeSupportTags: {
    flexDirection: 'row',
    gap: 12,
  },
  supportTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E8F7ED',
  },
  assistanceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
  },
  assistanceTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#EF4444',
  },
  assistanceSubtitle: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  assistanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  assistanceBtnSmall: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  assistanceBtnPhone: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  skylineImage: {
    width: '100%',
    height: 60,
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  footerServing: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  footerBrand: {
    fontSize: 12,
    fontWeight: '800',
    color: AppColors.primary,
    marginLeft: 8,
  },
  footerHeadquarters: {
    fontSize: 11,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginBottom: 4,
  },
  footerHelpline: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
    marginBottom: 4,
  },
  footerMotto: {
    fontSize: 11,
    fontStyle: 'italic',
    color: AppColors.textLight,
    marginBottom: 4,
  },
  footerCopyright: {
    fontSize: 10,
    color: AppColors.textLight,
  },
});
