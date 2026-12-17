import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { EditProfileModal } from '../components/EditProfileModal';
import { NotificationPreferences } from '../types/models';
import { extractPhone10 } from '../utils/profileUtils';

const PREF_ROWS: {
  key: keyof NotificationPreferences;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
}[] = [
  { key: 'reminders', icon: 'notifications-active', label: 'Appointment Reminders' },
  { key: 'whatsapp', icon: 'chat', label: 'WhatsApp Updates' },
  { key: 'email', icon: 'email', label: 'Email Alerts' },
  { key: 'sms', icon: 'sms', label: 'SMS Alerts' },
  { key: 'offers', icon: 'local-offer', label: 'Health Camps & Offers' },
];

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    user,
    isLoggedIn,
    logout,
    notificationPreferences,
    updateNotificationPreferences,
    showToast,
  } = useApp();
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const profilePhone10 = extractPhone10(user.phone);
  const isProfileIncomplete =
    isLoggedIn && (!profilePhone10 || !user.age || !user.gender);

  const menuItems: Array<{
    icon: React.ComponentProps<typeof MaterialIcons>['name'];
    title: string;
    onPress: () => void;
    textColor?: string;
    iconColor?: string;
    showChevron?: boolean;
  }> = [
    {
      icon: 'edit',
      title: 'Edit / Complete Profile',
      onPress: () => setEditProfileVisible(true),
    },
    {
      icon: 'badge',
      title: 'Free Digital Health Card',
      onPress: () => navigation.navigate('HealthCard'),
    },
    {
      icon: 'calendar-today',
      title: 'My Bookings',
      onPress: () => navigation.navigate('MyBookings', { showBackButton: true }),
    },
    {
      icon: 'people-alt',
      title: 'Family Members',
      onPress: () => navigation.navigate('FamilyMembers'),
    },
    {
      icon: 'description',
      title: 'Prescriptions',
      onPress: () => navigation.navigate('Prescriptions'),
    },
    {
      icon: 'payment',
      title: 'Payment History',
      onPress: () => navigation.navigate('PaymentHistory'),
    },
    {
      icon: 'headset-mic',
      title: 'Support & Help',
      onPress: () => navigation.navigate('Support'),
    },
    {
      icon: 'settings',
      title: 'Settings',
      onPress: () => setSettingsVisible(true),
    },
  ];

  const handleLogout = async () => {
    setLogoutVisible(false);
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={{ height: 10 }} />

        {/* User Avatar & Info */}
        <View style={styles.avatarBlock}>
          <View style={styles.avatarRing}>
            <Image
              source={user.photo ? { uri: user.photo } : AppAssets.userAvatar}
              style={styles.avatarImg}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.userName}>{user.name.trim() ? user.name : 'Unknown'}</Text>
          {user.patientId ? (
            <View style={styles.patientIdBadge}>
              <Text style={styles.patientIdText}>{user.patientId}</Text>
            </View>
          ) : null}
          {user.email.trim().length > 0 && (
            <Text style={styles.userContact}>{user.email}</Text>
          )}
          {user.phone.trim().length > 0 && (
            <Text style={styles.userContact}>
              {user.phone.startsWith('+91') ? user.phone : `+91 ${user.phone}`}
            </Text>
          )}
          {!user.email.trim() && !user.phone.trim() && (
            <Text style={styles.unknownContact}>Unknown</Text>
          )}
          {Boolean(user.age || user.gender || user.bloodGroup || user.pincode) && (
            <Text style={styles.metaText}>
              {[
                user.age ? `${user.age} yrs` : '',
                user.gender || '',
                user.bloodGroup ? `Blood: ${user.bloodGroup}` : '',
                user.pincode ? `PIN: ${user.pincode}` : '',
              ]
                .filter(Boolean)
                .join(' • ')}
            </Text>
          )}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setEditProfileVisible(true)}
            style={styles.editProfilePill}
          >
            <MaterialIcons name="edit" size={14} color={AppColors.primaryDark} />
            <Text style={styles.editProfilePillText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {isProfileIncomplete && (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => setEditProfileVisible(true)}
            style={styles.completeBanner}
          >
            <View style={styles.completeBannerIcon}>
              <MaterialIcons name="person-add-alt-1" size={20} color="#92400E" />
            </View>
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <Text style={styles.completeBannerTitle}>Complete Your Profile</Text>
              <Text style={styles.completeBannerSub}>
                Add your mobile number, age & gender for instant bookings.
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#92400E" />
          </TouchableOpacity>
        )}

        <View style={{ height: 22 }} />

        {menuItems.map((it) => (
          <TouchableOpacity
            key={it.title}
            activeOpacity={0.8}
            onPress={it.onPress}
            style={styles.menuCard}
          >
            <View style={styles.menuIconWrap}>
              <MaterialIcons
                name={it.icon}
                size={20}
                color={it.iconColor ?? AppColors.primaryDark}
              />
            </View>
            <Text style={[styles.menuTitle, it.textColor ? { color: it.textColor } : null]}>
              {it.title}
            </Text>
            {(it.showChevron ?? true) && (
              <MaterialIcons name="chevron-right" size={20} color={AppColors.textLight} />
            )}
          </TouchableOpacity>
        ))}

        <View style={{ height: 8 }} />

        {/* Logout Row */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setLogoutVisible(true)}
          style={styles.menuCard}
        >
          <View style={styles.menuIconWrap}>
            <MaterialIcons name="logout" size={20} color={AppColors.error} />
          </View>
          <Text style={[styles.menuTitle, { color: AppColors.error }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <EditProfileModal
        visible={editProfileVisible}
        isIncompleteProfile={isProfileIncomplete}
        onClose={() => setEditProfileVisible(false)}
      />

      {/* Settings Bottom Sheet Modal */}
      <Modal
        visible={settingsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setSettingsVisible(false)}
          />
          <View style={styles.sheetCard}>
            <Text style={styles.sheetTitle}>App Settings</Text>
            {PREF_ROWS.map((row) => (
              <View key={row.key} style={styles.settingRow}>
                <MaterialIcons name={row.icon} size={20} color={AppColors.textDark} />
                <Text style={styles.settingLabel}>{row.label}</Text>
                <Switch
                  value={notificationPreferences[row.key]}
                  onValueChange={(val) => {
                    void (async () => {
                      const synced = await updateNotificationPreferences({ [row.key]: val });
                      showToast(
                        synced
                          ? `${row.label} ${val ? 'enabled' : 'paused'} & synced.`
                          : `${row.label} ${val ? 'enabled' : 'paused'} on this device.`,
                        { backgroundColor: AppColors.primary }
                      );
                    })();
                  }}
                  trackColor={{ false: AppColors.border, true: AppColors.mintStroke }}
                  thumbColor={notificationPreferences[row.key] ? AppColors.primaryDark : '#F4F4F5'}
                />
              </View>
            ))}
            <View style={styles.settingRow}>
              <MaterialIcons name="language" size={22} color={AppColors.textDark} />
              <Text style={styles.settingLabel}>Language</Text>
              <Text style={styles.settingVal}>English</Text>
            </View>
            <View style={styles.settingRow}>
              <MaterialIcons name="info-outline" size={22} color={AppColors.textDark} />
              <Text style={styles.settingLabel}>App Version</Text>
              <Text style={styles.settingVal}>v1.0.0 (Dr Jhatka Medicare)</Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Dialog */}
      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutVisible(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Log Out</Text>
            <Text style={styles.dialogBody}>
              Are you sure you want to log out of Dr Jhatka Medicare?
            </Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                onPress={() => setLogoutVisible(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutConfirmBtn}>
                <Text style={styles.logoutConfirmText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    paddingHorizontal: 16,
    height: 54,
    justifyContent: 'center',
  },
  appBarTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  avatarBlock: {
    alignItems: 'center',
  },
  avatarRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AppColors.mintSurface,
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: AppColors.textDark,
    marginTop: 12,
  },
  patientIdBadge: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: AppColors.mintSurface,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  patientIdText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
    letterSpacing: 0.4,
  },
  userContact: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.textMedium,
    marginTop: 4,
  },
  unknownContact: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textLight,
    marginTop: 4,
  },
  metaText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textSlate,
    marginTop: 6,
    textAlign: 'center',
  },
  editProfilePill: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintIconBg,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editProfilePillText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginLeft: 5,
  },
  completeBanner: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 14,
    padding: 12,
  },
  completeBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBannerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: '#92400E',
  },
  completeBannerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: '#B45309',
    marginTop: 2,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  menuIconWrap: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginRight: 14,
  },
  menuTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textDark,
    marginLeft: 14,
  },
  settingVal: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.textDark,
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
    padding: 22,
  },
  dialogTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  dialogBody: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textMedium,
    marginBottom: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  cancelText: {
    fontFamily: FontFamily.semiBold,
    color: AppColors.textMedium,
  },
  logoutConfirmBtn: {
    backgroundColor: AppColors.error,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  logoutConfirmText: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
  },
});
