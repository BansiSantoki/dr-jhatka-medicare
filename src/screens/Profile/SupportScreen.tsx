import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';

export const SupportScreen: React.FC = () => {
  const navigation = useNavigation();

  const handleCall = () => {
    Linking.openURL('tel:+918005012345');
  };

  const handleWhatsApp = () => {
    Linking.openURL('https://wa.me/918005012345');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="24x7 Help & Support" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroBox}>
          <Ionicons name="headset" size={44} color={AppColors.primary} />
          <Text style={styles.heroTitle}>How can we assist you?</Text>
          <Text style={styles.heroSubtitle}>
            Our medical emergency coordination team in Lucknow is available 24 hours a day, 7 days a week.
          </Text>
        </View>

        <TouchableOpacity style={styles.contactCard} onPress={handleCall} activeOpacity={0.88}>
          <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2' }]}>
            <Ionicons name="call" size={24} color="#EF4444" />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.contactLabel}>24x7 Emergency Ambulance & Doctor Helpline</Text>
            <Text style={styles.contactVal}>+91 80050 12345</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={handleWhatsApp} activeOpacity={0.88}>
          <View style={[styles.iconCircle, { backgroundColor: '#DCFCE7' }]}>
            <Ionicons name="logo-whatsapp" size={24} color="#16A34A" />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.contactLabel}>WhatsApp Patient Support</Text>
            <Text style={styles.contactVal}>Chat with Clinical Care Manager</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={AppColors.textLight} />
        </TouchableOpacity>

        <View style={styles.hqCard}>
          <Text style={styles.hqTitle}>Lucknow Headquarters</Text>
          <Text style={styles.hqAddress}>
            Dr Jhatka Medicare Pvt Ltd.{'\n'}
            Hub 1: Vibhuti Khand, Gomti Nagar, Lucknow, UP 226010{'\n'}
            Hub 2: Kanpur Road, Alambagh, Lucknow, UP 226005
          </Text>
          <Text style={styles.hqEmail}>Email: support@drjhatkamedicare.com</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 16 },
  heroBox: { alignItems: 'center', marginVertical: 20 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: AppColors.textDark, marginTop: 12 },
  heroSubtitle: { fontSize: 13, color: AppColors.textMedium, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  iconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  contactLabel: { fontSize: 12, color: AppColors.textLight },
  contactVal: { fontSize: 15, fontWeight: '700', color: AppColors.textDark, marginTop: 2 },
  hqCard: { backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, marginTop: 12 },
  hqTitle: { fontSize: 14, fontWeight: '800', color: AppColors.primaryDark, marginBottom: 6 },
  hqAddress: { fontSize: 12, color: AppColors.textMedium, lineHeight: 18, marginBottom: 8 },
  hqEmail: { fontSize: 12, fontWeight: '700', color: AppColors.primary },
});
