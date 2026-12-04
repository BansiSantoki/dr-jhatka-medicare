import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { formatDdMmmYyyy } from '../utils/dateUtils';

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

function getTypeIcon(type: string): React.ComponentProps<typeof MaterialIcons>['name'] {
  switch ((type || '').toLowerCase()) {
    case 'booking':
      return 'event-available';
    case 'card':
      return 'badge';
    case 'offer':
    case 'reward':
      return 'local-offer';
    case 'camp':
      return 'medical-services';
    case 'reminder':
      return 'alarm';
    default:
      return 'notifications';
  }
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({ visible, onClose }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    notifications,
    unreadNotificationsCount,
    bookings,
    refreshNotifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  };

  const handleTapNotification = async (item: (typeof notifications)[number]) => {
    if (!item.isRead) {
      markNotificationRead(item._id);
    }
    const url = item.actionUrl || '';
    const match = url.match(/bookingId=([^&]+)/i);
    if (match?.[1]) {
      const targetId = decodeURIComponent(match[1]);
      const found = bookings.find((b) => b.id === targetId);
      onClose();
      navigation.navigate('Tracking', {
        booking: found ?? {
          id: targetId,
          serviceName: 'Booking Tracking',
          serviceImage: 'assets/images/physiotherapy.png',
          quantity: 1,
          amountPaid: 0,
          bookingDate: item.createdAt,
          scheduledDate: item.createdAt,
          scheduledTime: '',
          patientName: 'Patient',
          patientAge: '',
          patientGender: '',
          patientPhone: '',
          address: '',
          city: 'Lucknow',
          paymentMethod: 'Online',
          status: 'Booking Confirmed',
          partnerName: 'Dr Jhatka Care Team',
          partnerPhone: '+91 87077 90677',
          partnerRole: 'Healthcare Specialist',
          partnerEta: 'Active',
        },
      });
    } else if (url.includes('health-card')) {
      onClose();
      navigation.navigate('HealthCard');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Notifications</Text>
              <Text style={styles.subTitle}>
                {unreadNotificationsCount > 0
                  ? `${unreadNotificationsCount} unread update${unreadNotificationsCount > 1 ? 's' : ''}`
                  : 'All caught up'}
              </Text>
            </View>
            <View style={styles.headerActions}>
              {unreadNotificationsCount > 0 && (
                <TouchableOpacity onPress={markAllNotificationsRead} style={styles.markAllBtn}>
                  <Text style={styles.markAllText}>Mark all read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <MaterialIcons name="close" size={22} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={styles.listScroll}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[AppColors.primaryDark]}
                tintColor={AppColors.primaryDark}
              />
            }
          >
            {notifications.length === 0 ? (
              <View style={styles.emptyBox}>
                {refreshing ? (
                  <ActivityIndicator size="small" color={AppColors.primaryDark} />
                ) : (
                  <>
                    <MaterialIcons name="notifications-none" size={44} color={AppColors.textLight} />
                    <Text style={styles.emptyTitle}>No Notifications Yet</Text>
                    <Text style={styles.emptySub}>
                      Booking updates, payment confirmations, and health card alerts will appear here.
                    </Text>
                  </>
                )}
              </View>
            ) : (
              notifications.map((n) => (
                <TouchableOpacity
                  key={n._id}
                  activeOpacity={0.8}
                  onPress={() => handleTapNotification(n)}
                  style={[styles.notifCard, !n.isRead && styles.notifCardUnread]}
                >
                  <View style={[styles.iconBox, !n.isRead && styles.iconBoxUnread]}>
                    <MaterialIcons
                      name={getTypeIcon(n.type)}
                      size={20}
                      color={AppColors.primaryDark}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.notifTitle} numberOfLines={1}>
                        {n.title}
                      </Text>
                      {!n.isRead && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.notifMsg}>{n.message}</Text>
                    <Text style={styles.notifTime}>{formatDdMmmYyyy(n.createdAt)}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    maxHeight: '78%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  subTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  markAllBtn: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  markAllText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    color: AppColors.primaryDark,
  },
  closeBtn: {
    padding: 4,
  },
  listScroll: {
    maxHeight: 420,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: AppColors.textDark,
    marginTop: 10,
  },
  emptySub: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  notifCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  notifCardUnread: {
    backgroundColor: AppColors.mintBackground,
    borderColor: AppColors.mintBorder,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: AppColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxUnread: {
    backgroundColor: '#FFFFFF',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: AppColors.textDark,
    marginRight: 6,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.primaryDark,
  },
  notifMsg: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 3,
    lineHeight: 17,
  },
  notifTime: {
    fontFamily: FontFamily.medium,
    fontSize: 10.5,
    color: AppColors.textLight,
    marginTop: 4,
  },
});
