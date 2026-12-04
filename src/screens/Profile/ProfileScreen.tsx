import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useHealthCard } from '../../context/HealthCardContext';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, logout } = useAuth();
  const { healthCard } = useHealthCard();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out of Dr Jhatka Medicare?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.replace('Login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <Image source={AppAssets.userAvatar} style={styles.avatar} resizeMode="contain" />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name || 'Aditya Dodiya'}</Text>
            <Text style={styles.userContact}>{user.phone || user.email || '+91 98765 43210'}</Text>
            <View style={styles.cityRow}>
              <Ionicons name="location" size={13} color={AppColors.primary} />
              <Text style={styles.cityText}>{user.city || 'Lucknow'}, Uttar Pradesh</Text>
            </View>
          </View>
        </View>

        {/* Digital Health Card Quick Banner */}
        <TouchableOpacity
          style={styles.healthCardBanner}
          onPress={() => navigation.navigate('HealthCard')}
          activeOpacity={0.88}
        >
          <View style={styles.cardBannerContent}>
            <View style={styles.cardIdBadge}>
              <Text style={styles.cardIdText}>{healthCard.patientId}</Text>
            </View>
            <Text style={styles.cardBannerTitle}>Dr Jhatka Free Health Card</Text>
            <Text style={styles.cardBannerSubtitle}>
              {healthCard.familyMembers.length} Family Members Covered • Lifetime Free Benefits
            </Text>
            <View style={styles.cardActionRow}>
              <Text style={styles.viewCardText}>View Digital Card →</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Profile Options List */}
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Healthcare Management</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('FamilyMembers')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#E8F7ED' }]}>
              <Ionicons name="people" size={20} color={AppColors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.menuTitle}>My Family Members</Text>
              <Text style={styles.menuSubtitle}>
                {healthCard.familyMembers.length} Members Added
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('HealthRecords')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#EBF5FF' }]}>
              <Ionicons name="document-text" size={20} color="#3B82F6" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.menuTitle}>Health Records & Lab Reports</Text>
              <Text style={styles.menuSubtitle}>
                {healthCard.healthRecords.length} Saved Records
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Prescriptions')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="medkit" size={20} color="#F59E0B" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.menuTitle}>Prescriptions & Advice</Text>
              <Text style={styles.menuSubtitle}>Digital doctor prescriptions</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('PaymentHistory')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="card" size={20} color="#8B5CF6" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.menuTitle}>Payment History</Text>
              <Text style={styles.menuSubtitle}>Invoices & transaction receipts</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Support & Legal</Text>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Support')}>
            <View style={[styles.menuIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="headset" size={20} color="#EF4444" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.menuTitle}>24x7 Helpline & Support</Text>
              <Text style={styles.menuSubtitle}>+91 80050 12345 (Lucknow HQ)</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={[styles.menuIconCircle, { backgroundColor: '#F1F5F9' }]}>
              <Ionicons name="log-out" size={20} color="#64748B" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.menuTitle, { color: '#EF4444' }]}>Logout</Text>
              <Text style={styles.menuSubtitle}>Sign out from this device</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAF9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E2F5EC',
  },
  userInfo: {
    flex: 1,
    marginLeft: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  userContact: {
    fontSize: 13,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  cityText: {
    fontSize: 12,
    color: AppColors.primary,
    fontWeight: '600',
  },
  healthCardBanner: {
    backgroundColor: '#005B32',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#005B32',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cardBannerContent: {},
  cardIdBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 8,
  },
  cardIdText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#005B32',
  },
  cardBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardBannerSubtitle: {
    fontSize: 12,
    color: '#E8F7ED',
    marginBottom: 10,
  },
  cardActionRow: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  viewCardText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#005B32',
  },
  menuSection: {
    marginBottom: 20,
  },
  menuSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  menuIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  menuSubtitle: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
});
