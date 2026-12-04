import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useBooking } from '../../context/BookingContext';
import { BookingModel } from '../../types/models';

export const IcuAtHomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addBooking } = useBooking();

  const [selectedTier, setSelectedTier] = useState<number>(1); // Critical Care default
  const [patientName, setPatientName] = useState<string>('Aditya Dodiya');
  const [patientAge, setPatientAge] = useState<string>('68');
  const [phone, setPhone] = useState<string>('+91 98765 43210');
  const [address, setAddress] = useState<string>('B-402, Shivalik Heights, SG Highway, Lucknow');
  const [diagnosis, setDiagnosis] = useState<string>('Post-stroke recovery, tracheostomy care');

  const tiers = [
    {
      title: 'Basic ICU Care',
      price: 1999,
      unit: '/ day',
      subtitle: 'Vital monitoring, oxygen support & daily tele-ICU',
      features: [
        '5-Parameter cardiac monitor',
        'Oxygen cylinder / concentrator support',
        '12h Dedicated nurse shift',
        'Daily intensivist tele-rounds',
      ],
    },
    {
      title: 'Critical Care',
      price: 3499,
      unit: '/ day',
      subtitle: 'Full critical nursing, infusion pumps & doctor supervision',
      features: [
        'Motorized 5-function hospital bed & air mattress',
        '24x7 ICU certified nursing caregiver',
        'Emergency medication & suction apparatus',
        'Senior doctor home assessment rounds',
      ],
    },
    {
      title: 'Advanced Life Support ICU',
      price: 4999,
      unit: '/ day',
      subtitle: 'Ventilator/BiPAP setup with senior intensivist oversight',
      features: [
        'Invasive / Non-Invasive Ventilator machine',
        'Dual syringe & infusion pump station',
        'Dedicated BSc Critical Care Nurse (24h)',
        'Bi-weekly blood gas (ABG) & electrolyte tests',
      ],
    },
  ];

  const handleBookIcu = async () => {
    if (!patientName.trim() || !address.trim() || !diagnosis.trim()) {
      Alert.alert('Required Fields', 'Please fill in patient name, address and clinical diagnosis.');
      return;
    }

    const currentTier = tiers[selectedTier];
    const newBooking: BookingModel = {
      id: `ICU-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceName: 'ICU at Home Setup',
      serviceImage: AppAssets.icuAtHome,
      packageTitle: `${currentTier.title} (${currentTier.unit})`,
      quantity: 1,
      amountPaid: currentTier.price,
      bookingDate: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledTime: 'Same Day Biomedical Installation',
      patientName,
      patientAge,
      patientGender: 'Male',
      patientPhone: phone,
      address,
      city: 'Lucknow',
      paymentMethod: 'Advance Online / NEFT',
      status: 'Partner Assigned',
      partnerName: 'Dr. Alok Verma & ICU Nurse Team',
      partnerPhone: '+91 80050 12345',
      partnerRole: 'Lead Intensivist & Biomedical Engineer',
      partnerEta: 'Installation in 2 Hours',
    };

    await addBooking(newBooking);
    navigation.navigate('Confirmation', { bookingId: newBooking.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="ICU at Home" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Image source={AppAssets.icuAtHome} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTag}>HOSPITAL LEVEL CRITICAL CARE AT HOME</Text>
            <Text style={styles.heroTitle}>Comprehensive ICU Setup</Text>
            <Text style={styles.heroSubtitle}>24x7 ICU Nurse, Ventilator, Monitor & Doctor Supervision</Text>
          </View>
        </View>

        {/* Care Tiers */}
        <Text style={styles.sectionHeading}>Select ICU Care Tier</Text>
        {tiers.map((tier, index) => {
          const isSelected = selectedTier === index;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.tierCard, isSelected && styles.tierCardSelected]}
              onPress={() => setSelectedTier(index)}
              activeOpacity={0.88}
            >
              <View style={styles.tierHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tierTitle}>{tier.title}</Text>
                  <Text style={styles.tierSubtitle}>{tier.subtitle}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.tierPrice}>₹{tier.price}</Text>
                  <Text style={styles.tierUnit}>{tier.unit}</Text>
                </View>
              </View>

              <View style={styles.tierFeatures}>
                {tier.features.map((f, fIdx) => (
                  <View key={fIdx} style={styles.featureRow}>
                    <Ionicons name="shield-checkmark" size={14} color={AppColors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Clinical & Patient Form */}
        <Text style={styles.sectionHeading}>Patient & Clinical Information</Text>
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Patient Full Name</Text>
          <TextInput style={styles.input} value={patientName} onChangeText={setPatientName} />

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput style={styles.input} value={patientAge} onChangeText={setPatientAge} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Contact Phone</Text>
              <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            </View>
          </View>

          <Text style={styles.inputLabel}>Clinical Diagnosis / Hospital Discharge Summary</Text>
          <TextInput style={[styles.input, { height: 60 }]} value={diagnosis} onChangeText={setDiagnosis} multiline />

          <Text style={styles.inputLabel}>Installation Address in Lucknow</Text>
          <TextInput style={[styles.input, { height: 60 }]} value={address} onChangeText={setAddress} multiline />
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPriceLabel}>Daily Package Rate</Text>
          <Text style={styles.bottomPrice}>₹{tiers[selectedTier].price}/day</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={handleBookIcu}>
          <Text style={styles.bookBtnText}>Book ICU Setup →</Text>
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
  heroCard: {
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#005B32',
    marginBottom: 20,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  heroOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 40, 20, 0.55)',
    padding: 16,
    justifyContent: 'center',
  },
  heroTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E8F7ED',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#F1F5F9',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 10,
  },
  tierCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  tierCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tierTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  tierSubtitle: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  tierPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  tierUnit: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  tierFeatures: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    gap: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  formCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textMedium,
    marginBottom: 4,
    marginTop: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 8,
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
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  bookBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
  },
  bookBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
