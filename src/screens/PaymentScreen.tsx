import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors, AppGradients, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { BookingModel } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

const METHODS: {
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
}[] = [
  {
    title: 'UPI (PhonePe / GPay)',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM UPI',
    icon: 'account-balance-wallet',
  },
  {
    title: 'Card',
    subtitle: 'Credit Card / Debit Card / ATM Card',
    icon: 'credit-card',
  },
  {
    title: 'Net Banking',
    subtitle: 'All Indian Banks Supported',
    icon: 'account-balance',
  },
  {
    title: 'Cash on Delivery',
    subtitle: 'Pay at home during healthcare visit',
    icon: 'payments',
  },
];

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    items,
    totalAmount,
    appointmentDate,
    appointmentTime,
    patientName,
    patientAge,
    patientGender,
    patientPhone,
    address,
    city,
  } = route.params;

  const { user, createBookingsBatch, markBookingPaid, clearCart, showToast } = useApp();
  const { startRazorpayCheckout } = useRazorpayCheckout();
  const [selectedMethod, setSelectedMethod] = useState('UPI (PhonePe / GPay)');
  const [isProcessing, setIsProcessing] = useState(false);
  const [contactName, setContactName] = useState(patientName || user.name || '');
  const { phone: contactPhone, setPhone: setContactPhone } = useProfilePhoneField(patientPhone);
  const [contactAddress, setContactAddress] = useState(address || user.address || '');
  const pendingBookingsRef = useRef<BookingModel[]>([]);

  const onPayNow = async () => {
    if (isProcessing) return;
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (!contactName.trim() || cleanPhone.length < 10 || !contactAddress.trim()) {
      showToast('Please enter patient name, valid 10-digit mobile number, and address.', {
        backgroundColor: AppColors.error,
      });
      return;
    }

    setIsProcessing(true);

    try {
      const createdList =
        pendingBookingsRef.current.length > 0
          ? pendingBookingsRef.current
          : await createBookingsBatch({
              items,
              totalAmount,
              scheduledDate: new Date(appointmentDate),
              scheduledTime: appointmentTime,
              patientName: contactName.trim(),
              patientAge,
              patientGender,
              patientPhone: cleanPhone.slice(-10),
              address: contactAddress.trim(),
              city,
              paymentMethod: selectedMethod,
            });
      pendingBookingsRef.current = createdList;
      const primaryBooking = createdList[0];

      const isCod = selectedMethod === 'Cash on Delivery' || totalAmount <= 0;
      if (isCod) {
        clearCart();
        navigation.replace('Confirmation', { booking: primaryBooking });
        return;
      }

      const rzp = await startRazorpayCheckout({
        bookingId: primaryBooking.id,
        amount: totalAmount,
        patientName: contactName.trim(),
        patientPhone: cleanPhone.slice(-10),
        patientEmail: user.email,
        description:
          createdList.length > 1
            ? `${primaryBooking.serviceName} + ${createdList.length - 1} more (${primaryBooking.id})`
            : `${primaryBooking.serviceName} (${primaryBooking.id})`,
      });

      if (rzp.success) {
        for (const bk of createdList) {
          const share =
            createdList.length === 1 ? totalAmount : bk.totalAmount ?? totalAmount / createdList.length;
          markBookingPaid(bk.id, share, selectedMethod, {
            syncPaymentRecord: true,
          });
        }
        clearCart();
        navigation.replace('Confirmation', {
          booking: {
            ...primaryBooking,
            amountPaid: createdList.length === 1 ? totalAmount : primaryBooking.totalAmount ?? totalAmount,
            balanceDue: 0,
            paymentStatus: 'Paid',
            paymentMethod: selectedMethod,
          },
        });
      } else {
        showToast(rzp.error || 'Payment was not completed. Please try again.', {
          backgroundColor: AppColors.error,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create booking. Please try again.';
      showToast(msg, { backgroundColor: AppColors.error });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Payment Method</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPad}>
        {/* Amount Payable Hero Card */}
        <LinearGradient
          colors={AppGradients.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.payableLabel}>Payable Amount</Text>
            <Text style={styles.brandLabel}>Dr Jhatka Medicare</Text>
          </View>
          <Text style={styles.heroAmount}>₹{Math.round(totalAmount)}</Text>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Patient & Visit Contact</Text>
        <View style={styles.contactBox}>
          <TextInput
            value={contactName}
            onChangeText={setContactName}
            placeholder="Patient Full Name"
            placeholderTextColor={AppColors.textLight}
            style={styles.contactInput}
          />
          <TextInput
            value={contactPhone}
            onChangeText={setContactPhone}
            placeholder="10-Digit Mobile Number"
            keyboardType="phone-pad"
            placeholderTextColor={AppColors.textLight}
            style={styles.contactInput}
          />
          <TextInput
            value={contactAddress}
            onChangeText={setContactAddress}
            placeholder="Service Address"
            placeholderTextColor={AppColors.textLight}
            style={[styles.contactInput, { marginBottom: 0 }]}
          />
        </View>

        <Text style={styles.sectionTitle}>Select Payment Option</Text>

        {METHODS.map((m) => {
          const isSelected = selectedMethod === m.title;
          return (
            <TouchableOpacity
              key={m.title}
              activeOpacity={0.85}
              onPress={() => setSelectedMethod(m.title)}
              style={[
                styles.methodCard,
                isSelected ? styles.methodCardSelected : styles.methodCardDefault,
              ]}
            >
              <View
                style={[
                  styles.methodIconBox,
                  { backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg },
                ]}
              >
                <MaterialIcons
                  name={m.icon}
                  size={22}
                  color={isSelected ? '#FFFFFF' : AppColors.primaryDark}
                />
              </View>
              <View style={{ flex: 1, marginHorizontal: 14 }}>
                <Text style={styles.methodTitle}>{m.title}</Text>
                <Text style={styles.methodSub}>{m.subtitle}</Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  { borderColor: isSelected ? AppColors.primaryDark : AppColors.border },
                ]}
              >
                {isSelected && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isProcessing}
          onPress={onPayNow}
          style={styles.payBtn}
        >
          {isProcessing ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.payBtnText}>Pay Now  •  ₹{Math.round(totalAmount)}</Text>
          )}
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
  scrollPad: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  heroCard: {
    padding: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    ...createShadow(AppColors.primaryDark, 0.22, 10, 4, 5),
  },
  payableLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
  brandLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 2,
  },
  heroAmount: {
    fontFamily: FontFamily.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
  },
  contactBox: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 12,
    marginBottom: 18,
  },
  contactInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginBottom: 14,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  methodCardSelected: {
    backgroundColor: AppColors.mintSurface,
    borderColor: AppColors.primaryDark,
    borderWidth: 1.5,
  },
  methodCardDefault: {
    backgroundColor: '#FFFFFF',
    borderColor: AppColors.border,
    borderWidth: 1,
  },
  methodIconBox: {
    padding: 10,
    borderRadius: 12,
  },
  methodTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  methodSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: AppColors.primaryDark,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  payBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
