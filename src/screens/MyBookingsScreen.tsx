import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { resolveImageSource } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi } from '../services/bookingsApi';
import { formatDdMmmYyyy } from '../utils/dateUtils';
import { extractPhone10 } from '../utils/profileUtils';

interface MyBookingsScreenProps {
  showBackButton?: boolean;
}

export const MyBookingsScreen: React.FC<MyBookingsScreenProps> = ({
  showBackButton = true,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { bookings, currentTabIndex, addBooking, refreshBookings, showToast } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshBookings();
    }, [refreshBookings])
  );

  useEffect(() => {
    if (!showBackButton && currentTabIndex === 3) {
      refreshBookings();
    }
  }, [currentTabIndex, refreshBookings, showBackButton]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshBookings();
    setRefreshing(false);
  }, [refreshBookings]);

  const handleFindOldBookings = async () => {
    const raw = lookupQuery.trim();
    if (!raw) {
      await onRefresh();
      return;
    }
    setLookupLoading(true);
    try {
      const digits = extractPhone10(raw);
      if (digits.length === 10 && !/[a-zA-Z]/.test(raw)) {
        const found = await bookingsApi.getPatientBookings(digits, [digits], digits);
        if (found.length === 0) {
          showToast(`No bookings found for mobile ${digits}.`, {
            backgroundColor: AppColors.error,
          });
          return;
        }
        for (const item of [...found].reverse()) {
          await addBooking(item);
        }
        setLookupQuery('');
        showToast(`Synced ${found.length} booking(s) for ${digits}.`, {
          backgroundColor: AppColors.primaryDark,
        });
        return;
      }

      const tracked = await bookingsApi.trackBooking(raw.toUpperCase());
      if (!tracked) {
        showToast(`No booking found for ID: ${raw.toUpperCase()}`, {
          backgroundColor: AppColors.error,
        });
        return;
      }
      await addBooking({
        id: tracked.bookingId,
        serviceName: tracked.service || 'Healthcare Service',
        serviceImage: 'assets/images/physiotherapy.png',
        packageTitle: tracked.category,
        quantity: 1,
        amountPaid: tracked.paidAmount ?? 0,
        totalAmount: tracked.totalAmount ?? tracked.paidAmount ?? 0,
        balanceDue: tracked.balanceDue,
        paymentStatus: tracked.paymentStatus,
        bookingDate: tracked.createdAt || new Date().toISOString(),
        scheduledDate: tracked.appointmentDate || new Date().toISOString(),
        scheduledTime: tracked.appointmentTime || '10:00 AM',
        patientName: tracked.patientName || 'Patient',
        patientAge: '',
        patientGender: '',
        patientPhone: tracked.phone || '',
        address: tracked.address || 'Lucknow',
        city: 'Lucknow',
        paymentMethod: tracked.paymentStatus || 'Online',
        status: tracked.status || 'Booking Confirmed',
        partnerName: tracked.assignedStaff || 'Not assigned yet',
        partnerPhone: tracked.assignedStaffPhone || '',
        partnerRole: tracked.assignedStaffRole || 'Assignment pending',
        partnerEta: tracked.status || 'Confirmed',
        treatmentPlan: tracked.treatmentPlan ?? null,
        sessions: tracked.sessions,
        activityLogs: tracked.activityLogs,
      });
      setLookupQuery('');
      showToast(`Added booking ${tracked.bookingId} to My Bookings.`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to fetch bookings right now.', {
        backgroundColor: AppColors.error,
      });
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        {showBackButton && navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
          </TouchableOpacity>
        )}
        <Text style={[styles.appBarTitle, { flex: 1 }]}>My Bookings</Text>
        <TouchableOpacity
          onPress={() => void onRefresh()}
          disabled={refreshing}
          style={styles.refreshBtn}
          accessibilityRole="button"
          accessibilityLabel="Refresh bookings"
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={AppColors.primaryDark} />
          ) : (
            <MaterialIcons name="refresh" size={22} color={AppColors.primaryDark} />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.lookupWrap}>
        <View style={styles.lookupBox}>
          <MaterialIcons name="search" size={18} color={AppColors.textMedium} />
          <TextInput
            value={lookupQuery}
            onChangeText={setLookupQuery}
            placeholder="Find old bookings by 10-digit Mobile or Booking ID"
            placeholderTextColor={AppColors.textLight}
            autoCapitalize="characters"
            returnKeyType="search"
            onSubmitEditing={() => void handleFindOldBookings()}
            style={styles.lookupInput}
          />
          <TouchableOpacity
            onPress={() => void handleFindOldBookings()}
            disabled={lookupLoading}
            style={styles.lookupBtn}
          >
            {lookupLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.lookupBtnText}>Find</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons name="calendar-today" size={60} color={AppColors.textLight} />
          <Text style={styles.emptyTitle}>No Bookings Yet</Text>
          <Text style={styles.emptySub}>
            Pull down or tap Find above with your mobile number to load past bookings.
          </Text>
          <TouchableOpacity
            onPress={() => void onRefresh()}
            disabled={refreshing}
            style={styles.syncEmptyBtn}
          >
            <MaterialIcons name="refresh" size={16} color="#FFFFFF" />
            <Text style={styles.syncEmptyBtnText}>Sync Profile Bookings</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item, idx) => `${item.id}_${idx}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listPad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[AppColors.primaryDark]}
              tintColor={AppColors.primaryDark}
            />
          }
          renderItem={({ item: b }) => {
            const isCancelledBooking = (b.status || '').toLowerCase().includes('cancel');
            return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.bookingId}>ID: {b.id}</Text>
                <View style={[styles.statusPill, isCancelledBooking && styles.cancelledPill]}>
                  <Text style={[styles.statusText, isCancelledBooking && styles.cancelledText]}>
                    {b.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <Image
                  source={resolveImageSource(b.serviceImage)}
                  style={styles.thumb}
                  resizeMode="cover"
                />
                <View style={styles.infoCol}>
                  <Text style={styles.serviceName}>{b.serviceName}</Text>
                  <Text style={styles.schedText}>
                    Scheduled: {formatDdMmmYyyy(b.scheduledDate)} at {b.scheduledTime}
                  </Text>
                  <Text style={styles.patientText}>
                    Patient: {b.patientName}
                    {b.patientAge ? ` (${b.patientAge}y${b.patientGender ? `, ${b.patientGender}` : ''})` : ''}
                  </Text>
                  {b.sessions && b.sessions.length > 0 && (
                    <Text style={styles.sessionSummaryText}>
                      Sessions: {b.treatmentPlan?.completedSessions ?? b.sessions.filter((s) => s.status === 'Completed').length}/{b.treatmentPlan?.totalSessions ?? b.sessions.length} Completed
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.bottomRow}>
                <View>
                  <Text style={styles.paidText}>₹{Math.round(b.totalAmount ?? b.amountPaid)}</Text>
                  <Text style={styles.payStatusText}>{b.paymentStatus || b.paymentMethod || 'Confirmed'}</Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate('Tracking', { booking: b })}
                  style={styles.trackBtn}
                >
                  <Text style={styles.trackBtnText}>Track Visit</Text>
                </TouchableOpacity>
              </View>
            </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
  },
  backBtn: {
    marginRight: 14,
    padding: 4,
  },
  appBarTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  refreshBtn: {
    padding: 6,
  },
  lookupWrap: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  lookupBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 4,
  },
  lookupInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textDark,
    marginLeft: 6,
    paddingVertical: 5,
  },
  lookupBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  lookupBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  syncEmptyBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  syncEmptyBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
    marginTop: 16,
  },
  emptySub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    marginTop: 6,
  },
  listPad: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  card: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
    ...createShadow(AppColors.primaryDark, 0.04, 8, 2, 2),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookingId: {
    fontFamily: FontFamily.extraBold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  statusPill: {
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.mintBorder,
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
  },
  infoCol: {
    flex: 1,
    marginLeft: 12,
  },
  serviceName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  schedText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  patientText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textLight,
    marginTop: 2,
  },
  sessionSummaryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: AppColors.primaryDark,
    marginTop: 3,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  paidText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  payStatusText: {
    fontFamily: FontFamily.medium,
    fontSize: 10.5,
    color: AppColors.textMedium,
  },
  trackBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  trackBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  cancelledPill: {
    backgroundColor: '#FEE2E2',
  },
  cancelledText: {
    color: '#B91C1C',
  },
});
