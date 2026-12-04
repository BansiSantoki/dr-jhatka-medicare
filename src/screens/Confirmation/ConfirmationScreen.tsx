import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppColors } from '../../constants/colors';
import { useBooking } from '../../context/BookingContext';

type ConfirmationRouteProp = RouteProp<RootStackParamList, 'Confirmation'>;

export const ConfirmationScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ConfirmationRouteProp>();
  const { getBookingById } = useBooking();

  const bookingId = route.params?.bookingId || 'DJM-0145';
  const booking = getBookingById(bookingId);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Success Animated Circle Icon */}
        <View style={styles.successCircle}>
          <Ionicons name="checkmark" size={48} color="#FFFFFF" />
        </View>

        <Text style={styles.confirmedTitle}>Booking Confirmed!</Text>
        <Text style={styles.confirmedSubtitle}>
          Your appointment has been registered successfully.
        </Text>

        <View style={styles.idBadge}>
          <Text style={styles.idBadgeText}>Booking ID: #{bookingId}</Text>
        </View>

        {/* Appointment Card Details */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Appointment Summary</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Service:</Text>
            <Text style={styles.val}>{booking?.serviceName || 'Physiotherapy at Home'}</Text>
          </View>

          {booking?.packageTitle && (
            <View style={styles.row}>
              <Text style={styles.label}>Package:</Text>
              <Text style={styles.val}>{booking.packageTitle}</Text>
            </View>
          )}

          <View style={styles.row}>
            <Text style={styles.label}>Patient:</Text>
            <Text style={styles.val}>{booking?.patientName || 'Aditya Dodiya'}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Address:</Text>
            <Text style={[styles.val, { flex: 1, textAlign: 'right' }]}>
              {booking?.address || 'Gomti Nagar, Lucknow'}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid:</Text>
            <Text style={[styles.val, { color: AppColors.primaryDark, fontWeight: '800' }]}>
              ₹{(booking?.amountPaid || 1999).toLocaleString()}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Assigned Healthcare Specialist */}
          <View style={styles.specialistRow}>
            <View style={styles.specialistAvatar}>
              <Ionicons name="medkit" size={20} color={AppColors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.specialistLabel}>Assigned Healthcare Partner</Text>
              <Text style={styles.specialistName}>{booking?.partnerName || 'Dr. Rajesh Sharma'}</Text>
              <Text style={styles.specialistEta}>⚡ {booking?.partnerEta || '12 Mins away'}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={styles.trackBtn}
          onPress={() => navigation.navigate('Tracking', { bookingId })}
          activeOpacity={0.85}
        >
          <Ionicons name="navigate" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.trackBtnText}>Track Appointment Live</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('MainTabs')}
          activeOpacity={0.85}
        >
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 24,
    alignItems: 'center',
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  confirmedTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 6,
  },
  confirmedSubtitle: {
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginBottom: 16,
  },
  idBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7EBD4',
    marginBottom: 24,
  },
  idBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  card: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 24,
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: AppColors.textMedium,
  },
  val: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  specialistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  specialistAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  specialistLabel: {
    fontSize: 10,
    color: AppColors.textLight,
  },
  specialistName: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  specialistEta: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.primary,
  },
  trackBtn: {
    width: '100%',
    height: 52,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 26,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: AppColors.primaryDark,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  trackBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  homeBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  homeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textMedium,
  },
});
