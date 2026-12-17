import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useRecaptcha } from '../context/RecaptchaContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi } from '../services/bookingsApi';
import { catalogApi } from '../services/catalogApi';
import { BookingModel } from '../types/models';
import { formatDdMmmYyyy } from '../utils/dateUtils';
import { AppIcon } from '../components/AppIcon';

type Props = NativeStackScreenProps<RootStackParamList, 'AmbulanceService'>;

interface AmbulanceTypeItem {
  title: string;
  basePrice: number;
  perKm: number;
  tag: string;
  icon: string;
  desc: string;
  idealFor: string;
  eta: string;
}

const AMBULANCE_TYPES: AmbulanceTypeItem[] = [
  {
    title: 'Normal Ambulance',
    basePrice: 1199,
    perKm: 25,
    tag: 'Standard Transfer',
    icon: 'airport-shuttle',
    desc: 'Basic life support with foldable stretcher & first-aid essentials.',
    idealFor: 'Non-critical transfers, routine admissions & discharge.',
    eta: '10-15 Mins',
  },
  {
    title: 'Oxygen Ambulance',
    basePrice: 1699,
    perKm: 35,
    tag: 'Continuous O2 Flow',
    icon: 'emergency',
    desc: 'High-flow oxygen cylinders, pulse oximeter & paramedic support.',
    idealFor: 'Respiratory distress, asthma, COPD & hypoxia emergencies.',
    eta: '12-18 Mins',
  },
  {
    title: 'Dead Body / Mortuary',
    basePrice: 1799,
    perKm: 35,
    tag: 'Dignified Transit',
    icon: 'local-shipping',
    desc: 'Respectful deceased body transit with optional stainless freezer box.',
    idealFor: 'Hospital to home & intercity deceased body transfer.',
    eta: '15-20 Mins',
  },
  {
    title: 'ICU / Ventilator Ambulance',
    basePrice: 4999,
    perKm: 60,
    tag: 'Advanced Critical Care',
    icon: 'health-and-safety',
    desc: 'Mobile ICU with transport ventilator, multipara monitor & doctor.',
    idealFor: 'Intubated patients, severe trauma, stroke & cardiac shifts.',
    eta: '10-15 Mins',
  },
];

export const AmbulanceServiceScreen: React.FC<Props> = ({ navigation, route }) => {
  const initialCategory = route.params?.initialCategory;
  const initialIndex = initialCategory
    ? Math.max(
        0,
        AMBULANCE_TYPES.findIndex((t) =>
          t.title.toLowerCase().includes(initialCategory.toLowerCase())
        )
      )
    : 0;

  const { user, healthCard, selectedCity, addBooking, markBookingPaid, showToast } = useApp();
  const { requestRecaptchaToken } = useRecaptcha();
  const { startRazorpayCheckout } = useRazorpayCheckout();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const bannerHeight = Math.round(Math.max(260, windowWidth - 32) / (1024 / 455));

  const [ambulanceTypes, setAmbulanceTypes] = useState<AmbulanceTypeItem[]>(AMBULANCE_TYPES);
  const [liveFleetCount, setLiveFleetCount] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const [distanceKm, setDistanceKm] = useState(5);
  const [isImmediate, setIsImmediate] = useState(true);
  const [payOnline, setPayOnline] = useState(false);
  const [scheduleDayOffset, setScheduleDayOffset] = useState(0);
  const [scheduleSlot, setScheduleSlot] = useState('02:00 PM');

  const [pickup, setPickup] = useState(user.address || 'Current Location (Home)');
  const [drop, setDrop] = useState('Apollo Hospital / Civil Hospital');
  const [name, setName] = useState(
    user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient'
  );
  const { phone, setPhone } = useProfilePhoneField();
  const [age, setAge] = useState(String(user.age ?? healthCard.age ?? 28));
  const [gender, setGender] = useState(user.gender || healthCard.gender || 'Male');

  const [reqOxygen, setReqOxygen] = useState(initialIndex === 1 || initialIndex === 3);
  const [reqStretcher, setReqStretcher] = useState(true);
  const [reqDoctor, setReqDoctor] = useState(initialIndex === 3);
  const [reqAc, setReqAc] = useState(true);

  const [emergencySheetVisible, setEmergencySheetVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingBookingIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogApi.getAmbulancePackages().catch(() => []),
      catalogApi.getServicePackages('ambulance').catch(() => []),
      catalogApi.getAmbulances().catch(() => []),
    ]).then(([ambPkgs, svcPkgs, fleet]) => {
      if (!active) return;
      const available = fleet.filter((a) => a.status === 'available' || a.availabilityStatus === 'Available');
      if (fleet.length > 0) {
        setLiveFleetCount(available.length > 0 ? available.length : fleet.length);
      }
      const rawPkgs = ambPkgs.length > 0 ? ambPkgs : svcPkgs;
      if (rawPkgs.length > 0) {
        const mapped: AmbulanceTypeItem[] = rawPkgs.map((p, idx) => {
          const lower = p.title.toLowerCase();
          const fb =
            AMBULANCE_TYPES.find((t) =>
              lower.includes('oxygen')
                ? t.title.includes('Oxygen')
                : lower.includes('icu') || lower.includes('ventilator')
                ? t.title.includes('ICU')
                : lower.includes('dead') || lower.includes('mortuary')
                ? t.title.includes('Mortuary')
                : false
            ) ?? AMBULANCE_TYPES[idx % AMBULANCE_TYPES.length];
          return {
            title: p.title,
            basePrice: Number(p.price || fb.basePrice),
            perKm: Number(p.pricePerKm || fb.perKm),
            tag: p.badge || fb.tag,
            icon: fb.icon,
            desc: p.description || fb.desc,
            idealFor: p.features?.join(', ') || fb.idealFor,
            eta: fleet[0]?.eta || fb.eta,
          };
        });
        setAmbulanceTypes(mapped);
        if (initialCategory) {
          const idxMatch = mapped.findIndex((t) =>
            t.title.toLowerCase().includes(initialCategory.toLowerCase())
          );
          if (idxMatch >= 0) setSelectedIdx(idxMatch);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [initialCategory]);

  const selectCategory = (idx: number) => {
    setSelectedIdx(idx);
    const chosenTitle = (ambulanceTypes[idx]?.title || '').toLowerCase();
    if (chosenTitle.includes('icu') || chosenTitle.includes('ventilator')) {
      setReqOxygen(true);
      setReqDoctor(true);
    } else if (chosenTitle.includes('oxygen')) {
      setReqOxygen(true);
      setReqDoctor(false);
    } else {
      setReqOxygen(false);
      setReqDoctor(false);
    }
  };

  const activeType = ambulanceTypes[selectedIdx] ?? ambulanceTypes[0];
  const extraKm = distanceKm > 5 ? distanceKm - 5 : 0;
  const calculatedTotal =
    activeType.basePrice +
    extraKm * activeType.perKm +
    (reqDoctor && !activeType.title.toLowerCase().includes('icu') ? 999 : 0);

  const scheduledDate = new Date(Date.now() + scheduleDayOffset * 24 * 60 * 60 * 1000);

  const onBookAmbulance = async () => {
    if (isSubmitting) return;
    const cleanPhone = phone.replace(/\D/g, '');
    if (!pickup.trim() || !drop.trim() || !name.trim() || !age.trim() || cleanPhone.length < 10) {
      showToast('Please enter valid pickup, drop, patient name, age and 10-digit phone.', {
        backgroundColor: AppColors.error,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const equipmentNotes = [
        reqOxygen && 'Oxygen',
        reqStretcher && 'Stretcher',
        reqDoctor && 'Doctor',
        reqAc && 'AC',
      ]
        .filter(Boolean)
        .join(', ');
      let bookingId = pendingBookingIdRef.current;
      if (!bookingId) {
        const recapRes = await requestRecaptchaToken();
        if (!recapRes.success || !recapRes.token) {
          throw new Error(recapRes.error || 'Please complete human verification to proceed.');
        }
        const apptRes = await bookingsApi.createAppointment({
          patientName: name.trim(),
          phone: cleanPhone.slice(-10),
          email: user.email || undefined,
          age: age.trim(),
          gender,
          service: `${activeType.title} (${Math.round(distanceKm)} km)`,
          category: 'Ambulance',
          ambulanceType: activeType.title,
          package: isImmediate ? 'Immediate Dispatch' : 'Scheduled Transfer',
          pickupLocation: pickup.trim(),
          destinationHospital: drop.trim(),
          patientAddress: `Pickup: ${pickup.trim()} -> Drop: ${drop.trim()}`,
          zone: selectedCity,
          appointmentDate: scheduledDate.toISOString().split('T')[0],
          appointmentTime: isImmediate ? 'Immediate Emergency' : scheduleSlot,
          totalAmount: calculatedTotal,
          paymentMethod: payOnline ? 'Razorpay Online' : 'Pay at Ambulance / UPI',
          paymentStatus: 'Pending',
          notes: equipmentNotes ? `Equipment: ${equipmentNotes}` : undefined,
          recaptchaToken: recapRes.token,
        });

        bookingId =
          typeof apptRes?.bookingId === 'string' && apptRes.bookingId ? apptRes.bookingId : '';
        if (!bookingId) {
          throw new Error('Server did not return a booking ID.');
        }
        pendingBookingIdRef.current = bookingId;
      }

      if (payOnline && calculatedTotal > 0) {
        const rzp = await startRazorpayCheckout({
          bookingId,
          amount: calculatedTotal,
          patientName: name.trim(),
          patientPhone: cleanPhone.slice(-10),
          patientEmail: user.email,
          description: `${activeType.title} (${bookingId})`,
        });
        if (!rzp.success) {
          showToast(rzp.error || 'Payment was not completed. Please try again.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
      }

      const newBooking: BookingModel = {
        id: bookingId,
        serviceName: `${activeType.title} (${Math.round(distanceKm)} km)`,
        serviceImage: 'assets/images/ambulance_at_home.jpg',
        packageTitle: isImmediate ? 'Immediate Dispatch (10-15 Min ETA)' : 'Scheduled Transfer',
        quantity: 1,
        amountPaid: payOnline ? calculatedTotal : 0,
        totalAmount: calculatedTotal,
        bookingDate: new Date().toISOString(),
        scheduledDate: scheduledDate.toISOString(),
        scheduledTime: isImmediate ? 'Immediate Emergency' : scheduleSlot,
        patientName: name.trim(),
        patientAge: age.trim(),
        patientGender: gender,
        patientPhone: cleanPhone.slice(-10),
        address: `Pickup: ${pickup.trim()} -> Drop: ${drop.trim()}`,
        city: selectedCity,
        paymentMethod: payOnline ? 'Razorpay Online' : 'Pay at Ambulance / UPI',
        paymentStatus: payOnline ? 'Paid' : 'Pending',
        status: 'Booking Confirmed',
        notes: equipmentNotes ? `Equipment: ${equipmentNotes}` : undefined,
        partnerName: 'Not assigned yet',
        partnerPhone: '',
        partnerRole: 'Assignment pending',
        partnerEta: 'Assignment pending',
      };

      pendingBookingIdRef.current = null;
      await addBooking(newBooking);
      if (payOnline) {
        markBookingPaid(bookingId, calculatedTotal, 'Razorpay');
      }
      navigation.navigate('Confirmation', { booking: newBooking });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to book ambulance. Please try again.';
      showToast(msg, { backgroundColor: AppColors.error });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>24/7 Ambulance Service</Text>
        <TouchableOpacity
          onPress={() =>
            showToast(
              'Dr Jhatka Medicare Ambulance link copied: https://www.drjhatka.com/services/ambulance'
            )
          }
          style={{ padding: 4 }}
        >
          <MaterialIcons name="share" size={22} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Promo Banner */}
          <View style={[styles.bannerCard, { height: bannerHeight }]}>
            <Image source={AppAssets.ambulancePromo} style={styles.bannerImg} resizeMode="cover" />
          </View>

          {/* Quick Emergency Strip */}
          <View style={styles.quickActionsRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setEmergencySheetVisible(true)}
              style={styles.emergencyCallBtn}
            >
              <MaterialIcons name="phone-in-talk" size={20} color="#FFFFFF" />
              <Text style={styles.emergencyCallText}>Emergency Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                showToast('Opening Dr Jhatka Medicare WhatsApp Dispatch (+91 98765 43210)...', {
                  backgroundColor: '#25D366',
                })
              }
              style={styles.whatsappBtn}
            >
              <MaterialIcons name="chat" size={20} color="#25D366" />
              <Text style={styles.whatsappText}>WhatsApp 24x7</Text>
            </TouchableOpacity>
          </View>

          {/* Select Ambulance Category */}
          <Text style={styles.sectionHeading}>
            Select Ambulance Category{liveFleetCount !== null ? ` (${liveFleetCount} Units Active)` : ''}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catScroll}
          >
            {ambulanceTypes.map((item, idx) => {
              const isSelected = selectedIdx === idx;
              return (
                <TouchableOpacity
                  key={item.title}
                  activeOpacity={0.85}
                  onPress={() => selectCategory(idx)}
                  style={[
                    styles.catCard,
                    isSelected ? styles.catCardSelected : styles.catCardDefault,
                  ]}
                >
                  <View style={styles.catTopRow}>
                    <View
                      style={[
                        styles.catIconCircle,
                        { backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg },
                      ]}
                    >
                      <AppIcon
                        name={item.icon}
                        size={18}
                        color={isSelected ? '#FFFFFF' : AppColors.primaryDark}
                      />
                    </View>
                    <View
                      style={[
                        styles.etaPill,
                        { backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.etaText,
                          { color: isSelected ? '#FFFFFF' : AppColors.primaryDark },
                        ]}
                      >
                        {item.eta}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.catTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <View style={styles.catPriceRow}>
                    <Text style={styles.catPrice}>₹{item.basePrice}</Text>
                    <Text style={styles.catPer}> (5 km)</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Active Category Features */}
          <View style={styles.featuresBox}>
            <View style={styles.featuresHeader}>
              <AppIcon name={activeType.icon} size={18} color={AppColors.primaryDark} />
              <Text style={styles.featuresTitle}>{activeType.title} - Features</Text>
              <View style={styles.perKmBadge}>
                <Text style={styles.perKmText}>+ ₹{activeType.perKm}/km after 5 km</Text>
              </View>
            </View>
            <Text style={styles.featuresDesc}>{activeType.desc}</Text>
            <Text style={styles.featuresIdeal}>Ideal for: {activeType.idealFor}</Text>
          </View>

          {/* Distance Calculator */}
          <View style={styles.distHeaderRow}>
            <Text style={styles.subTitle}>Estimated Distance</Text>
            <Text style={styles.distValue}>
              {Math.round(distanceKm)} km  (Est. ₹{Math.round(calculatedTotal)})
            </Text>
          </View>

          <View style={styles.sliderWrap}>
            <Slider
              value={distanceKm}
              minimumValue={1}
              maximumValue={50}
              step={1}
              minimumTrackTintColor={AppColors.primaryDark}
              maximumTrackTintColor={AppColors.mintBorder}
              thumbTintColor={AppColors.primaryDark}
              onValueChange={setDistanceKm}
            />
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderEdge}>Local (1-5 km)</Text>
            <Text style={styles.sliderMid}>Base 5 km included</Text>
            <Text style={styles.sliderEdge}>Up to 50 km</Text>
          </View>

          {/* Transit Timing */}
          <Text style={[styles.subTitle, { paddingHorizontal: 16, marginTop: 18, marginBottom: 8 }]}>
            Transit Timing
          </Text>
          <View style={styles.timingRow}>
            <TouchableOpacity
              onPress={() => setIsImmediate(true)}
              style={[styles.timingChip, isImmediate && styles.timingChipActive]}
            >
              <MaterialIcons name="flash-on" size={16} color={AppColors.error} />
              <Text style={styles.timingText}>Immediate</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsImmediate(false)}
              style={[styles.timingChip, !isImmediate && styles.timingChipActive]}
            >
              <MaterialIcons name="calendar-today" size={14} color={AppColors.textDark} />
              <Text style={styles.timingText}>Schedule Later</Text>
            </TouchableOpacity>
          </View>

          {!isImmediate && (
            <View style={styles.schedWrap}>
              <View style={styles.schedChipsRow}>
                {['Today', 'Tomorrow', 'In 2 Days'].map((lbl, idx) => (
                  <TouchableOpacity
                    key={lbl}
                    onPress={() => setScheduleDayOffset(idx)}
                    style={[styles.schedChip, scheduleDayOffset === idx && styles.schedChipActive]}
                  >
                    <Text
                      style={[
                        styles.schedChipText,
                        scheduleDayOffset === idx && { color: '#FFFFFF' },
                      ]}
                    >
                      {lbl} ({formatDdMmmYyyy(new Date(Date.now() + idx * 86400000)).slice(0, 6)})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.schedChipsRow}>
                {['10:00 AM', '02:00 PM', '06:00 PM', '09:00 PM'].map((t) => (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setScheduleSlot(t)}
                    style={[styles.schedChip, scheduleSlot === t && styles.schedChipActive]}
                  >
                    <Text style={[styles.schedChipText, scheduleSlot === t && { color: '#FFFFFF' }]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Location Fields */}
          <Text style={[styles.subTitle, { paddingHorizontal: 16, marginTop: 20, marginBottom: 8 }]}>
            Pickup & Destination Details
          </Text>
          <View style={styles.formPad}>
            <View style={styles.iconInput}>
              <MaterialIcons name="my-location" size={20} color={AppColors.primaryDark} />
              <TextInput
                value={pickup}
                onChangeText={setPickup}
                placeholder="Pickup Address / Current Location"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>
            <View style={styles.iconInput}>
              <MaterialIcons name="location-on" size={20} color={AppColors.error} />
              <TextInput
                value={drop}
                onChangeText={setDrop}
                placeholder="Drop Hospital / Destination Address"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>
          </View>

          {/* Patient Details */}
          <Text style={[styles.subTitle, { paddingHorizontal: 16, marginTop: 12, marginBottom: 8 }]}>
            Patient Details
          </Text>
          <View style={styles.formPad}>
            <View style={styles.iconInput}>
              <MaterialIcons name="person-outline" size={20} color={AppColors.textMedium} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Patient Full Name"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.iconInput, { flex: 1, marginRight: 10 }]}>
                <MaterialIcons name="cake" size={18} color={AppColors.textMedium} />
                <TextInput
                  value={age}
                  onChangeText={setAge}
                  placeholder="Age"
                  keyboardType="number-pad"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.iconTextInput}
                />
              </View>
              <View style={styles.genderBox}>
                {['Male', 'Female', 'Other'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setGender(g)}
                    style={[styles.genderPill, gender === g && styles.genderPillActive]}
                  >
                    <Text style={[styles.genderText, gender === g && { color: '#FFFFFF' }]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.iconInput}>
              <MaterialIcons name="phone" size={20} color={AppColors.textMedium} />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Emergency Contact Mobile"
                keyboardType="phone-pad"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>
          </View>

          {/* Equipment Checklist */}
          <Text style={[styles.subTitle, { paddingHorizontal: 16, marginTop: 14, marginBottom: 6 }]}>
            Special Equipment & Care Required
          </Text>
          {[
            {
              title: 'Oxygen Cylinder Support',
              sub: 'Continuous high-flow oxygen during transit',
              val: reqOxygen,
              toggle: () => setReqOxygen((v) => !v),
            },
            {
              title: 'Foldable Stretcher & Wheelchair',
              sub: 'Bed-to-bed transfer assistance included',
              val: reqStretcher,
              toggle: () => setReqStretcher((v) => !v),
            },
            {
              title: 'Doctor / Senior Intensivist on Board (+ ₹999)',
              sub: 'Critical care monitoring for unstable patients',
              val: reqDoctor,
              toggle: () => setReqDoctor((v) => !v),
            },
            {
              title: 'Air-Conditioned Cabin',
              sub: 'Sanitized temperature-controlled environment',
              val: reqAc,
              toggle: () => setReqAc((v) => !v),
            },
          ].map((chk) => (
            <TouchableOpacity
              key={chk.title}
              activeOpacity={0.7}
              onPress={chk.toggle}
              style={styles.checkRow}
            >
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={styles.checkTitle}>{chk.title}</Text>
                <Text style={styles.checkSub}>{chk.sub}</Text>
              </View>
              <MaterialIcons
                name={chk.val ? 'check-box' : 'check-box-outline-blank'}
                size={24}
                color={chk.val ? AppColors.primaryDark : AppColors.textLight}
              />
            </TouchableOpacity>
          ))}

          {/* Payment Method */}
          <Text style={[styles.subTitle, { paddingHorizontal: 16, marginTop: 14, marginBottom: 8 }]}>
            Payment Option
          </Text>
          <View style={styles.timingRow}>
            <TouchableOpacity
              onPress={() => setPayOnline(false)}
              style={[styles.timingChip, !payOnline && styles.timingChipActive]}
            >
              <MaterialIcons name="payments" size={16} color={AppColors.primaryDark} />
              <Text style={styles.timingText}>Pay at Ambulance</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPayOnline(true)}
              style={[styles.timingChip, payOnline && styles.timingChipActive]}
            >
              <MaterialIcons name="account-balance-wallet" size={16} color={AppColors.primaryDark} />
              <Text style={styles.timingText}>Pay Online (Razorpay)</Text>
            </TouchableOpacity>
          </View>

          {/* Footer Note */}
          <View style={styles.footerNote}>
            <MaterialIcons name="info-outline" size={20} color={AppColors.textMedium} />
            <Text style={styles.footerNoteText}>
              Verified Dr Jhatka Medicare Ambulance Service. Official pricing: https://www.drjhatka.com/services/ambulance
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Sticky Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.fareLabel}>Total Estimated Fare</Text>
          <View style={styles.fareRow}>
            <Text style={styles.farePrice}>₹{Math.round(calculatedTotal)}</Text>
            <View style={styles.kmPill}>
              <Text style={styles.kmPillText}>{Math.round(distanceKm)} km</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity activeOpacity={0.85} disabled={isSubmitting} onPress={onBookAmbulance} style={styles.bookBtn}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <MaterialIcons name="check-circle" size={18} color="#FFFFFF" />
              <Text style={styles.bookBtnText}>Book Ambulance</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Emergency Helpline Sheet */}
      <Modal
        visible={emergencySheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEmergencySheetVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setEmergencySheetVisible(false)}
          />
          <View style={styles.sheetCard}>
            <View style={styles.sheetEmergencyIcon}>
              <MaterialIcons name="phone-in-talk" size={36} color={AppColors.error} />
            </View>
            <Text style={styles.sheetTitle}>24/7 Ambulance Emergency Helpline</Text>
            <Text style={styles.sheetSub}>
              Our centralized emergency dispatch unit coordinates the nearest available ambulance immediately.
            </Text>

            <TouchableOpacity
              onPress={() => {
                setEmergencySheetVisible(false);
                showToast('Connecting to Emergency Command: 1800-889-2559');
              }}
              style={styles.helplineRow}
            >
              <MaterialIcons name="call" size={22} color={AppColors.primaryDark} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.helplineTitle}>1800-889-2559 (Toll-Free Emergency)</Text>
                <Text style={styles.helplineSub}>Direct Hospital Dispatch & EMT Command</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={AppColors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setEmergencySheetVisible(false);
                showToast('Calling Ambulance Controller: +91 98765 43210');
              }}
              style={styles.helplineRow}
            >
              <MaterialIcons name="phone-iphone" size={22} color={AppColors.primaryDark} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.helplineTitle}>+91 98765 43210 (Direct Mobile Hotline)</Text>
                <Text style={styles.helplineSub}>Instant Driver Allocation Support</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={AppColors.textLight} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  bannerCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 18,
    overflow: 'hidden',
    ...createShadow(AppColors.primaryDark, 0.14, 14, 4, 4),
  },
  bannerImg: { width: '100%', height: '100%' },
  quickActionsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8 },
  emergencyCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.error,
    borderRadius: 14,
    paddingVertical: 12,
    marginRight: 10,
  },
  emergencyCallText: { fontFamily: FontFamily.bold, fontSize: 13, color: '#FFFFFF', marginLeft: 6 },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(37, 211, 102, 0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#25D366',
    paddingVertical: 12,
  },
  whatsappText: { fontFamily: FontFamily.bold, fontSize: 13, color: '#1E824C', marginLeft: 6 },
  sectionHeading: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: AppColors.textDark,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  catScroll: { paddingHorizontal: 16, paddingVertical: 4 },
  catCard: {
    width: 175,
    height: 140,
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    justifyContent: 'space-between',
    ...createShadow('#000000', 0.04, 8, 3, 2),
  },
  catCardSelected: {
    backgroundColor: AppColors.mintBackground,
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
  },
  catCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  catTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaPill: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  etaText: { fontFamily: FontFamily.bold, fontSize: 10 },
  catTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  catPriceRow: { flexDirection: 'row', alignItems: 'baseline' },
  catPrice: { fontFamily: FontFamily.extraBold, fontSize: 14, color: AppColors.primaryDark },
  catPer: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textLight },
  featuresBox: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 14,
    backgroundColor: 'rgba(232,247,237,0.5)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  featuresHeader: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  featuresTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.primaryDark,
    marginLeft: 8,
  },
  perKmBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  perKmText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textDark },
  featuresDesc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginTop: 6 },
  featuresIdeal: {
    fontFamily: FontFamily.regular,
    fontStyle: 'italic',
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 4,
  },
  distHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  subTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  distValue: { fontFamily: FontFamily.extraBold, fontSize: 14, color: AppColors.primaryDark },
  sliderWrap: { paddingHorizontal: 10 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  sliderEdge: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textLight },
  sliderMid: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textMedium },
  timingRow: { flexDirection: 'row', paddingHorizontal: 16 },
  timingChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 4,
  },
  timingChipActive: { backgroundColor: AppColors.mintBackground, borderColor: AppColors.primaryDark },
  timingText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark, marginLeft: 6 },
  schedWrap: { paddingHorizontal: 16, marginTop: 10 },
  schedChipsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  schedChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: AppColors.mintBackground,
    marginRight: 6,
    marginBottom: 6,
  },
  schedChipActive: { backgroundColor: AppColors.primaryDark, borderColor: AppColors.primaryDark },
  schedChipText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textDark },
  formPad: { paddingHorizontal: 16 },
  iconInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 12,
  },
  iconTextInput: {
    flex: 1,
    marginLeft: 10,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textDark,
  },
  rowInputs: { flexDirection: 'row', alignItems: 'center' },
  genderBox: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: AppColors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 4,
    height: 50,
    marginBottom: 12,
  },
  genderPill: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  genderPillActive: { backgroundColor: AppColors.primaryDark },
  genderText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.textMedium },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  checkTitle: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark },
  checkSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  footerNote: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerNoteText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginLeft: 10,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#000000', 0.08, 10, -3, 8),
  },
  fareLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  fareRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  farePrice: { fontFamily: FontFamily.extraBold, fontSize: 20, color: AppColors.primaryDark },
  kmPill: {
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  kmPillText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  bookBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookBtnText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginLeft: 8 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  sheetEmergencyIcon: {
    padding: 16,
    borderRadius: 36,
    backgroundColor: 'rgba(239,68,68,0.1)',
    marginBottom: 16,
  },
  sheetTitle: { fontFamily: FontFamily.extraBold, fontSize: 18, color: AppColors.textDark, textAlign: 'center' },
  sheetSub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  helplineRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  helplineTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  helplineSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
});
