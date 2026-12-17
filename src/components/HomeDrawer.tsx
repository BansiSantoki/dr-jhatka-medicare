import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

interface HomeDrawerProps {
  visible: boolean;
  onClose: () => void;
}

interface DrawerMenuItem {
  id: string;
  label: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  onPress: () => void;
  sectionBreakAfter?: boolean;
}

export const HomeDrawer: React.FC<HomeDrawerProps> = ({ visible, onClose }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const {
    user,
    selectedCity,
    currentTabIndex,
    setTabIndex,
    setSelectedServicesCategory,
    showToast,
  } = useApp();

  const drawerWidth = Math.min(Math.round(screenWidth * 0.8), 320);
  const [rendered, setRendered] = useState(visible);
  const [aboutVisible, setAboutVisible] = useState(false);

  if (visible && !rendered) {
    setRendered(true);
  }

  const [slideAnim] = useState(() => new Animated.Value(visible ? 0 : -drawerWidth));
  const [backdropAnim] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(-drawerWidth);
      backdropAnim.setValue(0);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (rendered) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -drawerWidth,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setRendered(false);
        }
      });
    }
  }, [backdropAnim, drawerWidth, rendered, slideAnim, visible]);

  const handleSelect = (action: () => void) => {
    onClose();
    action();
  };

  const menuItems: DrawerMenuItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: 'home',
      onPress: () => setTabIndex(0),
    },
    {
      id: 'all-services',
      label: 'All Services',
      icon: 'grid-view',
      onPress: () => {
        setSelectedServicesCategory('All');
        setTabIndex(1);
      },
    },
    {
      id: 'diagnostic',
      label: 'Diagnostic',
      icon: 'biotech',
      onPress: () => {
        setSelectedServicesCategory('Diagnostic Services');
        setTabIndex(1);
      },
    },
    {
      id: 'lab-tests',
      label: 'Lab Tests',
      icon: 'science',
      onPress: () => {
        setSelectedServicesCategory('Lab Tests');
        setTabIndex(1);
      },
    },
    {
      id: 'ambulance',
      label: 'Ambulance',
      icon: 'airport-shuttle',
      onPress: () => navigation.navigate('AmbulanceService'),
    },
    {
      id: 'physiotherapy',
      label: 'Physiotherapy',
      icon: 'accessibility-new',
      onPress: () => navigation.navigate('PhysiotherapyService'),
    },
    {
      id: 'health-card',
      label: 'Free Digital Health Card',
      icon: 'badge',
      onPress: () => navigation.navigate('HealthCard'),
    },
    {
      id: 'health-camps',
      label: 'Free Health Camps',
      icon: 'event-available',
      onPress: () => navigation.navigate('HealthCamps'),
    },
    {
      id: 'care-gallery',
      label: 'Clinic & Care Gallery',
      icon: 'photo-library',
      onPress: () => navigation.navigate('Gallery'),
    },
    {
      id: 'partner-join',
      label: 'Partner With Us',
      icon: 'handshake',
      onPress: () => navigation.navigate('PartnerRegistration'),
      sectionBreakAfter: true,
    },
    {
      id: 'my-bookings',
      label: 'My Bookings',
      icon: 'calendar-today',
      onPress: () => navigation.navigate('MyBookings', { showBackButton: true }),
    },
    {
      id: 'my-profile',
      label: 'My Profile',
      icon: 'person-outline',
      onPress: () => setTabIndex(4),
      sectionBreakAfter: true,
    },
    {
      id: 'contact-us',
      label: 'Contact Us',
      icon: 'headset-mic',
      onPress: () => navigation.navigate('Support'),
    },
    {
      id: 'about-us',
      label: 'About Us',
      icon: 'info-outline',
      onPress: () => setAboutVisible(true),
    },
  ];

  return (
    <>
      {rendered && (
        <View style={styles.overlayContainer} pointerEvents="box-none">
          {/* Subtle Backdrop Overlay */}
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close navigation menu overlay"
            />
          </Animated.View>

          {/* Animated Side Drawer Panel */}
          <Animated.View
            style={[
              styles.drawerPanel,
              {
                width: drawerWidth,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            {/* Brand Header */}
            <View
              style={[
                styles.drawerHeader,
                { paddingTop: Math.max(insets.top, 12) + 8 },
              ]}
            >
              <View style={styles.headerTopRow}>
                <Image
                  source={AppAssets.logoWhite}
                  style={styles.headerLogo}
                  resizeMode="contain"
                />
                <TouchableOpacity
                  onPress={onClose}
                  activeOpacity={0.75}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.closeBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Close navigation menu"
                >
                  <MaterialIcons name="close" size={22} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.userRow}>
                <View style={styles.userAvatar}>
                  <MaterialIcons name="person" size={20} color="#00582B" />
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {user.name?.trim() ? user.name : 'Welcome Patient'}
                  </Text>
                  <View style={styles.cityRow}>
                    <MaterialIcons name="location-on" size={12} color={AppColors.mintStroke} />
                    <Text style={styles.cityText} numberOfLines={1}>
                      {selectedCity}, UP
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Menu Items */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.menuListContent}
            >
              {menuItems.map((item) => {
                const isActive =
                  (item.id === 'home' && currentTabIndex === 0) ||
                  (item.id === 'all-services' && currentTabIndex === 1) ||
                  (item.id === 'my-profile' && currentTabIndex === 4);

                return (
                  <View key={item.id}>
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={() => handleSelect(item.onPress)}
                      style={[styles.menuRow, isActive && styles.menuRowActive]}
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                    >
                      <View
                        style={[
                          styles.menuIconBox,
                          isActive && styles.menuIconBoxActive,
                        ]}
                      >
                        <MaterialIcons
                          name={item.icon}
                          size={20}
                          color={isActive ? '#FFFFFF' : AppColors.primaryDark}
                        />
                      </View>
                      <Text
                        style={[
                          styles.menuLabel,
                          isActive && styles.menuLabelActive,
                        ]}
                        numberOfLines={1}
                      >
                        {item.label}
                      </Text>
                      <MaterialIcons
                        name="chevron-right"
                        size={18}
                        color={isActive ? AppColors.primaryDark : AppColors.textLight}
                      />
                    </TouchableOpacity>
                    {item.sectionBreakAfter && <View style={styles.sectionDivider} />}
                  </View>
                );
              })}
            </ScrollView>

            {/* Footer */}
            <View style={styles.drawerFooter}>
              <Text style={styles.footerBrand}>Dr Jhatka Medicare</Text>
              <Text style={styles.footerTagline}>Speed, Care & Trust — All in One</Text>
            </View>
          </Animated.View>
        </View>
      )}

      {/* About Us Info Modal */}
      <Modal
        visible={aboutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAboutVisible(false)}
      >
        <View style={styles.aboutOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setAboutVisible(false)}
          />
          <View style={styles.aboutCard}>
            <View style={styles.aboutHeader}>
              <View style={styles.aboutLogoCircle}>
                <Image
                  source={AppAssets.dmLogo}
                  style={styles.aboutLogoImg}
                  resizeMode="contain"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.aboutTitle}>Dr Jhatka Medicare</Text>
                <Text style={styles.aboutSubtitle}>Speed, Care & Trust — All in One</Text>
              </View>
              <TouchableOpacity
                onPress={() => setAboutVisible(false)}
                style={styles.aboutCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Close About Us"
              >
                <MaterialIcons name="close" size={20} color={AppColors.textMedium} />
              </TouchableOpacity>
            </View>

            <Text style={styles.aboutBody}>
              Dr Jhatka Medicare provides rapid 24x7 doorstep healthcare across Lucknow — including Emergency & Oxygen Ambulances, Doctor Visits at Home, Home Nursing, Physiotherapy, NABL-certified Lab Tests, Diagnostics, and ICU at Home.
            </Text>

            <View style={styles.aboutHighlights}>
              <View style={styles.aboutBadgeRow}>
                <MaterialIcons name="verified" size={16} color={AppColors.primaryEmerald} />
                <Text style={styles.aboutBadgeText}>
                  NABH & NABL Accredited Partner Network
                </Text>
              </View>
              <View style={styles.aboutBadgeRow}>
                <MaterialIcons name="schedule" size={16} color={AppColors.primaryEmerald} />
                <Text style={styles.aboutBadgeText}>
                  24x7 Rapid Response in Lucknow, Uttar Pradesh
                </Text>
              </View>
            </View>

            <View style={styles.aboutActions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  Linking.openURL('https://www.drjhatka.com/').catch(() =>
                    showToast('Visit https://www.drjhatka.com/')
                  );
                }}
                style={styles.aboutWebsiteBtn}
              >
                <MaterialIcons name="language" size={16} color={AppColors.primaryDark} />
                <Text style={styles.aboutWebsiteText}>Visit drjhatka.com</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setAboutVisible(false)}
                style={styles.aboutDoneBtn}
              >
                <Text style={styles.aboutDoneText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
  },
  drawerPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
    ...createShadow('#000000', 0.25, 16, 4, 12),
  },
  drawerHeader: {
    backgroundColor: '#00582B',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLogo: {
    width: 170,
    height: 36,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppColors.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: 10,
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 3,
  },
  cityText: {
    fontFamily: FontFamily.medium,
    fontSize: 11.5,
    color: AppColors.mintBackground,
  },
  menuListContent: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginVertical: 1.5,
  },
  menuRowActive: {
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  menuIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuIconBoxActive: {
    backgroundColor: AppColors.primaryDark,
  },
  menuLabel: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    color: AppColors.textDark,
  },
  menuLabelActive: {
    fontFamily: FontFamily.bold,
    color: AppColors.primaryDark,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: AppColors.divider,
    marginVertical: 6,
    marginHorizontal: 8,
  },
  drawerFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
    backgroundColor: AppColors.mintSoft,
  },
  footerBrand: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  footerTagline: {
    fontFamily: FontFamily.regular,
    fontSize: 10.5,
    color: AppColors.textSlate,
    marginTop: 1,
  },
  aboutOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  aboutCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    ...createShadow('#005B32', 0.16, 12, 4, 8),
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  aboutLogoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  aboutLogoImg: {
    width: 38,
    height: 38,
  },
  aboutTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: AppColors.textDark,
  },
  aboutSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 11.5,
    color: AppColors.primaryEmerald,
    marginTop: 2,
  },
  aboutCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppColors.searchBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutBody: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 20,
    color: AppColors.textMedium,
  },
  aboutHighlights: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    gap: 8,
  },
  aboutBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aboutBadgeText: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  aboutActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 10,
  },
  aboutWebsiteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  aboutWebsiteText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.primaryDark,
  },
  aboutDoneBtn: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
  },
  aboutDoneText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
