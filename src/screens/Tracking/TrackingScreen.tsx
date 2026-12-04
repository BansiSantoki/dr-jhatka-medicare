import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useBooking } from '../../context/BookingContext';

type TrackingRouteProp = RouteProp<RootStackParamList, 'Tracking'>;

export const TrackingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<TrackingRouteProp>();
  const { getBookingById } = useBooking();

  const bookingId = route.params?.bookingId || 'DJM-0145';
  const booking = getBookingById(bookingId);

  const handleCallPartner = () => {
    Linking.openURL('tel:+919876512340');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Live Specialist Tracking" showBack onBack={() => navigation.goBack()} />

      {/* Map View Simulated Card */}
      <View style={styles.mapContainer}>
        <Image source={AppAssets.mapTracking} style={styles.mapImage} resizeMode="cover" />

        {/* Overlay ETA Badge */}
        <View style={styles.etaBadge}>
          <Ionicons name="time" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.etaText}>Arriving in 12 Mins • Lucknow</Text>
        </View>
      </View>

      {/* Specialist Details Bottom Card */}
      <View style={styles.specialistCard}>
        <View style={styles.partnerTop}>
          <Image source={AppAssets.partnerAvatar} style={styles.partnerAvatar} />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.partnerName}>{booking?.partnerName || 'Dr. Rajesh Sharma'}</Text>
            <Text style={styles.partnerRole}>{booking?.partnerRole || 'Senior Physiotherapist'}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={styles.ratingText}>4.9 (480+ visits)</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.callCircle} onPress={handleCallPartner}>
            <Ionicons name="call" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* Milestone Steps */}
        <View style={styles.timeline}>
          <View style={styles.timelineItem}>
            <Ionicons name="checkmark-circle" size={18} color={AppColors.success} />
            <Text style={styles.timelineText}>Booking Accepted & Specialist Assigned</Text>
          </View>
          <View style={styles.timelineLine} />
          <View style={styles.timelineItem}>
            <Ionicons name="radio-button-on" size={18} color={AppColors.primary} />
            <Text style={[styles.timelineText, { fontWeight: '700', color: AppColors.primaryDark }]}>
              Specialist On the Way (Gomti Nagar Route)
            </Text>
          </View>
          <View style={styles.timelineLine} />
          <View style={styles.timelineItem}>
            <Ionicons name="radio-button-off" size={18} color={AppColors.textLight} />
            <Text style={[styles.timelineText, { color: AppColors.textLight }]}>
              Arrival & Health Consultation at Home
            </Text>
          </View>
        </View>

        {/* Direct Helpline */}
        <View style={styles.helplineNotice}>
          <Text style={styles.helplineText}>
            Need immediate coordination? Call Lucknow HQ Helpline: +91 80050 12345
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  etaBadge: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  etaText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  specialistCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  partnerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partnerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8F7ED',
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  partnerRole: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  callCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },
  timeline: {
    gap: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timelineLine: {
    width: 2,
    height: 14,
    backgroundColor: '#C7EBD4',
    marginLeft: 8,
  },
  timelineText: {
    fontSize: 13,
    color: AppColors.textDark,
  },
  helplineNotice: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 10,
    marginTop: 14,
  },
  helplineText: {
    fontSize: 11,
    color: '#EF4444',
    textAlign: 'center',
    fontWeight: '600',
  },
});
