import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi } from '../services/bookingsApi';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentHistory'>;

interface PaymentRow {
  id: string;
  service: string;
  amount: string;
  date: string;
  mode: string;
  status: string;
}

const FALLBACK_PAYMENTS: PaymentRow[] = [
  {
    id: 'TXN89230491',
    service: 'Physiotherapy Session',
    amount: '₹499',
    date: '24 Nov 2026, 10:30 AM',
    mode: 'UPI (PhonePe)',
    status: 'Successful',
  },
  {
    id: 'TXN78129034',
    service: 'Doctor Consultation',
    amount: '₹999',
    date: '15 Nov 2026, 02:15 PM',
    mode: 'Debit Card (HDFC)',
    status: 'Successful',
  },
  {
    id: 'TXN67018274',
    service: 'Diagnostic Blood Profile',
    amount: '₹499',
    date: '05 Nov 2026, 08:30 AM',
    mode: 'Google Pay UPI',
    status: 'Successful',
  },
];

export const PaymentHistoryScreen: React.FC<Props> = ({ navigation }) => {
  const { bookings } = useApp();
  const [payments, setPayments] = useState<PaymentRow[]>(FALLBACK_PAYMENTS);

  useEffect(() => {
    let active = true;
    const bookingIds = new Set(bookings.map((b) => b.id));
    bookingsApi
      .getPaymentHistory()
      .then((list) => {
        if (!active) return;
        const filtered =
          bookingIds.size > 0
            ? list.filter((p) => bookingIds.has(p.bookingId))
            : list.slice(0, 10);
        if (filtered.length > 0) {
          setPayments(
            filtered.map((p) => ({
              id: p.paymentId || p.transactionId || p.bookingId,
              service: p.appointment?.service || p.appointment?.package || `Booking ${p.bookingId}`,
              amount: `₹${Math.round(p.amount)}`,
              date: new Date(p.createdAt).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }),
              mode: p.method || 'UPI',
              status: p.status === 'Paid' ? 'Successful' : p.status,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [bookings]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Payment History</Text>
      </View>

      <FlatList
        data={payments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPad}
        renderItem={({ item: p }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.txnId}>{p.id}</Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{p.status}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.bottomRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceName}>{p.service}</Text>
                <Text style={styles.modeText}>Paid via {p.mode}</Text>
                <Text style={styles.dateText}>{p.date}</Text>
              </View>
              <Text style={styles.amount}>{p.amount}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  listPad: { padding: 16 },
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
  statusText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  divider: { height: 1, backgroundColor: AppColors.mintBorder, marginVertical: 10 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serviceName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  modeText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  dateText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginTop: 2 },
  amount: { fontFamily: FontFamily.extraBold, fontSize: 16, color: AppColors.primaryDark },
});
