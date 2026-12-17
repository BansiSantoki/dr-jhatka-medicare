import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'    ;
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { RootStackParamList } from '../navigation/types';
import { CartItemModel } from '../types/models';
import { formatDayNum, formatShortDay } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Booking'>;

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
  '06:00 PM',
];

const GENDERS = ['Male', 'Female', 'Other'] as const;

export const BookingScreen: React.FC<Props> = ({ navigation, route }) => {
  const { service, selectedPackage } = route.params;
  const { user, healthCard, selectedCity, showToast } = useApp();

  const dates = useMemo(() => {
    const arr: Date[] = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, []);

  const [selectedDateIdx, setSelectedDateIdx] = useState(1);
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [patientName, setPatientName] = useState(
    user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient'
  );
  const [patientAge, setPatientAge] = useState(String(user.age ?? healthCard.age ?? 28));
  const [selectedGender, setSelectedGender] = useState<string>(
    user.gender || healthCard.gender || 'Male'
  );
  const { phone: patientPhone, setPhone: setPatientPhone } = useProfilePhoneField();
  const [address, setAddress] = useState(
    user.address || healthCard.address || 'Lucknow, Uttar Pradesh'
  );

  const activePrice = selectedPackage ? selectedPackage.price : service.basePrice;

  const onContinue = () => {
    const cleanPhone = patientPhone.replace(/\D/g, '');
    if (!patientName.trim() || !patientAge.trim() || cleanPhone.length < 10 || !address.trim()) {
      showToast('Please enter valid patient name, age, 10-digit phone and address.', {
        backgroundColor: AppColors.error,
      });
      return;
    }

    const chosenDate = dates[selectedDateIdx] ?? dates[1];
    const cartItem: CartItemModel = {
      id: `book_${service.id}_${Date.now()}`,
      service,
      selectedPackage: selectedPackage ?? null,
      quantity: 1,
      appointmentDate: chosenDate.toISOString(),
      appointmentTime: selectedTime,
      patientName: patientName.trim(),
    };

    navigation.navigate('Payment', {
      items: [cartItem],
      totalAmount: activePrice,
      appointmentDate: chosenDate.toISOString(),
      appointmentTime: selectedTime,
      patientName: patientName.trim(),
      patientAge: patientAge.trim(),
      patientGender: selectedGender,
      patientPhone: patientPhone.trim(),
      address: address.trim(),
      city: selectedCity,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Book Appointment</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollPad}
          keyboardShouldPersistTaps="handled"
        >
          {/* Selected Service Banner */}
          <View style={styles.serviceBanner}>
            <Image source={service.image} style={styles.serviceThumb} resizeMode="cover" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceName}>{service.name}</Text>
              {selectedPackage && <Text style={styles.pkgName}>{selectedPackage.title}</Text>}
              <Text style={styles.priceText}>₹{Math.round(activePrice)}</Text>
            </View>
          </View>

          <View style={{ height: 22 }} />

          {/* Select Date */}
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateScroll}
          >
            {dates.map((date, idx) => {
              const isSelected = selectedDateIdx === idx;
              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.8}
                  onPress={() => setSelectedDateIdx(idx)}
                  style={[styles.dateCard, isSelected ? styles.dateCardActive : styles.dateCardDefault]}
                >
                  <Text style={[styles.dayName, isSelected && { color: 'rgba(255,255,255,0.75)' }]}>
                    {formatShortDay(date)}
                  </Text>
                  <Text style={[styles.dayNum, isSelected && { color: '#FFFFFF' }]}>
                    {formatDayNum(date)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={{ height: 24 }} />

          {/* Select Time */}
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timeWrap}>
            {TIME_SLOTS.map((time) => {
              const isSelected = selectedTime === time;
              return (
                <TouchableOpacity
                  key={time}
                  activeOpacity={0.8}
                  onPress={() => setSelectedTime(time)}
                  style={[styles.timeChip, isSelected ? styles.timeChipActive : styles.timeChipDefault]}
                >
                  <Text style={[styles.timeText, isSelected && { color: '#FFFFFF', fontFamily: FontFamily.bold }]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ height: 26 }} />

          {/* Patient Details */}
          <Text style={styles.sectionTitle}>Patient Details</Text>
          <Text style={styles.fieldLabel}>Patient Full Name</Text>
          <TextInput
            value={patientName}
            onChangeText={setPatientName}
            placeholder="e.g. Aditya Dodiya"
            placeholderTextColor={AppColors.textLight}
            style={styles.input}
          />

          <View style={styles.rowInputs}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.fieldLabel}>Age</Text>
              <TextInput
                value={patientAge}
                onChangeText={setPatientAge}
                placeholder="28"
                keyboardType="number-pad"
                placeholderTextColor={AppColors.textLight}
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.genderRow}>
                {GENDERS.map((g) => {
                  const active = selectedGender === g;
                  return (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setSelectedGender(g)}
                      style={[styles.genderPill, active && styles.genderPillActive]}
                    >
                      <Text style={[styles.genderText, active && styles.genderTextActive]}>
                        {g}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Contact Phone</Text>
          <TextInput
            value={patientPhone}
            onChangeText={setPatientPhone}
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            placeholderTextColor={AppColors.textLight}
            style={styles.input}
          />

          <View style={{ height: 14 }} />

          {/* Service Address */}
          <Text style={styles.sectionTitle}>Service Address</Text>
          <Text style={styles.fieldLabel}>House / Flat, Society, Landmark</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="B-402, Shivalik Heights, SG Highway"
            multiline
            numberOfLines={2}
            placeholderTextColor={AppColors.textLight}
            style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
          />
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity activeOpacity={0.85} onPress={onContinue} style={styles.continueBtn}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    paddingVertical: 12,
  },
  serviceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  serviceThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  serviceName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  pkgName: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  priceText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 14,
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginBottom: 12,
  },
  dateScroll: {
    paddingVertical: 2,
  },
  dateCard: {
    width: 54,
    height: 75,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  dateCardActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  dateCardDefault: {
    backgroundColor: AppColors.mintBackground,
    borderColor: AppColors.mintBorder,
  },
  dayName: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  dayNum: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: AppColors.textDark,
    marginTop: 4,
  },
  timeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
  },
  timeChipActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  timeChipDefault: {
    backgroundColor: AppColors.mintBackground,
    borderColor: AppColors.mintBorder,
  },
  timeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.textDark,
  },
  fieldLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
    marginBottom: 6,
  },
  input: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 12,
  },
  rowInputs: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  genderRow: {
    flexDirection: 'row',
    backgroundColor: AppColors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 4,
    height: 48,
    alignItems: 'center',
  },
  genderPill: {
    flex: 1,
    height: '100%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderPillActive: {
    backgroundColor: AppColors.primaryDark,
  },
  genderText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11.5,
    color: AppColors.textMedium,
  },
  genderTextActive: {
    color: '#FFFFFF',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  continueBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
