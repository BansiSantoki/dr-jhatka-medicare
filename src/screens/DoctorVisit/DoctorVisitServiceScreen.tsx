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

export const DoctorVisitServiceScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addBooking } = useBooking();

  const [selectedOption, setSelectedOption] = useState<number>(0);
  const [patientName, setPatientName] = useState<string>('Ramesh Sharma');
  const [patientPhone, setPatientPhone] = useState<string>('9876543210');
  const [patientAge, setPatientAge] = useState<string>('48');
  const [gender, setGender] = useState<string>('Male');
  const [symptoms, setSymptoms] = useState<string>('Fever, cough & body ache since 2 days');
  const [address, setAddress] = useState<string>('Flat 402, Sunshine Heights, Gomti Nagar, Lucknow');
  const [timeSlot, setTimeSlot] = useState<string>('Morning (09:00 AM - 12:00 PM)');

  const options = [
    {
      title: 'General Physician Visit',
      tagline: 'MBBS / Senior Resident',
      price: 999,
      originalPrice: 1299,
      badge: 'MOST POPULAR',
      features: [
        'Complete physical checkup & history evaluation',
        'Vitals check: BP, Pulse, SpO2, Blood Sugar & Temp',
        'Digital prescription on app + WhatsApp slip',
        'Guidance on diet, precautions & sample lab tests',
      ],
    },
    {
      title: 'Specialist / MD Visit',
      tagline: 'MD General Medicine / Diabetology',
      price: 1499,
      originalPrice: 1899,
      badge: 'EXPERT CARE',
      features: [
        'Detailed 40-50 min unhurried consultation',
        'Specialized management for Diabetes & Hypertension',
        'Comprehensive medicine review & optimization',
        '7-day free WhatsApp follow-up support',
      ],
    },
    {
      title: 'Urgent / Emergency Visit',
      tagline: 'Rapid 30-45 min Doorstep Dispatch',
      price: 1799,
      originalPrice: 2199,
      badge: 'PRIORITY DISPATCH',
      features: [
        'Priority doctor allocation in Lucknow & nearby',
        'Emergency bedside stabilization & oxygen check',
        'Immediate hospital transfer referral if required',
      ],
    },
  ];

  const handleBookNow = async () => {
    if (!patientName.trim() || !patientPhone.trim() || !address.trim()) {
      Alert.alert('Required Fields', 'Please fill in patient name, phone and address.');
      return;
    }

    const currentOption = options[selectedOption];
    const newBooking: BookingModel = {
      id: `DJM-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceName: 'Doctor Visit at Home',
      serviceImage: AppAssets.doctorVisitAtHome,
      packageTitle: currentOption.title,
      quantity: 1,
      amountPaid: currentOption.price,
      bookingDate: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledTime: timeSlot,
      patientName,
      patientAge,
      patientGender: gender,
      patientPhone: patientPhone.startsWith('+91') ? patientPhone : `+91 ${patientPhone}`,
      address,
      city: 'Lucknow',
      paymentMethod: 'UPI / Online',
      status: 'Partner Assigned',
      partnerName: 'Dr. Vivek Saxena (MD)',
      partnerPhone: '+91 80050 12345',
      partnerRole: 'Senior Visiting Physician',
      partnerEta: '35 Mins away',
    };

    await addBooking(newBooking);
    navigation.navigate('Confirmation', { bookingId: newBooking.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Doctor Visit at Home" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Card */}
        <View style={styles.heroCard}>
          <Image source={AppAssets.doctorVisitAtHome} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTag}>VERIFIED MBBS / MD DOCTORS</Text>
            <Text style={styles.heroTitle}>Doctor Consultation at Home</Text>
            <Text style={styles.heroSubtitle}>Thorough examination & instant digital prescription</Text>
          </View>
        </View>

        {/* Consultation Options */}
        <Text style={styles.sectionHeading}>Choose Consultation Type</Text>
        {options.map((opt, index) => {
          const isSelected = selectedOption === index;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.optionCard, isSelected && styles.optionCardSelected]}
              onPress={() => setSelectedOption(index)}
              activeOpacity={0.88}
            >
              <View style={styles.optionHeader}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.optionTitle}>{opt.title}</Text>
                    {opt.badge && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{opt.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.optionTagline}>{opt.tagline}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.optionPrice}>₹{opt.price}</Text>
                  <Text style={styles.optionOrigPrice}>₹{opt.originalPrice}</Text>
                </View>
              </View>

              <View style={styles.featuresList}>
                {opt.features.map((feat, fIndex) => (
                  <View key={fIndex} style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={14} color={AppColors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.featureText}>{feat}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Patient Details Form */}
        <Text style={styles.sectionHeading}>Patient Details</Text>
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput style={styles.input} value={patientName} onChangeText={setPatientName} />

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput style={styles.input} value={patientAge} onChangeText={setPatientAge} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.genderRow}>
                {['Male', 'Female'].map(g => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderBtn, gender === g && styles.genderBtnActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.genderBtnText, gender === g && styles.genderBtnTextActive]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.inputLabel}>Phone Number</Text>
          <TextInput style={styles.input} value={patientPhone} onChangeText={setPatientPhone} keyboardType="phone-pad" />

          <Text style={styles.inputLabel}>Symptoms / Health Concern</Text>
          <TextInput style={styles.input} value={symptoms} onChangeText={setSymptoms} />

          <Text style={styles.inputLabel}>Home Address in Lucknow</Text>
          <TextInput style={[styles.input, { height: 60 }]} value={address} onChangeText={setAddress} multiline />
        </View>
      </ScrollView>

      {/* Bottom Sticky Checkout */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPriceLabel}>Total Consultation Fee</Text>
          <Text style={styles.bottomPrice}>₹{options[selectedOption].price}</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={handleBookNow}>
          <Text style={styles.bookBtnText}>Book Doctor Visit →</Text>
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
    backgroundColor: 'rgba(0, 40, 20, 0.5)',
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
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  optionCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  optionTagline: {
    fontSize: 12,
    color: AppColors.primary,
    marginTop: 2,
    fontWeight: '600',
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
  optionPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  optionOrigPrice: {
    fontSize: 12,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
  },
  featuresList: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    gap: 4,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  formCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textMedium,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  genderBtnActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  genderBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textDark,
  },
  genderBtnTextActive: {
    color: '#FFFFFF',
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
