import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppColors } from '../../constants/colors';
import { useBooking } from '../../context/BookingContext';

export const BookingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { bookings, activeBooking } = useBooking();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Appointments</Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          activeBooking ? (
            <View style={styles.activeSection}>
              <View style={styles.activeHeaderRow}>
                <View style={styles.livePulseDot} />
                <Text style={styles.activeSectionTitle}>Active Ongoing Service</Text>
              </View>

              <View style={styles.activeCard}>
                <View style={styles.cardTopRow}>
                  <Image source={activeBooking.serviceImage} style={styles.activeImage} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.bookingId}>Booking ID: #{activeBooking.id}</Text>
                    <Text style={styles.activeServiceName}>{activeBooking.serviceName}</Text>
                    <Text style={styles.activePackage}>{activeBooking.packageTitle || 'Standard'}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{activeBooking.status}</Text>
                  </View>
                </View>

                {/* Assigned Specialist Details */}
                <View style={styles.partnerRow}>
                  <View style={styles.partnerInfo}>
                    <Text style={styles.partnerLabel}>Assigned Specialist</Text>
                    <Text style={styles.partnerName}>{activeBooking.partnerName}</Text>
                    <Text style={styles.partnerEta}>⚡ {activeBooking.partnerEta}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.trackBtn}
                    onPress={() => navigation.navigate('Tracking', { bookingId: activeBooking.id })}
                  >
                    <Ionicons name="navigate" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
                    <Text style={styles.trackBtnText}>Track</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.historyHeading}>Booking History</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={styles.historyCard}>
            <Image source={item.serviceImage} style={styles.historyImage} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={styles.historyTopRow}>
                <Text style={styles.historyId}>#{item.id}</Text>
                <Text style={styles.historyPrice}>₹{item.amountPaid.toLocaleString()}</Text>
              </View>
              <Text style={styles.historyServiceName}>{item.serviceName}</Text>
              <Text style={styles.historyDate}>
                Scheduled: {new Date(item.scheduledDate).toLocaleDateString()} at {item.scheduledTime}
              </Text>
              <View style={styles.historyBottomRow}>
                <Text style={styles.historyPayment}>Paid via {item.paymentMethod}</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Confirmation', { bookingId: item.id })}
                >
                  <Text style={styles.viewDetailsText}>View Receipt →</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  activeSection: {
    marginBottom: 20,
  },
  activeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  livePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  activeSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activeCard: {
    backgroundColor: '#E8F7ED',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#C7EBD4',
    padding: 16,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  activeImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  bookingId: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  activeServiceName: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  activePackage: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  statusBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  partnerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerLabel: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  partnerName: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  partnerEta: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primary,
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  trackBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  historyHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginTop: 20,
    marginBottom: 12,
  },
  historyCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 12,
  },
  historyImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  historyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyId: {
    fontSize: 11,
    fontWeight: '600',
    color: AppColors.textLight,
  },
  historyPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  historyServiceName: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
    marginVertical: 2,
  },
  historyDate: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  historyBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  historyPayment: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primary,
  },
});
