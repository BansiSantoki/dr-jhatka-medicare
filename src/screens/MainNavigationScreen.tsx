import React, { useEffect, useState } from 'react';
import { BackHandler, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { HomeDrawer } from '../components/HomeDrawer';
import { HomeScreen } from './HomeScreen';
import { ServicesScreen } from './ServicesScreen';
import { CartScreen } from './CartScreen';
import { MyBookingsScreen } from './MyBookingsScreen';
import { ProfileScreen } from './ProfileScreen';

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home', activeIcon: 'home' },
  { key: 'Services', label: 'Services', icon: 'grid-view', activeIcon: 'grid-view' },
  { key: 'Cart', label: 'Cart', icon: 'shopping-cart', activeIcon: 'shopping-cart' },
  { key: 'Bookings', label: 'Bookings', icon: 'calendar-today', activeIcon: 'calendar-month' },
  { key: 'Profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
] as const;

export const MainNavigationScreen: React.FC = () => {
  const { currentTabIndex, setTabIndex, cartUniqueItemCount } = useApp();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawerVisible) {
        setDrawerVisible(false);
        return true;
      }
      if (currentTabIndex !== 0) {
        setTabIndex(0);
        return true;
      }
      setExitModalVisible(true);
      return true;
    });
    return () => sub.remove();
  }, [currentTabIndex, drawerVisible, setTabIndex]);

  const badgeCount = cartUniqueItemCount;

  return (
    <View style={styles.root}>
      {/* Keep tab screens mounted like Flutter IndexedStack */}
      <View style={styles.body}>
        <View style={[styles.tabPane, currentTabIndex !== 0 && styles.hiddenPane]}>
          <HomeScreen onOpenMenu={() => setDrawerVisible(true)} />
        </View>
        <View style={[styles.tabPane, currentTabIndex !== 1 && styles.hiddenPane]}>
          <ServicesScreen />
        </View>
        <View style={[styles.tabPane, currentTabIndex !== 2 && styles.hiddenPane]}>
          <CartScreen showBackButton={false} />
        </View>
        <View style={[styles.tabPane, currentTabIndex !== 3 && styles.hiddenPane]}>
          <MyBookingsScreen showBackButton={false} />
        </View>
        <View style={[styles.tabPane, currentTabIndex !== 4 && styles.hiddenPane]}>
          <ProfileScreen />
        </View>
        <HomeDrawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} />
      </View>

      {/* Bottom Tab Bar */}
      <View
        style={[
          styles.tabBar,
          { paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 6) },
        ]}
      >
        {TABS.map((tab, idx) => {
          const isActive = currentTabIndex === idx;
          const isCart = tab.key === 'Cart';
          const iconName = (isActive ? tab.activeIcon : tab.icon) as React.ComponentProps<
            typeof MaterialIcons
          >['name'];

          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.75}
              onPress={() => {
                if (drawerVisible) setDrawerVisible(false);
                setTabIndex(idx);
              }}
              style={styles.tabItem}
            >
              <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                <MaterialIcons
                  name={iconName}
                  size={24}
                  color={isActive ? AppColors.primaryEmerald : AppColors.textMedium}
                />
                {isCart && badgeCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badgeCount}</Text>
                  </View>
                )}
              </View>
              <Text
                style={[styles.tabLabel, isActive ? styles.tabLabelActive : styles.tabLabelInactive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Exit Confirmation Modal */}
      <Modal
        visible={exitModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setExitModalVisible(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogTitleRow}>
              <View style={styles.dialogIconCircle}>
                <MaterialIcons name="exit-to-app" size={22} color={AppColors.primaryDark} />
              </View>
              <Text style={styles.dialogTitle}>Exit App</Text>
            </View>
            <Text style={styles.dialogBody}>Do you want to exit the app?</Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                onPress={() => setExitModalVisible(false)}
                style={styles.dialogCancelBtn}
              >
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setExitModalVisible(false);
                  BackHandler.exitApp();
                }}
                style={styles.dialogExitBtn}
              >
                <Text style={styles.dialogExitText}>Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  body: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  tabPane: {
    ...StyleSheet.absoluteFill,
  },
  hiddenPane: {
    display: 'none',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    ...createShadow('#000000', 0.06, 10, -3, 8),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: AppColors.mintPillBg,
  },
  badge: {
    position: 'absolute',
    right: 6,
    top: -1,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: AppColors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9.5,
    color: '#FFFFFF',
  },
  tabLabel: {
    marginTop: 2,
  },
  tabLabelActive: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryEmerald,
  },
  tabLabelInactive: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: AppColors.textMedium,
  },
  dialogOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  dialogCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 22,
  },
  dialogTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dialogIconCircle: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: AppColors.mintIconBg,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginRight: 12,
  },
  dialogTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  dialogBody: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textMedium,
    lineHeight: 20,
    marginBottom: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  dialogCancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 8,
  },
  dialogCancelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.textMedium,
  },
  dialogExitBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  dialogExitText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
