import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';

const historyData = [
  {
    id: 'TXN-98213',
    service: 'Physiotherapy at Home (15 Days Package)',
    date: '26 Nov 2026, 11:42 AM',
    amount: 1999,
    status: 'Success',
    method: 'UPI (PhonePe)',
    invoiceNo: 'INV-2026-0891',
  },
  {
    id: 'TXN-94102',
    service: 'Doctor Visit at Home Consultation',
    date: '20 Nov 2026, 09:15 AM',
    amount: 999,
    status: 'Success',
    method: 'Google Pay',
    invoiceNo: 'INV-2026-0744',
  },
  {
    id: 'TXN-87612',
    service: 'Emergency Ambulance Transfer (Gomti Nagar)',
    date: '12 Nov 2026, 04:30 PM',
    amount: 1199,
    status: 'Success',
    method: 'Cash to Driver',
    invoiceNo: 'INV-2026-0612',
  },
];

export const PaymentHistoryScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Payment History" showBack onBack={() => navigation.goBack()} />

      <FlatList
        data={historyData}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.txnId}>{item.id}</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            <Text style={styles.serviceName}>{item.service}</Text>
            <Text style={styles.date}>{item.date} • {item.method}</Text>

            <View style={styles.bottomRow}>
              <Text style={styles.amount}>₹{item.amount.toLocaleString()}</Text>
              <TouchableOpacity style={styles.invoiceBtn}>
                <Ionicons name="receipt-outline" size={14} color={AppColors.primary} />
                <Text style={styles.invoiceText}>{item.invoiceNo}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  txnId: { fontSize: 12, fontWeight: '700', color: AppColors.textLight },
  statusBadge: { backgroundColor: '#E8F7ED', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: '800', color: AppColors.success },
  serviceName: { fontSize: 14, fontWeight: '700', color: AppColors.textDark, marginVertical: 4 },
  date: { fontSize: 12, color: AppColors.textMedium },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  amount: { fontSize: 16, fontWeight: '800', color: AppColors.primaryDark },
  invoiceBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  invoiceText: { fontSize: 12, fontWeight: '700', color: AppColors.primary },
});
