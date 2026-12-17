import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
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
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi, IcuRequestPayload } from '../services/bookingsApi';
import { catalogApi } from '../services/catalogApi';
import { BookingModel } from '../types/models';
import { formatDdMmmYyyy } from '../utils/dateUtils';
import { AppIcon } from '../components/AppIcon';

type Props = NativeStackScreenProps<RootStackParamList, 'IcuAtHome'>;

interface CareTierItem {
  title: string;
  careTypeEnum: IcuRequestPayload['careType'];
  price: number;
  unit: string;
  subtitle: string;
  icon: string;
  features: string[];
}

const CARE_TIERS: CareTierItem[] = [
  {
    title: 'Basic ICU Care',
    careTypeEnum: 'Basic ICU Care at Home',
    price: 1999,
    unit: '/ day',
    subtitle: 'Vital monitoring, oxygen support & daily tele-ICU',
    icon: 'monitor-heart',
    features: [
      '5-Parameter cardiac monitor',
      'Oxygen cylinder / concentrator support',
      '12h Dedicated nurse shift',
      'Daily intensivist tele-rounds',
    ],
  },
  {
    title: 'Critical Care',
    careTypeEnum: 'Critical Care at Home',
    price: 3499,
    unit: '/ day',
    subtitle: 'Full critical nursing, infusion pumps & doctor supervision',
    icon: 'healing',
    features: [
      'Motorized 5-function hospital bed & air mattress',
      '24x7 ICU certified nursing caregiver',
      'Emergency medication & suction apparatus',
      'Senior doctor home assessment rounds',
    ],
  },
  {
    title: 'Ventilator Support',
    careTypeEnum: 'Ventilator Support at Home',
    price: 4999,
    unit: '/ day',
    subtitle: 'Invasive/Non-invasive ventilator with respiratory therapy',
    icon: 'air',
    features: [
      'Hospital grade ventilator (Philips/Hamilton)',
      'Tracheostomy & ABG blood gas monitoring',
      '24 Hours specialized critical care nurse',
      'Biomedical engineer 24/7 on call for machines',
    ],
  },
  {
    title: 'Post-ICU Recovery',
    careTypeEnum: 'Post-ICU / Step-Down Care',
    price: 2499,
    unit: '/ day',
    subtitle: 'Step-down rehabilitation for recovering hospital patients',
    icon: 'accessibility-new',
    features: [
      'Gradual ventilator/oxygen weaning plan',
      'Physiotherapy and mobility rehabilitation',
      'Dietician & clinical nutrition support',
      'Medication administration & vitals charting',
    ],
  },
  {
    title: 'Palliative Care',
    careTypeEnum: 'Palliative / Comfort Care',
    price: 2199,
    unit: '/ day',
    subtitle: 'Compassionate symptom & pain relief at home',
    icon: 'favorite',
    features: [
      'Pain management & palliative nursing care',
      'Emotional and family counseling support',
      'Comfort care & pressure ulcer management',
      'On-call physician consultation',
    ],
  },
];

const START_URGENCY_OPTIONS: Array<NonNullable<IcuRequestPayload['timeToStart']>> = [
  'As soon as possible',
  'Within 24 hours',
  'Within 2-3 days',
  'Flexible',
];

function mapTitleToCareTypeEnum(title: string): IcuRequestPayload['careType'] {
  const s = title.toLowerCase();
  if (s.includes('ventilator')) return 'Ventilator Support at Home';
  if (s.includes('critical')) return 'Critical Care at Home';
  if (s.includes('post') || s.includes('step')) return 'Post-ICU / Step-Down Care';
  if (s.includes('palliative') || s.includes('comfort')) return 'Palliative / Comfort Care';
  if (s.includes('assess') || s.includes('custom')) return 'Assessment / Custom Plan';
  return 'Basic ICU Care at Home';
}

const INITIAL_EQUIPMENT: Record<string, boolean> = {
  'ICU Ventilator (Invasive/BiPAP)': true,
  'Multipara Cardiac Monitor (5-Para)': true,
  'Medical Oxygen Concentrator (10L)': true,
  'Electric Suction Machine': true,
  'Motorized 5-Function Hospital Bed': true,
  'Syringe & Infusion Pump': false,
  'DVT Compression Pump': false,
  'Alpha Air Mattress (Anti-Bedsore)': true,
};

const FAQS = [
  {
    q: 'How quickly can the ICU setup be installed at home?',
    a: 'Our biomedical team delivers and installs all hospital-grade ICU equipment within 4 to 6 hours of clinical approval in your city.',
  },
  {
    q: 'What qualifications do the ICU nurses have?',
    a: 'All Dr Jhatka Medicare ICU nurses are GNM or B.Sc Nursing certified with minimum 2+ years of hospital ICU or critical care experience, trained in BLS/ACLS.',
  },
  {
    q: 'How does doctor supervision work?',
    a: 'A senior MD critical care specialist reviews patient vitals twice daily via our tele-ICU dashboard and visits in person for clinical assessments.',
  },
  {
    q: 'What happens during a power outage?',
    a: 'Every critical device (ventilators, monitors, suction pumps) comes with heavy-duty internal battery backups and dedicated power inverter support.',
  },
  {
    q: 'What is the starting price on drjhatka.com?',
    a: 'Our basic ICU care starts at ₹1,999/day. A finalized custom quotation is prepared transparently after our intensivist evaluates the patient condition.',
  },
];

export const IcuAtHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, healthCard, selectedCity, addBooking, markBookingPaid, showToast } = useApp();
  const { startRazorpayCheckout } = useRazorpayCheckout();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const bannerHeight = Math.round(Math.max(260, windowWidth - 32) / (1024 / 455));

  const [careTiers, setCareTiers] = useState<CareTierItem[]>(CARE_TIERS);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [selectedShift, setSelectedShift] = useState('24 Hours Residential Nurse');
  const [timeToStart, setTimeToStart] = useState<NonNullable<IcuRequestPayload['timeToStart']>>('As soon as possible');
  const [payOnline, setPayOnline] = useState(false);
  const [dayOffset, setDayOffset] = useState(1);
  const [name, setName] = useState(
    user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient'
  );
  const [age, setAge] = useState(String(user.age ?? healthCard.age ?? 65));
  const [gender, setGender] = useState(user.gender || healthCard.gender || 'Male');
  const { phone, setPhone } = useProfilePhoneField();
  const [diagnosis, setDiagnosis] = useState('Post-stroke recovery, tracheostomy care');
  const [address, setAddress] = useState(user.address || healthCard.address || 'Lucknow, Uttar Pradesh');
  const [equipment, setEquipment] = useState<Record<string, boolean>>(INITIAL_EQUIPMENT);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingIcuRequestIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    catalogApi
      .getServicePackages('icu')
      .then((pkgs) => {
        if (!active || pkgs.length === 0) return;
        const mapped: CareTierItem[] = pkgs.map((p, idx) => ({
          title: p.title,
          careTypeEnum: mapTitleToCareTypeEnum(p.title),
          price: Number(p.price || 1999),
          unit: p.period ? `/ ${p.period}` : '/ day',
          subtitle: p.description || CARE_TIERS[idx % CARE_TIERS.length].subtitle,
          icon: CARE_TIERS[idx % CARE_TIERS.length].icon,
          features:
            Array.isArray(p.features) && p.features.length > 0
              ? p.features
              : CARE_TIERS[idx % CARE_TIERS.length].features,
        }));
        setCareTiers(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeTier = careTiers[selectedTierIdx] ?? careTiers[0];
  const assessmentDate = new Date(Date.now() + dayOffset * 86400000);

  const onBookAssessment = async () => {
    if (isSubmitting) return;
    const cleanPhone = phone.replace(/\D/g, '');
    if (!name.trim() || !age.trim() || cleanPhone.length < 10 || !diagnosis.trim() || !address.trim()) {
      showToast('Please enter valid patient details, diagnosis, address and 10-digit phone.', {
        backgroundColor: AppColors.error,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedEquip = Object.keys(equipment).filter((k) => equipment[k]);
      let requestId = pendingIcuRequestIdRef.current;
      if (!requestId) {
        const icuRes = await bookingsApi.createIcuRequest({
          patientId: user.patientId || healthCard.patientId,
          patientName: name.trim(),
          phone: cleanPhone.slice(-10),
          email: user.email || undefined,
          age: age.trim(),
          gender,
          careType: activeTier.careTypeEnum,
          condition: diagnosis.trim(),
          additionalNotes: `Equipment: ${selectedEquip.join(', ')}`,
          duration: selectedShift,
          startDate: assessmentDate.toISOString().split('T')[0],
          timeToStart,
          location: `${address.trim()}, ${selectedCity}`,
          requirements: {
            nursingCare: selectedShift,
            icuBed: Boolean(equipment['Motorized 5-Function Hospital Bed']),
            patientMonitor: Boolean(equipment['Multipara Cardiac Monitor (5-Para)']),
            oxygenSupport: Boolean(equipment['Medical Oxygen Concentrator (10L)']),
            ventilator: Boolean(equipment['ICU Ventilator (Invasive/BiPAP)']),
            suctionMachine: Boolean(equipment['Electric Suction Machine']),
            doctorVisit: true,
            otherRequirements: selectedEquip.join(', '),
          },
          estimatedAmount: activeTier.price,
        });

        requestId = icuRes?.data?.requestId ?? null;
        if (!icuRes?.success || !requestId) {
          throw new Error(icuRes?.message || 'Failed to submit ICU request.');
        }
        pendingIcuRequestIdRef.current = requestId;
      }

      if (payOnline && activeTier.price > 0) {
        const rzp = await startRazorpayCheckout({
          bookingId: requestId,
          amount: activeTier.price,
          patientName: name.trim(),
          patientPhone: cleanPhone.slice(-10),
          patientEmail: user.email,
          description: `ICU at Home - ${activeTier.title} (${requestId})`,
        });
        if (!rzp.success) {
          showToast(rzp.error || 'Payment was not completed. Please try again.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
      }

      const newBooking: BookingModel = {
        id: requestId,
        serviceName: `ICU at Home - ${activeTier.title}`,
        serviceImage: 'assets/images/icu_at_home.jpg',
        packageTitle: `Clinical Home Assessment & Machine Setup (${activeTier.title})`,
        quantity: 1,
        amountPaid: payOnline ? activeTier.price : 0,
        totalAmount: activeTier.price,
        paymentStatus: payOnline ? 'Paid' : 'Pending',
        bookingDate: new Date().toISOString(),
        scheduledDate: assessmentDate.toISOString(),
        scheduledTime: timeToStart,
        patientName: name.trim(),
        patientAge: age.trim(),
        patientGender: gender,
        patientPhone: cleanPhone.slice(-10),
        address: address.trim(),
        city: selectedCity,
        patientCondition: diagnosis.trim(),
        notes: selectedEquip.length ? `Equipment: ${selectedEquip.join(', ')}` : undefined,
        paymentMethod: payOnline ? 'Razorpay Online' : 'Pay on Assessment / UPI',
        status: 'Booking Confirmed',
        partnerName: 'Not assigned yet',
        partnerPhone: '',
        partnerRole: 'Assignment pending',
        partnerEta: 'Assignment pending',
      };

      pendingIcuRequestIdRef.current = null;
      await addBooking(newBooking);
      if (payOnline) {
        markBookingPaid(requestId, activeTier.price, 'Razorpay');
      }
      navigation.navigate('Confirmation', { booking: newBooking });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit ICU request.';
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
        <Text style={styles.appBarTitle}>ICU at Home</Text>
        <TouchableOpacity
          onPress={() =>
            showToast(
              'Dr Jhatka Medicare ICU at Home link copied: https://www.drjhatka.com/services/icu-at-home'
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
            <Image source={AppAssets.icuPromo} style={styles.bannerImg} resizeMode="cover" />
          </View>

          {/* Pricing Strip */}
          <View style={styles.pricingStrip}>
            <View style={{ flex: 1 }}>
              <Text style={styles.pricingLabel}>Transparent Website Pricing</Text>
              <Text style={styles.pricingValue}>Starts at ₹1,999 / day</Text>
            </View>
            <TouchableOpacity
              onPress={() => showToast('Fill the assessment form below to schedule clinical evaluation.')}
              style={styles.assessBtn}
            >
              <Text style={styles.assessBtnText}>Book Assessment</Text>
            </TouchableOpacity>
          </View>

          {/* About */}
          <Text style={styles.sectionHeading}>About ICU at Home</Text>
          <Text style={styles.aboutText}>
            Dr Jhatka Medicare brings hospital-grade critical care infrastructure right into the warmth of your home. Patients recover faster surrounded by family, with near-zero risk of hospital-acquired infections (HAIs) and up to 70% lower costs than hospital ICU admissions.
          </Text>

          {/* Who Needs */}
          <Text style={styles.sectionHeading}>Who Needs ICU at Home?</Text>
          <View style={styles.pillsWrap}>
            {[
              { label: 'Tracheostomy Care', icon: 'air' },
              { label: 'Ventilator Dependent', icon: 'precision-manufacturing' },
              { label: 'Stroke & Paralysis', icon: 'accessibility' },
              { label: 'Post-Cardiac Surgery', icon: 'favorite' },
              { label: 'Coma / Semi-Coma', icon: 'bed' },
              { label: 'Elderly Critical Care', icon: 'elderly' },
              { label: 'Oncology Palliative', icon: 'shield' },
            ].map((p) => (
              <View key={p.label} style={styles.conditionPill}>
                <MaterialIcons
                  name={p.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                  size={14}
                  color={AppColors.primaryDark}
                />
                <Text style={styles.conditionText}>{p.label}</Text>
              </View>
            ))}
          </View>

          {/* Care Tiers */}
          <Text style={styles.sectionHeading}>Select ICU Care Tier</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tiersScroll}
          >
            {careTiers.map((tier, idx) => {
              const isSelected = selectedTierIdx === idx;
              return (
                <TouchableOpacity
                  key={tier.title}
                  activeOpacity={0.85}
                  onPress={() => setSelectedTierIdx(idx)}
                  style={[
                    styles.tierCard,
                    isSelected ? styles.tierCardSelected : styles.tierCardDefault,
                  ]}
                >
                  <View style={styles.tierTop}>
                    <View
                      style={[
                        styles.tierIconCircle,
                        { backgroundColor: isSelected ? AppColors.primaryDark : AppColors.mintIconBg },
                      ]}
                    >
                      <AppIcon
                        name={tier.icon}
                        size={20}
                        color={isSelected ? '#FFFFFF' : AppColors.primaryDark}
                      />
                    </View>
                    <Text style={styles.tierPrice}>
                      ₹{tier.price}
                      {tier.unit}
                    </Text>
                  </View>
                  <Text style={styles.tierTitle}>{tier.title}</Text>
                  <Text style={styles.tierSub} numberOfLines={2}>
                    {tier.subtitle}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Active Tier Features */}
          <View style={styles.tierFeaturesBox}>
            <Text style={styles.tierFeaturesTitle}>What is included in {activeTier.title}:</Text>
            {activeTier.features.map((f) => (
              <View key={f} style={styles.featRow}>
                <MaterialIcons name="check-circle" size={16} color={AppColors.primaryDark} />
                <Text style={styles.featText}>{f}</Text>
              </View>
            ))}
          </View>

          {/* Equipment Checklist */}
          <Text style={styles.sectionHeading}>Hospital-Grade ICU Equipment Checklist</Text>
          <Text style={styles.equipSub}>Select equipment required for your home setup:</Text>
          {Object.keys(equipment).map((eq) => (
            <TouchableOpacity
              key={eq}
              onPress={() => setEquipment((prev) => ({ ...prev, [eq]: !prev[eq] }))}
              style={styles.equipRow}
            >
              <Text style={styles.equipText}>{eq}</Text>
              <MaterialIcons
                name={equipment[eq] ? 'check-box' : 'check-box-outline-blank'}
                size={22}
                color={equipment[eq] ? AppColors.primaryDark : AppColors.textLight}
              />
            </TouchableOpacity>
          ))}

          {/* How It Works */}
          <Text style={styles.sectionHeading}>How ICU at Home Works</Text>
          {[
            {
              step: '1',
              title: 'Clinical Assessment',
              desc: 'Our intensivist reviews medical records and evaluates home setup readiness.',
            },
            {
              step: '2',
              title: 'Equipment Setup (4-6 Hours)',
              desc: 'Biomedical engineers transport and install all ICU devices, bed & power backup.',
            },
            {
              step: '3',
              title: 'Deployment of ICU Team',
              desc: 'Critical care trained nurse takes charge with sterile protocols and chart monitoring.',
            },
            {
              step: '4',
              title: '24/7 Monitoring & Rounds',
              desc: 'Continuous vital streaming to tele-ICU command with daily specialist doctor visits.',
            },
          ].map((s) => (
            <View key={s.step} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNum}>{s.step}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepDesc}>{s.desc}</Text>
              </View>
            </View>
          ))}

          {/* Assessment Form */}
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <View style={styles.formIconCircle}>
                <MaterialIcons name="assignment" size={20} color={AppColors.primaryDark} />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.formTitle}>Book Home ICU Assessment</Text>
                <Text style={styles.formSub}>Doctor visit & technical feasibility check</Text>
              </View>
            </View>
            <View style={styles.formDivider} />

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
                placeholder="Contact Phone Number"
                keyboardType="phone-pad"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <View style={styles.iconInput}>
              <MaterialIcons name="medical-information" size={20} color={AppColors.textMedium} />
              <TextInput
                value={diagnosis}
                onChangeText={setDiagnosis}
                placeholder="Patient Medical Condition / Diagnosis"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <Text style={styles.shiftLabel}>Nursing Shift Required</Text>
            {[
              '12 Hours Day Shift',
              '12 Hours Night Shift',
              '24 Hours Residential Nurse',
            ].map((sh) => {
              const active = selectedShift === sh;
              return (
                <TouchableOpacity
                  key={sh}
                  onPress={() => setSelectedShift(sh)}
                  style={[styles.shiftChip, active && styles.shiftChipActive]}
                >
                  <MaterialIcons
                    name="access-time"
                    size={16}
                    color={active ? '#FFFFFF' : AppColors.primaryDark}
                  />
                  <Text style={[styles.shiftText, active && { color: '#FFFFFF' }]}>{sh}</Text>
                </TouchableOpacity>
              );
            })}

            <View style={[styles.iconInput, { marginTop: 8 }]}>
              <MaterialIcons name="home" size={20} color={AppColors.textMedium} />
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Home Installation Address"
                placeholderTextColor={AppColors.textLight}
                style={styles.iconTextInput}
              />
            </View>

            <TouchableOpacity
              onPress={() => setDayOffset((d) => (d + 1) % 7)}
              style={styles.dateButton}
            >
              <MaterialIcons name="calendar-today" size={18} color={AppColors.primaryDark} />
              <Text style={styles.dateButtonText}>
                Assessment Date: {formatDdMmmYyyy(assessmentDate)} (Tap to change)
              </Text>
            </TouchableOpacity>

            <Text style={[styles.shiftLabel, { marginTop: 14 }]}>Setup Urgency</Text>
            {START_URGENCY_OPTIONS.map((urg) => {
              const active = timeToStart === urg;
              return (
                <TouchableOpacity
                  key={urg}
                  onPress={() => setTimeToStart(urg)}
                  style={[styles.shiftChip, active && styles.shiftChipActive]}
                >
                  <MaterialIcons
                    name="bolt"
                    size={16}
                    color={active ? '#FFFFFF' : AppColors.primaryDark}
                  />
                  <Text style={[styles.shiftText, active && { color: '#FFFFFF' }]}>{urg}</Text>
                </TouchableOpacity>
              );
            })}

            <Text style={[styles.shiftLabel, { marginTop: 12 }]}>Payment Option</Text>
            {[
              { label: 'Pay After Assessment / Cash', value: false, icon: 'payments' },
              { label: 'Pay Advance Online (Razorpay UPI/Card)', value: true, icon: 'account-balance-wallet' },
            ].map((opt) => {
              const active = payOnline === opt.value;
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setPayOnline(opt.value)}
                  style={[styles.shiftChip, active && styles.shiftChipActive]}
                >
                  <MaterialIcons
                    name={opt.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                    size={16}
                    color={active ? '#FFFFFF' : AppColors.primaryDark}
                  />
                  <Text style={[styles.shiftText, active && { color: '#FFFFFF' }]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* FAQs */}
          <Text style={styles.sectionHeading}>Frequently Asked Questions</Text>
          {FAQS.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <TouchableOpacity
                key={faq.q}
                onPress={() => setExpandedFaq(isOpen ? null : idx)}
                style={styles.faqRow}
              >
                <View style={styles.faqTop}>
                  <Text style={styles.faqQ}>{faq.q}</Text>
                  <MaterialIcons
                    name={isOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                    size={20}
                    color={AppColors.textMedium}
                  />
                </View>
                {isOpen && <Text style={styles.faqA}>{faq.a}</Text>}
              </TouchableOpacity>
            );
          })}

          {/* Footer Note */}
          <View style={styles.footerNote}>
            <MaterialIcons name="info-outline" size={20} color={AppColors.textMedium} />
            <Text style={styles.footerNoteText}>
              Verified Dr Jhatka Medicare ICU Service. Official pricing starts at ₹1,999/day: https://www.drjhatka.com/services/icu-at-home
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Sticky Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.planLabel}>Selected Care Plan</Text>
          <View style={styles.planRow}>
            <Text style={styles.planPrice}>₹{activeTier.price}</Text>
            <Text style={styles.planUnit}>{activeTier.unit}</Text>
          </View>
        </View>
        <TouchableOpacity activeOpacity={0.85} disabled={isSubmitting} onPress={onBookAssessment} style={styles.bookBtn}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <MaterialIcons name="calendar-month" size={18} color="#FFFFFF" />
              <Text style={styles.bookBtnText}>Book ICU Setup</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  pricingStrip: {
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pricingLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  pricingValue: { fontFamily: FontFamily.extraBold, fontSize: 16, color: AppColors.primaryDark },
  assessBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  assessBtnText: { fontFamily: FontFamily.bold, fontSize: 13, color: '#FFFFFF' },
  sectionHeading: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: AppColors.textDark,
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  aboutText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  pillsWrap: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16 },
  conditionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  conditionText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.primaryDark, marginLeft: 6 },
  tiersScroll: { paddingHorizontal: 16, paddingVertical: 4 },
  tierCard: {
    width: 220,
    height: 158,
    borderRadius: 16,
    padding: 14,
    marginRight: 12,
    justifyContent: 'space-between',
    ...createShadow('#000000', 0.04, 8, 3, 2),
  },
  tierCardSelected: {
    backgroundColor: AppColors.mintBackground,
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
  },
  tierCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  tierTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tierIconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tierPrice: { fontFamily: FontFamily.extraBold, fontSize: 14, color: AppColors.primaryDark },
  tierTitle: { fontFamily: FontFamily.extraBold, fontSize: 15, color: AppColors.textDark },
  tierSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  tierFeaturesBox: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 16,
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  tierFeaturesTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark, marginBottom: 8 },
  featRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  featText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginLeft: 8 },
  equipSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, paddingHorizontal: 16, marginBottom: 6 },
  equipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  equipText: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark, marginRight: 12 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 6 },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' },
  stepTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  stepDesc: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  formCard: {
    marginHorizontal: 16,
    marginTop: 20,
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: AppColors.mintBorder,
    ...createShadow(AppColors.primaryDark, 0.06, 10, 4, 3),
  },
  formHeader: { flexDirection: 'row', alignItems: 'center' },
  formIconCircle: { padding: 8, borderRadius: 20, backgroundColor: AppColors.mintIconBg },
  formTitle: { fontFamily: FontFamily.extraBold, fontSize: 16, color: AppColors.textDark },
  formSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  formDivider: { height: 1, backgroundColor: AppColors.mintBorder, marginVertical: 14 },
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
  shiftLabel: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.textMedium, marginBottom: 6 },
  shiftChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 6,
  },
  shiftChipActive: { backgroundColor: AppColors.primaryDark, borderColor: AppColors.primaryDark },
  shiftText: { fontFamily: FontFamily.semiBold, fontSize: 12.5, color: AppColors.textDark, marginLeft: 8 },
  dateButton: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: AppColors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dateButtonText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.primaryDark, marginLeft: 8 },
  faqRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  faqTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQ: { flex: 1, fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark, marginRight: 8 },
  faqA: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, lineHeight: 18, marginTop: 8 },
  footerNote: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 12,
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerNoteText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginLeft: 10 },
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
  planLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  planRow: { flexDirection: 'row', alignItems: 'baseline' },
  planPrice: { fontFamily: FontFamily.extraBold, fontSize: 20, color: AppColors.primaryDark },
  planUnit: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginLeft: 4 },
  bookBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookBtnText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginLeft: 8 },
});
