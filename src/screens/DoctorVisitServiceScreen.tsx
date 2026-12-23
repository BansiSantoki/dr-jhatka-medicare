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
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useRecaptcha } from '../context/RecaptchaContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { ClockTimePickerModal } from '../components/ClockTimePickerModal';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi } from '../services/bookingsApi';
import { BackendDoctor, catalogApi } from '../services/catalogApi';
import { BookingModel } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'DoctorVisitService'>;

interface ConsultationOptionItem {
  title: string;
  tagline: string;
  price: number;
  originalPrice: number;
  description: string;
  badge: string;
  features: string[];
}

const CONSULTATION_OPTIONS: ConsultationOptionItem[] = [
  {
    title: 'General Physician Visit',
    tagline: 'MBBS / Senior Resident',
    price: 999,
    originalPrice: 1299,
    description:
      'Comprehensive home checkup, vital signs monitoring, physical examination, and official digital prescription.',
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
    description:
      'Senior specialist home consultation for chronic disorders, geriatric care, cardiac follow-up, or second opinions.',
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
    description:
      'Priority home medical emergency dispatch for acute illness, severe pain, breathing distress or sudden weakness.',
    badge: 'PRIORITY DISPATCH',
    features: [
      'Priority doctor allocation in Lucknow & nearby',
      'Acute symptom stabilization at home',
      'Emergency injection / IV support if indicated',
      'Immediate hospital admission transfer coordination',
    ],
  },
  {
    title: 'Online Video Consultation',
    tagline: 'Instant 15-20 min Telehealth',
    price: 199,
    originalPrice: 399,
    description:
      'Quick remote consultation with a verified medical doctor over WhatsApp Video or Google Meet from anywhere.',
    badge: 'ECONOMICAL',
    features: [
      'Connect in 15 minutes from anywhere',
      'Instant digital prescription sent to your phone',
      'Ideal for mild fevers, skin rash & follow-up',
      'Save travel time & consultation fee',
    ],
  },
];

const DATE_OPTIONS = ['Today', 'Tomorrow', 'Day After Tomorrow'];

export const DoctorVisitServiceScreen: React.FC<Props> = ({ navigation, route }) => {
  const { width: windowWidth } = useWindowDimensions();
  const bannerHeight = Math.round(Math.max(280, windowWidth) / (1024 / 454));
  const initialOption = route.params?.initialOption;
  const initIdx = initialOption
    ? Math.max(
        0,
        CONSULTATION_OPTIONS.findIndex((o) =>
          o.title.toLowerCase().includes(initialOption.toLowerCase())
        )
      )
    : 0;

  const { user, healthCard, selectedCity, addBooking, markBookingPaid, showToast } = useApp();
  const { requestRecaptchaToken } = useRecaptcha();
  const { startRazorpayCheckout } = useRazorpayCheckout();
  const insets = useSafeAreaInsets();

  const [consultationOptions, setConsultationOptions] = useState<ConsultationOptionItem[]>(
    CONSULTATION_OPTIONS
  );
  const [doctorsList, setDoctorsList] = useState<BackendDoctor[]>([]);
  const [selectedDoctorName, setSelectedDoctorName] = useState<string>('Any Available');
  const [payOnline, setPayOnline] = useState(false);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(initIdx);
  const [selectedDate, setSelectedDate] = useState('Today');
  const [manualTimeInput, setManualTimeInput] = useState('10:00 AM');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('10:00 AM');
  const [clockModalVisible, setClockModalVisible] = useState(false);
  const [gender, setGender] = useState(user.gender || healthCard.gender || 'Male');
  const [name, setName] = useState(
    user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient'
  );
  const [age, setAge] = useState(String(user.age ?? healthCard.age ?? 35));
  const { phone, setPhone } = useProfilePhoneField();
  const [symptoms, setSymptoms] = useState('Fever, cough & body ache since 2 days');
  const [address, setAddress] = useState(user.address || healthCard.address || 'Gomti Nagar, Lucknow');
  const [landmark, setLandmark] = useState('Near City Mall, Lucknow');
  const [helplineVisible, setHelplineVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingBookingIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogApi.getDoctors().catch(() => [] as BackendDoctor[]),
      catalogApi.getServicePackages('doctor').catch(() => []),
    ]).then(([docs, pkgs]) => {
      if (!active) return;
      if (docs.length > 0) {
        setDoctorsList(docs);
      }
      if (pkgs.length > 0) {
        const mapped: ConsultationOptionItem[] = pkgs.map((p, idx) => ({
          title: p.title,
          tagline: p.period || 'MBBS / MD Home Consultation',
          price: Number(p.price || 699),
          originalPrice: Number(p.originalPrice || Math.round((p.price || 699) * 1.3)),
          description: p.description || CONSULTATION_OPTIONS[idx % CONSULTATION_OPTIONS.length].description,
          badge: p.badge || 'VERIFIED CARE',
          features:
            Array.isArray(p.features) && p.features.length > 0
              ? p.features
              : CONSULTATION_OPTIONS[idx % CONSULTATION_OPTIONS.length].features,
        }));
        setConsultationOptions(mapped);
        if (initialOption) {
          const match = mapped.findIndex((o) =>
            o.title.toLowerCase().includes(initialOption.toLowerCase())
          );
          if (match >= 0) setSelectedOptionIdx(match);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [initialOption]);

  const activeOption = consultationOptions[selectedOptionIdx] ?? consultationOptions[0];

  const onBookDoctorVisit = async () => {
    if (isSubmitting) return;
    const cleanPhone = phone.replace(/\D/g, '');
    const preferredTime = (manualTimeInput.trim() || selectedTimeSlot).trim();
    if (
      !name.trim() ||
      !age.trim() ||
      cleanPhone.length < 10 ||
      !symptoms.trim() ||
      !address.trim() ||
      !landmark.trim() ||
      !preferredTime
    ) {
      showToast(
        !preferredTime
          ? 'Please enter your preferred visit time.'
          : 'Please enter valid patient details, address and a 10-digit phone number.',
        { backgroundColor: AppColors.error }
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const dayOffset = selectedDate === 'Today' ? 0 : selectedDate === 'Tomorrow' ? 1 : 2;
      const schedDate = new Date(Date.now() + dayOffset * 86400000);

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
          service: 'Doctor Visit at Home',
          category: 'Doctor Visit',
          doctor: selectedDoctorName,
          package: activeOption.title,
          appointmentDate: schedDate.toISOString().split('T')[0],
          appointmentTime: preferredTime,
          patientAddress: `${address.trim()}, ${landmark.trim()}`,
          zone: selectedCity,
          patientCondition: symptoms.trim(),
          totalAmount: activeOption.price,
          paymentMethod: payOnline ? 'Razorpay Online' : 'Pay After Home Visit',
          paymentStatus: 'Pending',
          recaptchaToken: recapRes.token,
        });

        bookingId =
          typeof apptRes?.bookingId === 'string' && apptRes.bookingId ? apptRes.bookingId : '';
        if (!bookingId) {
          throw new Error('Server did not return a booking ID.');
        }
        pendingBookingIdRef.current = bookingId;
      }

      if (payOnline && activeOption.price > 0) {
        const rzp = await startRazorpayCheckout({
          bookingId,
          amount: activeOption.price,
          patientName: name.trim(),
          patientPhone: cleanPhone.slice(-10),
          patientEmail: user.email,
          description: `Doctor Visit: ${activeOption.title} (${bookingId})`,
        });
        if (!rzp.success) {
          showToast(rzp.error || 'Payment was not completed. Please try again.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
      }

      const booking: BookingModel = {
        id: bookingId,
        serviceName: `Doctor Visit: ${activeOption.title}`,
        serviceImage: 'assets/images/doctor_visit_at_home.jpg',
        packageTitle: activeOption.title,
        quantity: 1,
        amountPaid: payOnline ? activeOption.price : 0,
        totalAmount: activeOption.price,
        paymentStatus: payOnline ? 'Paid' : 'Pending',
        bookingDate: new Date().toISOString(),
        scheduledDate: schedDate.toISOString(),
        scheduledTime: preferredTime,
        patientName: name.trim(),
        patientAge: age.trim(),
        patientGender: gender,
        patientPhone: cleanPhone.slice(-10),
        address: `${address.trim()}, ${landmark.trim()}`,
        city: selectedCity || 'Lucknow',
        paymentMethod: payOnline ? 'Razorpay Online' : 'Pay After Home Visit',
        status: payOnline ? 'Booking Confirmed' : 'Confirmed',
        patientCondition: symptoms.trim(),
        partnerName: 'Not assigned yet',
        partnerPhone: '',
        partnerRole: 'Assignment pending',
        partnerEta: 'Assignment pending',
      };

      pendingBookingIdRef.current = null;
      await addBooking(booking);
      if (payOnline) {
        markBookingPaid(bookingId, activeOption.price, 'Razorpay');
      }
      navigation.replace('Confirmation', { booking });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit doctor visit booking.';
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
        <Text style={styles.appBarTitle}>Doctor Visit at Home</Text>
        <TouchableOpacity onPress={() => setHelplineVisible(true)} style={{ padding: 4 }}>
          <MaterialIcons name="phone-in-talk" size={22} color={AppColors.primaryDark} />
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
          <View style={[styles.bannerWrap, { height: bannerHeight }]}>
            <Image source={AppAssets.doctorVisitPromo} style={styles.bannerImg} resizeMode="cover" />
            <View style={styles.verifiedOverlayBadge}>
              <MaterialIcons name="verified" size={14} color={AppColors.mintIconBg} />
              <Text style={styles.verifiedOverlayText}>Verified MBBS/MD Doctors</Text>
            </View>
          </View>

          {/* Highlight Pills */}
          <View style={styles.pillsCard}>
            {[
              { icon: 'medical-services', label: 'Experienced\nDoctors' },
              { icon: 'home-work', label: 'Home\nConsultation' },
              { icon: 'volunteer-activism', label: 'Personalized\nCare' },
              { icon: 'biotech', label: 'Diagnosis &\nTreatment' },
            ].map((pill, i) => (
              <React.Fragment key={pill.label}>
                {i > 0 && <View style={styles.pillDivider} />}
                <View style={styles.pillItem}>
                  <MaterialIcons
                    name={pill.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                    size={22}
                    color={AppColors.primaryDark}
                  />
                  <Text style={styles.pillLabel}>{pill.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* About */}
          <View style={styles.sectionPad}>
            <Text style={styles.sectionTitle}>About Doctor Visit at Home</Text>
            <Text style={styles.aboutText}>
              Avoid stressful commutes, clinic queues, and hospital exposure. Dr Jhatka Medicare connects you with qualified, government-registered MBBS and MD physicians who visit your doorstep for an unhurried, attentive consultation with complete vitals assessment and clinical care.
            </Text>
          </View>

          {/* Consultation Options */}
          <View style={styles.optHeaderRow}>
            <Text style={styles.optHeading}>Available Consultation Options</Text>
            <View style={styles.websiteBadge}>
              <Text style={styles.websiteBadgeText}>Website Pricing</Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 16 }}>
            {consultationOptions.map((opt, idx) => {
              const isSelected = selectedOptionIdx === idx;
              return (
                <TouchableOpacity
                  key={opt.title}
                  activeOpacity={0.85}
                  onPress={() => setSelectedOptionIdx(idx)}
                  style={[
                    styles.optCard,
                    isSelected ? styles.optCardSelected : styles.optCardDefault,
                  ]}
                >
                  <View style={styles.optTopRow}>
                    <View
                      style={[
                        styles.optIconBox,
                        { backgroundColor: isSelected ? AppColors.primaryDark : '#E8F5E9' },
                      ]}
                    >
                      <MaterialIcons
                        name={isSelected ? 'check-circle' : 'medical-information'}
                        size={20}
                        color={isSelected ? '#FFFFFF' : AppColors.primaryDark}
                      />
                    </View>
                    <View style={{ flex: 1, marginHorizontal: 10 }}>
                      <View style={styles.optTitleRow}>
                        <Text style={styles.optTitle}>{opt.title}</Text>
                        <View style={styles.optBadge}>
                          <Text style={styles.optBadgeText}>{opt.badge}</Text>
                        </View>
                      </View>
                      <Text style={styles.optTagline}>{opt.tagline}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.optPrice}>₹{opt.price}</Text>
                      <Text style={styles.optOrig}>₹{opt.originalPrice}</Text>
                    </View>
                  </View>
                  <Text style={styles.optDesc}>{opt.description}</Text>
                  {opt.features.map((f) => (
                    <View key={f} style={styles.optFeatRow}>
                      <MaterialIcons name="check-circle-outline" size={14} color={AppColors.primaryDark} />
                      <Text style={styles.optFeatText}>{f}</Text>
                    </View>
                  ))}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Verified Doctors from Database */}
          {doctorsList.length > 0 && (
            <View style={styles.sectionPad}>
              <Text style={styles.subLabel}>Preferred Visiting Doctor</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {['Any Available', ...doctorsList.map((d) => d.name)].map((docName) => {
                  const docObj = doctorsList.find((d) => d.name === docName);
                  const active = selectedDoctorName === docName;
                  return (
                    <TouchableOpacity
                      key={docName}
                      onPress={() => setSelectedDoctorName(docName)}
                      style={[
                        styles.choiceChip,
                        active && styles.choiceChipActive,
                        { paddingVertical: 10 },
                      ]}
                    >
                      <Text style={[styles.choiceChipText, active && { color: '#FFFFFF' }]}>
                        {docName}
                        {docObj?.degree ? ` (${docObj.degree})` : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Verified Doctor Standards */}
          <View style={styles.policyBox}>
            <View style={styles.policyHeader}>
              <MaterialIcons name="verified-user" size={20} color={AppColors.primaryDark} />
              <Text style={styles.policyTitle}>Verified Doctor Standards (Website Policy)</Text>
            </View>
            {[
              { icon: 'badge', text: 'NMC / State Medical Council Registered Doctors' },
              { icon: 'shield', text: 'Average Clinical Experience of 7+ Years' },
              { icon: 'health-and-safety', text: 'Equipped with Diagnostic Stethoscope, BP Monitor & Glucometer' },
              { icon: 'lock-clock', text: 'Unhurried 30-45 Minute Consultation at Home' },
            ].map((row) => (
              <View key={row.text} style={styles.policyRow}>
                <MaterialIcons
                  name={row.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                  size={16}
                  color={AppColors.primaryDark}
                />
                <Text style={styles.policyText}>{row.text}</Text>
              </View>
            ))}
          </View>

          {/* Patient & Schedule Form */}
          <View style={styles.sectionPad}>
            <Text style={styles.sectionTitle}>Patient Details & Schedule Appointment</Text>

            <View style={styles.iconInput}>
              <MaterialIcons name="person" size={20} color={AppColors.textMedium} />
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
                placeholder="Contact Phone Number"
                keyboardType="phone-pad"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <View style={[styles.iconInput, { height: 70, alignItems: 'flex-start', paddingTop: 12 }]}>
              <MaterialIcons name="medical-information" size={20} color={AppColors.textMedium} />
              <TextInput
                value={symptoms}
                onChangeText={setSymptoms}
                placeholder="Symptoms / Medical Problem"
                multiline
                placeholderTextColor={AppColors.textLight}
                style={[styles.iconTextInput, { textAlignVertical: 'top' }]}
              />
            </View>

            <View style={styles.iconInput}>
              <MaterialIcons name="home" size={20} color={AppColors.textMedium} />
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="House / Flat No. & Street Address"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <View style={styles.iconInput}>
              <MaterialIcons name="location-on" size={20} color={AppColors.textMedium} />
              <TextInput
                value={landmark}
                onChangeText={setLandmark}
                placeholder="Landmark / Area"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <Text style={styles.subLabel}>Select Visit Date</Text>
            <View style={styles.chipsWrap}>
              {DATE_OPTIONS.map((d) => {
                const active = selectedDate === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setSelectedDate(d)}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                  >
                    <Text style={[styles.choiceChipText, active && { color: '#FFFFFF' }]}>{d}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.subLabel, { marginTop: 10 }]}>Preferred Visit Time</Text>
            <View style={styles.manualTimeRow}>
              <View style={[styles.iconInput, styles.manualTimeInputWrap]}>
                <MaterialIcons name="access-time" size={20} color={AppColors.textMedium} />
                <TextInput
                  value={manualTimeInput}
                  onChangeText={setManualTimeInput}
                  placeholder="e.g. 10:30 AM or 04:00 PM"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.iconTextInput}
                />
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setClockModalVisible(true)}
                style={styles.addTimeBtn}
                accessibilityRole="button"
                accessibilityLabel="Open clock to pick visit time"
              >
                <MaterialIcons name="add-alarm" size={18} color="#FFFFFF" />
                <Text style={styles.addTimeBtnText}>Add Time</Text>
              </TouchableOpacity>
            </View>
            {!!selectedTimeSlot && (
              <View style={styles.savedTimeBadge}>
                <MaterialIcons name="check-circle" size={15} color={AppColors.primaryDark} />
                <Text style={styles.savedTimeText}>Selected Visit Time: {selectedTimeSlot}</Text>
              </View>
            )}

            <Text style={[styles.subLabel, { marginTop: 12 }]}>Payment Option</Text>
            <View style={styles.chipsWrap}>
              {[
                { label: 'Pay After Home Visit', value: false },
                { label: 'Pay Online (Razorpay)', value: true },
              ].map((opt) => {
                const active = payOnline === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    onPress={() => setPayOnline(opt.value)}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                  >
                    <Text style={[styles.choiceChipText, active && { color: '#FFFFFF' }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Sticky Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View>
          <Text style={styles.feeLabel}>Consultation Fee</Text>
          <View style={styles.feeRow}>
            <Text style={styles.feePrice}>₹{activeOption.price}</Text>
            <Text style={styles.feeOrig}>₹{activeOption.originalPrice}</Text>
          </View>
        </View>
        <TouchableOpacity activeOpacity={0.85} disabled={isSubmitting} onPress={onBookDoctorVisit} style={styles.bookBtn}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <MaterialIcons name="calendar-month" size={20} color="#FFFFFF" />
              <Text style={styles.bookBtnText}>Book Doctor Visit</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <ClockTimePickerModal
        visible={clockModalVisible}
        initialTime={manualTimeInput || selectedTimeSlot}
        onClose={() => setClockModalVisible(false)}
        onConfirm={(pickedTime) => {
          setManualTimeInput(pickedTime);
          setSelectedTimeSlot(pickedTime);
          setClockModalVisible(false);
          showToast(`Visit time set to ${pickedTime}`);
        }}
      />

      {/* Helpline Modal */}
      <Modal
        visible={helplineVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHelplineVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setHelplineVisible(false)}
          />
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetIconCircle}>
                <MaterialIcons name="support-agent" size={28} color={AppColors.primaryDark} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.sheetTitle}>Dr Jhatka Medicare Helpline</Text>
                <Text style={styles.sheetSub}>24x7 Doctor Home Visit Support</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                setHelplineVisible(false);
                showToast('Dialing Doctor Helpline: +91 8874744756...');
              }}
              style={styles.sheetTile}
            >
              <View style={[styles.tileAvatar, { backgroundColor: '#E8F5E9' }]}>
                <MaterialIcons name="phone-in-talk" size={20} color="#2E7D32" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.tileTitle}>Call Doctor Helpline</Text>
                <Text style={styles.tileSub}>+91 8874744756 (Lucknow HQ)</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={AppColors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setHelplineVisible(false);
                showToast('Opening WhatsApp Desk: +91 8874744756...');
              }}
              style={styles.sheetTile}
            >
              <View style={[styles.tileAvatar, { backgroundColor: '#E0F2F1' }]}>
                <MaterialIcons name="chat-bubble" size={20} color="#00796B" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.tileTitle}>WhatsApp Consultation</Text>
                <Text style={styles.tileSub}>Chat with Dr Jhatka Support desk</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={AppColors.textLight} />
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
  bannerWrap: { height: 195, width: '100%', position: 'relative' },
  bannerImg: { width: '100%', height: '100%' },
  verifiedOverlayBadge: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedOverlayText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: '#FFFFFF', marginLeft: 4 },
  pillsCard: {
    margin: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillItem: { flex: 1, alignItems: 'center' },
  pillLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: AppColors.textDark,
    textAlign: 'center',
    marginTop: 4,
  },
  pillDivider: { width: 1, height: 28, backgroundColor: AppColors.mintBorder },
  sectionPad: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontFamily: FontFamily.extraBold, fontSize: 17, color: AppColors.textDark, marginBottom: 8 },
  aboutText: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium, lineHeight: 20 },
  optHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  optHeading: { flex: 1, fontFamily: FontFamily.extraBold, fontSize: 16, color: AppColors.textDark },
  websiteBadge: { backgroundColor: '#E8F5E9', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  websiteBadgeText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  optCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    ...createShadow('#000000', 0.04, 8, 3, 2),
  },
  optCardSelected: {
    backgroundColor: AppColors.mintBackground,
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
  },
  optCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  optTopRow: { flexDirection: 'row', alignItems: 'center' },
  optIconBox: { padding: 8, borderRadius: 10 },
  optTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  optTitle: { fontFamily: FontFamily.extraBold, fontSize: 15, color: AppColors.textDark, marginRight: 6 },
  optBadge: { backgroundColor: AppColors.primaryDark, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  optBadgeText: { fontFamily: FontFamily.bold, fontSize: 9, color: '#FFFFFF' },
  optTagline: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  optPrice: { fontFamily: FontFamily.extraBold, fontSize: 17, color: AppColors.primaryDark },
  optOrig: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, textDecorationLine: 'line-through' },
  optDesc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, lineHeight: 17, marginTop: 8, marginBottom: 6 },
  optFeatRow: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 2 },
  optFeatText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textDark, marginLeft: 6 },
  policyBox: {
    margin: 16,
    padding: 14,
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  policyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  policyTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark, marginLeft: 8 },
  policyRow: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 4 },
  policyText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginLeft: 8 },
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
  iconTextInput: { flex: 1, marginLeft: 10, fontFamily: FontFamily.medium, fontSize: 14, color: AppColors.textDark },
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
  subLabel: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark, marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginRight: 8,
    marginBottom: 8,
  },
  choiceChipActive: { backgroundColor: AppColors.primaryDark, borderColor: AppColors.primaryDark },
  choiceChipText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.textDark },
  manualTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  manualTimeInputWrap: {
    flex: 1,
    marginBottom: 0,
  },
  addTimeBtn: {
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: AppColors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  addTimeBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  savedTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    alignSelf: 'flex-start',
  },
  savedTimeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#000000', 0.08, 10, -3, 8),
  },
  feeLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  feeRow: { flexDirection: 'row', alignItems: 'baseline' },
  feePrice: { fontFamily: FontFamily.extraBold, fontSize: 22, color: AppColors.primaryDark },
  feeOrig: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  bookBtn: {
    flex: 1,
    marginLeft: 16,
    height: 48,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginLeft: 8 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  sheetIconCircle: { padding: 10, borderRadius: 24, backgroundColor: AppColors.mintBackground },
  sheetTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  sheetSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  sheetTile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  tileAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  tileSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
});
