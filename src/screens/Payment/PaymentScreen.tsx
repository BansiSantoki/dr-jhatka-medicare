import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';
import { useCart } from '../../context/CartContext';
import { useBooking } from '../../context/BookingContext';
import { AppAssets } from '../../constants/assets';

type PaymentRouteProp = RouteProp<RootStackParamList, 'Payment'>;

export const PaymentScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<PaymentRouteProp>();
  const { clearCart, items, totalAmount: cartTotal } = useCart();
  const { addBooking } = useBooking();

  const passedTotal = route.params?.totalAmount;
  const passedService = route.params?.serviceName;
  const finalAmount = passedTotal !== undefined ? passedTotal : cartTotal;

  const [paymentOption, setPaymentOption] = useState<'full' | 'partial' | 'offline' | 'online'>('full');
  const advanceAmount = Math.min(1999, Math.round(finalAmount * 0.4));
  const remainingAmount = finalAmount - advanceAmount;

  const handleConfirmPayment = async () => {
    const bookingId = `DJM-${Math.floor(1000 + Math.random() * 9000)}`;
    const serviceName = passedService || (items.length > 0 ? items[0].service.name : 'Healthcare Service');
    const serviceImage = items.length > 0 ? items[0].service.image : AppAssets.physiotherapyAtHome;

    await addBooking({
      id: bookingId,
      serviceName,
      serviceImage,
      packageTitle: paymentOption === 'partial' ? 'Advance Paid (Partial)' : 'Full Payment',
      quantity: 1,
      amountPaid: paymentOption === 'partial' ? advanceAmount : finalAmount,
      bookingDate: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledTime: '10:00 AM',
      patientName: 'Aditya Dodiya',
      patientAge: '28',
      patientGender: 'Male',
      patientPhone: '+91 98765 43210',
      address: 'B-402, Shivalik Heights, Gomti Nagar, Lucknow',
      city: 'Lucknow',
      paymentMethod:
        paymentOption === 'offline'
          ? 'Pay at Service (Cash/UPI)'
          : paymentOption === 'partial'
          ? 'Partial (UPI Advance)'
          : 'UPI / Cards / Netbanking',
      status: 'Confirmed',
      partnerName: 'Dr. Rajesh Sharma',
      partnerPhone: '+91 98765 12340',
      partnerRole: 'Senior Healthcare Specialist',
      partnerEta: '12 Mins away',
    });

    clearCart();
    navigation.replace('Confirmation', { bookingId });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Payment Options" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Payable Summary Header */}
        <View style={styles.payableBox}>
          <Text style={styles.payableLabel}>Total Amount Payable</Text>
          <Text style={styles.payableValue}>₹{finalAmount.toLocaleString()}</Text>
          <Text style={styles.payableSubtext}>100% Safe & Secure Healthcare Payment</Text>
        </View>

        <Text style={styles.sectionHeading}>Flexible Payment Options</Text>

        {/* 1. Full Payment */}
        <TouchableOpacity
          style={[styles.optionCard, paymentOption === 'full' && styles.optionCardSelected]}
          onPress={() => setPaymentOption('full')}
          activeOpacity={0.88}
        >
          <View style={styles.radioRow}>
            <Ionicons
              name={paymentOption === 'full' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={paymentOption === 'full' ? AppColors.primary : AppColors.textLight}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.optionTitle}>Full Payment</Text>
              <Text style={styles.optionDesc}>Pay total amount now with instant discount benefits.</Text>
            </View>
            <Text style={styles.optionPrice}>₹{finalAmount.toLocaleString()}</Text>
          </View>
        </TouchableOpacity>

        {/* 2. Partial Payment */}
        <TouchableOpacity
          style={[styles.optionCard, paymentOption === 'partial' && styles.optionCardSelected]}
          onPress={() => setPaymentOption('partial')}
          activeOpacity={0.88}
        >
          <View style={styles.radioRow}>
            <Ionicons
              name={paymentOption === 'partial' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={paymentOption === 'partial' ? AppColors.primary : AppColors.textLight}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.optionTitle}>Partial Payment</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>RECOMMENDED</Text>
                </View>
              </View>
              <Text style={styles.optionDesc}>
                Pay advance now, remaining ₹{remainingAmount.toLocaleString()} after service starts.
              </Text>
            </View>
            <Text style={styles.optionPrice}>₹{advanceAmount.toLocaleString()}</Text>
          </View>
        </TouchableOpacity>

        {/* 3. Offline Payment */}
        <TouchableOpacity
          style={[styles.optionCard, paymentOption === 'offline' && styles.optionCardSelected]}
          onPress={() => setPaymentOption('offline')}
          activeOpacity={0.88}
        >
          <View style={styles.radioRow}>
            <Ionicons
              name={paymentOption === 'offline' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={paymentOption === 'offline' ? AppColors.primary : AppColors.textLight}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.optionTitle}>Offline Payment</Text>
              <Text style={styles.optionDesc}>Pay directly to specialist at service time via Cash or UPI.</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* 4. Online Payment Providers */}
        <TouchableOpacity
          style={[styles.optionCard, paymentOption === 'online' && styles.optionCardSelected]}
          onPress={() => setPaymentOption('online')}
          activeOpacity={0.88}
        >
          <View style={styles.radioRow}>
            <Ionicons
              name={paymentOption === 'online' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={paymentOption === 'online' ? AppColors.primary : AppColors.textLight}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.optionTitle}>Online UPI / Cards / Netbanking</Text>
              <Text style={styles.optionDesc}>Google Pay, PhonePe, Paytm, Visa, Mastercard, RuPay</Text>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPriceLabel}>Pay Amount</Text>
          <Text style={styles.bottomPrice}>
            ₹{paymentOption === 'partial' ? advanceAmount.toLocaleString() : finalAmount.toLocaleString()}
          </Text>
        </View>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmPayment}>
          <Text style={styles.confirmBtnText}>Continue to Confirm →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  payableBox: {
    backgroundColor: '#E8F7ED',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C7EBD4',
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  payableLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  payableValue: {
    fontSize: 28,
    fontWeight: '800',
    color: AppColors.primaryDark,
    marginVertical: 4,
  },
  payableSubtext: {
    fontSize: 11,
    color: AppColors.primary,
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  optionCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  optionDesc: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
    lineHeight: 16,
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
    marginLeft: 8,
  },
  badge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: AppColors.primary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bottomPriceLabel: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  bottomPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  confirmBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
