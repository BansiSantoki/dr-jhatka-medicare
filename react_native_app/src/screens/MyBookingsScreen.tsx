import React, { useCallback, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { resolveImageSource } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { formatDdMmmYyyy } from '../utils/dateUtils';

interface MyBookingsScreenProps {
  showBackButton?: boolean;
}

export const MyBookingsScreen: React.FC<MyBookingsScreenProps> = ({
  showBackButton = true,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { bookings, refreshBookings } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshBookings();
    }, [refreshBookings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshBookings();
    setRefreshing(false);
  }, [refreshBookings]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        {showBackButton && navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
          </TouchableOpacity>
        )}
        <Text style={styles.appBarTitle}>My Bookings</Text>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons name="calendar-today" size={60} color={AppColors.textLight} />
          <Text style={styles.emptyTitle}>No Bookings Yet</Text>
          <Text style={styles.emptySub}>Your booked appointments will appear here</Text>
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
          renderItem={({ item: b }) => (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.bookingId}>ID: {b.id}</Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{b.status}</Text>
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
          )}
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
});
