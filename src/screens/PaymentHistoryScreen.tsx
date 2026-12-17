import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { BackendPaymentItem, bookingsApi } from '../services/bookingsApi';
import { BookingModel } from '../types/models';
import { DEMO_PATIENT_ID, extractPhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentHistory'>;

interface PaymentRow {
  id: string;
  bookingId?: string;
  service: string;
  packageTitle?: string;
  amountNum: number;
  amount: string;
  date: string;
  rawDate: number;
  mode: string;
  status: string;
  isSuccess: boolean;
  isFailed: boolean;
  canTrack: boolean;
}

const SUCCESS_STATUSES = new Set(['paid', 'success', 'successful', 'captured', 'completed']);

function formatPaymentRow(
  p: BackendPaymentItem,
  bookingIds: Set<string>,
  bookingLookup: Map<string, string>
): PaymentRow {
  const statusNorm = (p.status || 'Paid').trim().toLowerCase();
  const isSuccess = SUCCESS_STATUSES.has(statusNorm);
  const isFailed = statusNorm === 'failed' || statusNorm === 'cancelled';
  const amountNum = Number.isFinite(Number(p.amount)) ? Number(p.amount) : 0;
  const parsedTime = p.createdAt ? new Date(p.createdAt).getTime() : 0;
  return {
    id: p.paymentId || p.transactionId || p.bookingId || `PAY-${parsedTime}`,
    bookingId: p.bookingId || undefined,
    service:
      p.appointment?.service ||
      (p.bookingId ? bookingLookup.get(p.bookingId) : undefined) ||
      `Booking ${p.bookingId}`,
    packageTitle: p.appointment?.package || undefined,
    amountNum,
    amount: `₹${Math.round(amountNum)}`,
    date: parsedTime
      ? new Date(parsedTime).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Recent',
    rawDate: parsedTime,
    mode: p.method || 'Online',
    status: isSuccess ? 'Successful' : isFailed ? 'Failed' : p.status || 'Pending',
    isSuccess,
    isFailed,
    canTrack: Boolean(p.bookingId && bookingIds.has(p.bookingId)),
  };
}

export const PaymentHistoryScreen: React.FC<Props> = ({ navigation }) => {
  const { user, healthCard, bookings, dashboardPayments, syncHealthCardDashboard } = useApp();
  const [remotePayments, setRemotePayments] = useState<BackendPaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayments = useCallback(async () => {
    const phone10 = extractPhone10(user.phone) || extractPhone10(healthCard.phone);
    const patientId =
      user.patientId && user.patientId !== DEMO_PATIENT_ID
        ? user.patientId
        : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
        ? healthCard.patientId
        : undefined;

    const queries = Array.from(
      new Set([phone10, patientId].filter((q): q is string => Boolean(q && q.trim())))
    );

    const results = await Promise.all([
      bookingsApi.getPaymentHistory().catch(() => []),
      ...queries.map((q) => bookingsApi.getPaymentHistory(q).catch(() => [])),
    ]);

    const deduped = new Map<string, BackendPaymentItem>();
    for (const batch of results) {
      for (const item of batch) {
        const key = item.paymentId || item.transactionId || item._id || item.bookingId;
        if (key && !deduped.has(key)) {
          deduped.set(key, item);
        }
      }
    }
    setRemotePayments(Array.from(deduped.values()));
  }, [healthCard.patientId, healthCard.phone, user.patientId, user.phone]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await loadPayments();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadPayments]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadPayments(), syncHealthCardDashboard()]);
    } finally {
      setRefreshing(false);
    }
  }, [loadPayments, syncHealthCardDashboard]);

  const bookingById = useMemo(() => {
    const map = new Map<string, BookingModel>();
    for (const b of bookings) map.set(b.id, b);
    return map;
  }, [bookings]);

  const rows = useMemo<PaymentRow[]>(() => {
    const bookingIds = new Set(bookings.map((b) => b.id));
    const bookingLookup = new Map<string, string>();
    const phone10 = extractPhone10(user.phone) || extractPhone10(healthCard.phone);
    const realPid =
      user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : undefined;

    for (const b of bookings) {
      bookingLookup.set(b.id, b.serviceName);
    }

    const combinedMap = new Map<string, PaymentRow>();
    const representedBookingIds = new Set<string>();

    // 1. Live /payments endpoint filtered for this patient's bookings or phone/patientId
    for (const p of remotePayments) {
      const apptPhone = extractPhone10(p.appointment?.phone);
      const matchesUser =
        (p.bookingId && bookingIds.has(p.bookingId)) ||
        (phone10 && apptPhone === phone10) ||
        (realPid && p.bookingId?.includes(realPid));
      if (!matchesUser) continue;
      const row = formatPaymentRow(p, bookingIds, bookingLookup);
      combinedMap.set(row.id, row);
      if (row.bookingId) representedBookingIds.add(row.bookingId);
    }

    // 2. Dashboard payments from /api/admin/health-cards/[patientId]
    for (const p of dashboardPayments) {
      const row = formatPaymentRow(p, bookingIds, bookingLookup);
      if (!combinedMap.has(row.id)) {
        combinedMap.set(row.id, row);
      }
      if (row.bookingId) representedBookingIds.add(row.bookingId);
    }

    // 3. Fallback from paid local/synced bookings when no explicit payment record row was returned
    for (const b of bookings) {
      if (representedBookingIds.has(b.id)) continue;
      if (b.amountPaid > 0 || (b.paymentStatus || '').toLowerCase() === 'paid') {
        const parsedTime = b.bookingDate ? new Date(b.bookingDate).getTime() : 0;
        combinedMap.set(`BOOK-${b.id}`, {
          id: `BOOK-${b.id}`,
          bookingId: b.id,
          service: b.serviceName,
          packageTitle: b.packageTitle,
          amountNum: b.amountPaid,
          amount: `₹${Math.round(b.amountPaid)}`,
          date: parsedTime
            ? new Date(parsedTime).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Recent',
          rawDate: parsedTime,
          mode: b.paymentMethod || 'Online',
          status: 'Successful',
          isSuccess: true,
          isFailed: false,
          canTrack: true,
        });
      }
    }

    return Array.from(combinedMap.values()).sort((a, b) => b.rawDate - a.rawDate);
  }, [bookings, dashboardPayments, healthCard.phone, remotePayments, user.patientId, user.phone]);

  const totalPaid = useMemo(
    () =>
      rows.reduce((sum, row) => (row.isSuccess ? sum + row.amountNum : sum), 0),
    [rows]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Payment History</Text>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPad}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            colors={[AppColors.primaryDark]}
          />
        }
        ListHeaderComponent={
          rows.length > 0 ? (
            <View style={styles.summaryCard}>
              <View>
                <Text style={styles.summaryLabel}>Total Verified Payments</Text>
                <Text style={styles.summaryValue}>₹{Math.round(totalPaid)}</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {rows.length} {rows.length === 1 ? 'record' : 'records'}
                </Text>
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={AppColors.primaryDark} />
              <Text style={styles.emptyText}>Loading payment records...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="receipt-long" size={40} color={AppColors.textLight} />
              <Text style={styles.emptyText}>No payment records found for your bookings.</Text>
            </View>
          )
        }
        renderItem={({ item: p }) => {
          const targetBooking = p.bookingId ? bookingById.get(p.bookingId) : undefined;
          return (
            <TouchableOpacity
              activeOpacity={targetBooking ? 0.85 : 1}
              onPress={() => {
                if (targetBooking) {
                  navigation.navigate('Tracking', { booking: targetBooking });
                }
              }}
              style={styles.card}
            >
            <View style={styles.topRow}>
              <Text style={styles.txnId}>{p.id}</Text>
              <View
                style={[
                  styles.statusPill,
                  p.isFailed && styles.statusFailedPill,
                  !p.isSuccess && !p.isFailed && styles.statusPendingPill,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    p.isFailed && styles.statusFailedText,
                    !p.isSuccess && !p.isFailed && styles.statusPendingText,
                  ]}
                >
                  {p.status}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.bottomRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.serviceName}>{p.service}</Text>
                {p.packageTitle ? (
                  <Text style={styles.pkgText}>{p.packageTitle}</Text>
                ) : null}
                <Text style={styles.modeText}>
                  {p.isSuccess ? 'Paid' : 'Method'} via {p.mode}
                  {p.bookingId ? ` · #${p.bookingId}` : ''}
                </Text>
                <Text style={styles.dateText}>{p.date}</Text>
              </View>
              <View style={styles.rightAmountCol}>
                <Text style={styles.amount}>{p.amount}</Text>
                {targetBooking ? <Text style={styles.trackHint}>Track ›</Text> : null}
              </View>
            </View>
          </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  listPad: { padding: 16, flexGrow: 1 },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 14,
    marginBottom: 14,
  },
  summaryLabel: { fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textMedium },
  summaryValue: { fontFamily: FontFamily.extraBold, fontSize: 22, color: AppColors.primaryDark, marginTop: 2 },
  countBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  countBadgeText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.primaryDark },
  emptyState: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  emptyText: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium },
  card: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
    ...createShadow('#000000', 0.03, 6, 2, 2),
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txnId: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.textMedium },
  statusPill: {
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusFailedPill: { backgroundColor: '#FEE2E2' },
  statusPendingPill: { backgroundColor: '#FEF3C7' },
  statusText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  statusFailedText: { color: AppColors.error },
  statusPendingText: { color: '#B45309' },
  divider: { height: 1, backgroundColor: AppColors.mintBorder, marginVertical: 10 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serviceName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  pkgText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.primaryDark, marginTop: 2 },
  modeText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  dateText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginTop: 2 },
  rightAmountCol: { alignItems: 'flex-end' },
  amount: { fontFamily: FontFamily.extraBold, fontSize: 16, color: AppColors.primaryDark },
  trackHint: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.primary, marginTop: 4 },
});
