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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useBooking } from '../../context/BookingContext';
import { BookingModel } from '../../types/models';

type AmbulanceRouteProp = RouteProp<RootStackParamList, 'AmbulanceService'>;

export const AmbulanceServiceScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<AmbulanceRouteProp>();
  const { addBooking } = useBooking();

  const initialCat = route.params?.initialCategory;
  const [selectedTypeIndex, setSelectedTypeIndex] = useState<number>(
    initialCat === 'Oxygen Ambulance' ? 1 : 0
  );
  const [distanceKm, setDistanceKm] = useState<number>(5.0);
  const [pickupAddress, setPickupAddress] = useState<string>('Gomti Nagar, Lucknow');
  const [dropAddress, setDropAddress] = useState<string>('Apollo Hospital / SGPGI Lucknow');
  const [patientName, setPatientName] = useState<string>('Aditya Dodiya');
  const [phone, setPhone] = useState<string>('+91 98765 43210');
  const [reqOxygen, setReqOxygen] = useState<boolean>(true);
  const [reqStretcher, setReqStretcher] = useState<boolean>(true);

  const ambulanceTypes = [
    {
      title: 'Normal Ambulance',
      basePrice: 1199,
      perKm: 25,
      tag: 'Standard Transfer',
      desc: 'Basic life support with foldable stretcher & first-aid essentials.',
      eta: '10-15 Mins',
      image: AppAssets.ambulanceService,
    },
    {
      title: 'Oxygen Ambulance',
      basePrice: 1699,
      perKm: 35,
      tag: 'Continuous O2 Flow',
      desc: 'High-flow oxygen cylinders, pulse oximeter & paramedic support.',
      eta: '12-18 Mins',
      image: AppAssets.oxygenAmbulance,
    },
    {
      title: 'Dead Body / Mortuary',
      basePrice: 1799,
      perKm: 35,
      tag: 'Dignified Transit',
      desc: 'Respectful deceased body transit with optional stainless freezer box.',
      eta: '15-20 Mins',
      image: AppAssets.ambulanceService,
    },
  ];

  const currentType = ambulanceTypes[selectedTypeIndex];
  const calculatedTotal = currentType.basePrice + Math.max(0, distanceKm - 3) * currentType.perKm;

  const handleBookAmbulance = async () => {
    if (!pickupAddress.trim() || !dropAddress.trim() || !patientName.trim()) {
      Alert.alert('Incomplete Details', 'Please provide pickup, drop location and patient name.');
      return;
    }

    const newBooking: BookingModel = {
      id: `AMB-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceName: currentType.title,
      serviceImage: currentType.image,
      packageTitle: `${distanceKm} km Transfer (${currentType.tag})`,
      quantity: 1,
      amountPaid: calculatedTotal,
      bookingDate: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledTime: 'Immediate Dispatch (10-15 mins)',
      patientName,
      patientAge: '28',
      patientGender: 'Male',
      patientPhone: phone,
      address: `Pickup: ${pickupAddress} -> Drop: ${dropAddress}`,
      city: 'Lucknow',
      paymentMethod: 'Cash / UPI to Driver',
      status: 'On the Way',
      partnerName: 'EMT Driver: Sandeep Verma',
      partnerPhone: '+91 80050 12345',
      partnerRole: 'Certified Emergency Paramedic',
      partnerEta: '10 Mins away',
    };

    await addBooking(newBooking);
    navigation.navigate('Confirmation', { bookingId: newBooking.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="24x7 Ambulance Dispatch" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Emergency Alert Banner */}
        <View style={styles.alertBanner}>
          <Ionicons name="flash" size={20} color="#EF4444" style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTitle}>24x7 Emergency Rapid Response in Lucknow</Text>
            <Text style={styles.alertSubtitle}>Ambulance reaches in 10-15 mins with live GPS tracking.</Text>
          </View>
        </View>

        {/* Ambulance Types */}
        <Text style={styles.sectionHeading}>Select Ambulance Category</Text>
        {ambulanceTypes.map((type, index) => {
          const isSelected = selectedTypeIndex === index;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.typeCard, isSelected && styles.typeCardSelected]}
              onPress={() => setSelectedTypeIndex(index)}
              activeOpacity={0.88}
            >
              <Image source={type.image} style={styles.typeImage} />
              <View style={styles.typeInfo}>
                <View style={styles.typeHeader}>
                  <Text style={styles.typeTitle}>{type.title}</Text>
                  <View style={styles.typeTag}>
                    <Text style={styles.typeTagText}>{type.tag}</Text>
                  </View>
                </View>
                <Text style={styles.typeDesc}>{type.desc}</Text>
                <View style={styles.typeMeta}>
                  <Text style={styles.typeEta}>⚡ ETA: {type.eta}</Text>
                  <Text style={styles.typeBasePrice}>Base: ₹{type.basePrice}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Route Details */}
        <Text style={styles.sectionHeading}>Pickup & Drop Location</Text>
        <View style={styles.routeCard}>
          <View style={styles.routeInputRow}>
            <Ionicons name="radio-button-on" size={18} color="#10B981" style={{ marginRight: 10 }} />
            <TextInput
              style={styles.routeInput}
              value={pickupAddress}
              onChangeText={setPickupAddress}
              placeholder="Enter Pickup Location"
            />
          </View>
          <View style={styles.routeDivider} />
          <View style={styles.routeInputRow}>
            <Ionicons name="location" size={18} color="#EF4444" style={{ marginRight: 10 }} />
            <TextInput
              style={styles.routeInput}
              value={dropAddress}
              onChangeText={setDropAddress}
              placeholder="Enter Drop Hospital / Address"
            />
          </View>
        </View>

        {/* Distance Slider/Selector */}
        <View style={styles.distanceCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.distLabel}>Approximate Distance:</Text>
            <Text style={styles.distValue}>{distanceKm} km</Text>
          </View>
          <View style={styles.distBtnsRow}>
            {[3, 5, 10, 15, 25].map(d => (
              <TouchableOpacity
                key={d}
                style={[styles.distBtn, distanceKm === d && styles.distBtnActive]}
                onPress={() => setDistanceKm(d)}
              >
                <Text style={[styles.distBtnText, distanceKm === d && styles.distBtnTextActive]}>
                  {d} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Patient Details */}
        <Text style={styles.sectionHeading}>Patient Contact Information</Text>
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Patient Name</Text>
          <TextInput style={styles.input} value={patientName} onChangeText={setPatientName} />

          <Text style={styles.inputLabel}>Contact Phone</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          {/* Quick Equipment Toggles */}
          <View style={styles.checkRow}>
            <TouchableOpacity
              style={[styles.checkBtn, reqOxygen && styles.checkBtnActive]}
              onPress={() => setReqOxygen(!reqOxygen)}
            >
              <Ionicons
                name={reqOxygen ? 'checkbox' : 'square-outline'}
                size={20}
                color={reqOxygen ? AppColors.primary : AppColors.textLight}
              />
              <Text style={styles.checkText}>Oxygen Mask Required</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, reqStretcher && styles.checkBtnActive]}
              onPress={() => setReqStretcher(!reqStretcher)}
            >
              <Ionicons
                name={reqStretcher ? 'checkbox' : 'square-outline'}
                size={20}
                color={reqStretcher ? AppColors.primary : AppColors.textLight}
              />
              <Text style={styles.checkText}>Stretcher Needed</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPriceLabel}>Estimated Fare</Text>
          <Text style={styles.bottomPrice}>₹{calculatedTotal}</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={handleBookAmbulance}>
          <Text style={styles.bookBtnText}>Book Ambulance Now →</Text>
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
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#EF4444',
  },
  alertSubtitle: {
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 10,
    marginTop: 8,
  },
  typeCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
  },
  typeCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  typeImage: {
    width: 70,
    height: 70,
    borderRadius: 10,
  },
  typeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  typeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  typeTag: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: AppColors.primary,
  },
  typeDesc: {
    fontSize: 11,
    color: AppColors.textMedium,
    marginVertical: 4,
  },
  typeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeEta: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
  },
  typeBasePrice: {
    fontSize: 12,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  routeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 12,
  },
  routeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeInput: {
    flex: 1,
    fontSize: 14,
    color: AppColors.textDark,
    paddingVertical: 6,
  },
  routeDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
    marginLeft: 28,
  },
  distanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 12,
  },
  distLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  distValue: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  distBtnsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  distBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  distBtnActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  distBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textMedium,
  },
  distBtnTextActive: {
    color: '#FFFFFF',
  },
  formCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textMedium,
    marginBottom: 4,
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
  checkRow: {
    marginTop: 6,
    gap: 8,
  },
  checkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkBtnActive: {},
  checkText: {
    fontSize: 13,
    color: AppColors.textDark,
    fontWeight: '600',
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
    backgroundColor: '#EF4444',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  bookBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
