import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, AppGradients, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import { LocalStorageRepository, PhysioDraft } from '../repositories/localStorage';
import { PhysiotherapyData } from '../repositories/physiotherapyData';
import { bookingsApi } from '../services/bookingsApi';
import { catalogApi } from '../services/catalogApi';
import { BookingModel, PhysioDepartment, PhysioPackage, PhysioProblem, ServiceModel } from '../types/models';
import { AppIcon } from '../components/AppIcon';

type Props = NativeStackScreenProps<RootStackParamList, 'PhysiotherapyService'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const REL_SLIDE_WIDTH = Math.round(SCREEN_WIDTH * 0.78);
const PHYSIO_DATE_CHOICES = [
  { label: 'Today', offsetDays: 0 },
  { label: 'Tomorrow', offsetDays: 1 },
  { label: 'In 2 Days', offsetDays: 2 },
];
const PHYSIO_TIME_SLOTS = ['09:00 AM - 10:00 AM', '10:00 AM - 11:00 AM', '04:00 PM - 05:00 PM'];

const isValidObjectId = (id?: string | null): id is string =>
  Boolean(id && /^[0-9a-fA-F]{24}$/.test(id));

export const PhysiotherapyServiceScreen: React.FC<Props> = ({ navigation, route }) => {
  const initialCondition = route.params?.initialCondition;
  const {
    user,
    healthCard,
    selectedCity,
    servicesCatalog,
    cartItems,
    cartItemCount,
    cartSubtotal,
    couponDiscount,
    cartTotalAmount,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    addBooking,
    markBookingPaid,
    showToast,
  } = useApp();

  const [departmentsList, setDepartmentsList] = useState<PhysioDepartment[]>(PhysiotherapyData.departments);
  const [packagesList, setPackagesList] = useState<PhysioPackage[]>(PhysiotherapyData.standardPackages);
  const [problemsLoading, setProblemsLoading] = useState(false);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedDepartment, setSelectedDepartment] = useState<PhysioDepartment>(
    PhysiotherapyData.departments[0]
  );
  const [selectedProblem, setSelectedProblem] = useState<PhysioProblem>(
    PhysiotherapyData.departments[0].problems[0]
  );
  const [selectedPackage, setSelectedPackage] = useState<PhysioPackage>(
    PhysiotherapyData.standardPackages[2]
  );
  const [isCustomPackage, setIsCustomPackage] = useState(false);
  const [customSessions, setCustomSessions] = useState(10);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState<'full' | 'partial' | 'offline' | 'online'>('partial');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [policyExpanded, setPolicyExpanded] = useState<Record<string, boolean>>({
    terms: false,
    service: false,
    cancellation: false,
    privacy: false,
  });

  const [detailsTabIndex, setDetailsTabIndex] = useState(0);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [expandedFaqIdx, setExpandedFaqIdx] = useState<number | null>(null);
  const [packageTabIndex, setPackageTabIndex] = useState(0);

  const [patientName, setPatientName] = useState(
    user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient'
  );
  const [patientPhone, setPatientPhone] = useState(user.phone || healthCard.phone || '');
  const [address, setAddress] = useState(
    user.address || healthCard.address || 'Lucknow, Uttar Pradesh'
  );
  const [selectedDateChoice, setSelectedDateChoice] = useState(PHYSIO_DATE_CHOICES[1]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(PHYSIO_TIME_SLOTS[1]);

  const [savedDraft, setSavedDraft] = useState<PhysioDraft | null>(null);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [addOtherModalVisible, setAddOtherModalVisible] = useState(false);

  const [confirmedBookingId, setConfirmedBookingId] = useState('DJM-0145');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingModel | null>(null);
  const [lastTotal, setLastTotal] = useState(5499);
  const [lastPaid, setLastPaid] = useState(1999);
  const [lastRemaining, setLastRemaining] = useState(3500);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingPhysioBookingIdRef = useRef<string | null>(null);
  const { startRazorpayCheckout } = useRazorpayCheckout();

  useEffect(() => {
    setPatientName((prev) => {
      if (prev && prev !== 'Patient') return prev;
      if (user.name && user.name !== 'Patient') return user.name;
      if (healthCard.name && healthCard.name !== 'Pintu Singh') return healthCard.name;
      return prev;
    });

    const validUserPhone = (user.phone || '').replace(/\D/g, '').length >= 10 ? user.phone : '';
    const validCardPhone =
      (healthCard.phone || '').replace(/\D/g, '').length >= 10 && user.patientId ? healthCard.phone : '';
    if (validUserPhone || validCardPhone) {
      setPatientPhone((prev) => (prev.replace(/\D/g, '').length >= 10 ? prev : validUserPhone || validCardPhone));
    }

    if (user.address) {
      setAddress((prev) => (!prev || prev === 'Lucknow, Uttar Pradesh' ? user.address : prev));
    }
  }, [healthCard.name, healthCard.phone, user.address, user.name, user.patientId, user.phone]);

  const relatedScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sliderIndexRef = useRef(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogApi.getPhysioDepartments().catch(() => PhysiotherapyData.departments),
      catalogApi.getPhysioPackages().catch(() => PhysiotherapyData.standardPackages),
    ]).then(([depts, pkgs]) => {
      if (!active) return;
      if (depts.length > 0) {
        setDepartmentsList(depts);
        setSelectedDepartment((prev) =>
          depts.find((d) => d.id === prev.id) ?? depts[0]
        );
      }
      if (pkgs.length > 0) {
        setPackagesList(pkgs);
        setSelectedPackage((prev) =>
          pkgs.find((p) => p.id === prev.id) ?? pkgs[Math.min(2, pkgs.length - 1)]
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const loadDepartmentProblems = useCallback(async (dept: PhysioDepartment): Promise<PhysioDepartment> => {
    if (!isValidObjectId(dept.id)) {
      return dept;
    }
    setProblemsLoading(true);
    try {
      const { problems } = await catalogApi.getPhysioConditionsForDepartment(dept.id);
      if (problems.length > 0) {
        const updatedDept: PhysioDepartment = { ...dept, problems };
        setDepartmentsList((prev) => prev.map((d) => (d.id === dept.id ? updatedDept : d)));
        return updatedDept;
      }
    } catch {
      // Fallback to bundled department problems
    } finally {
      setProblemsLoading(false);
    }
    return dept;
  }, []);

  useEffect(() => {
    if (initialCondition && initialCondition.trim()) {
      const cond = initialCondition.toLowerCase();
      for (const dept of departmentsList) {
        for (const prob of dept.problems) {
          if (
            cond.includes(prob.name.toLowerCase()) ||
            cond.includes(prob.hindiName.toLowerCase()) ||
            (cond.includes('knee') && prob.id.includes('knee')) ||
            (cond.includes('back') && prob.id.includes('back')) ||
            (cond.includes('shoulder') && prob.id.includes('shoulder')) ||
            (cond.includes('paralysis') && prob.id.includes('paralysis')) ||
            (cond.includes('surgery') && prob.id.includes('tkr'))
          ) {
            setSelectedDepartment(dept);
            setSelectedProblem(prob);
            setCurrentStep(3);
            break;
          }
        }
      }
    }

    (async () => {
      const draft = await LocalStorageRepository.getPhysioDraft();
      if (draft) setSavedDraft(draft);
    })();
  }, [departmentsList, initialCondition]);

  const relatedProblems = useMemo(() => {
    const related: PhysioProblem[] = [];
    for (const id of selectedProblem.relatedProblemIds) {
      const p = PhysiotherapyData.getProblemById(id);
      if (p.id !== selectedProblem.id && !related.some((r) => r.id === p.id)) {
        related.push(p);
      }
    }
    if (related.length === 0) {
      for (const p of selectedDepartment.problems) {
        if (p.id !== selectedProblem.id) related.push(p);
      }
    }
    return related;
  }, [selectedDepartment.problems, selectedProblem.id, selectedProblem.relatedProblemIds]);

  useEffect(() => {
    if (currentStep !== 2 || relatedProblems.length <= 1) return;
    const timer = setInterval(() => {
      sliderIndexRef.current = (sliderIndexRef.current + 1) % relatedProblems.length;
      relatedScrollRef.current?.scrollTo({
        x: sliderIndexRef.current * (REL_SLIDE_WIDTH + 12),
        animated: true,
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [currentStep, relatedProblems.length]);

  const goToStep = useCallback(
    (
      step: number,
      overrides?: { dept?: PhysioDepartment; prob?: PhysioProblem }
    ) => {
      const dept = overrides?.dept ?? selectedDepartment;
      const prob = overrides?.prob ?? selectedProblem;
      setCurrentStep(step);
      LocalStorageRepository.savePhysioDraft({
        stepIndex: step,
        departmentId: dept.id,
        problemId: prob.id,
        packageId: selectedPackage.id,
        isCustomPackage,
        customSessions,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        address: address.trim(),
      });
    },
    [
      address,
      customSessions,
      isCustomPackage,
      patientName,
      patientPhone,
      selectedDepartment,
      selectedPackage.id,
      selectedProblem,
    ]
  );

  const onBackPressed = useCallback(() => {
    if (currentStep > 0) {
      if (currentStep === 8) {
        navigation.goBack();
      } else {
        goToStep(currentStep - 1);
      }
    } else {
      navigation.goBack();
    }
  }, [currentStep, goToStep, navigation]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (currentStep === 0) return false;
      onBackPressed();
      return true;
    });
    return () => sub.remove();
  }, [currentStep, onBackPressed]);

  const currentEffectivePrice = isCustomPackage
    ? PhysiotherapyData.calculateCustomPrice(customSessions)
    : selectedPackage.price;

  const restoreDraft = () => {
    if (!savedDraft) return;
    const dept =
      departmentsList.find((d) => d.id === savedDraft.departmentId) ??
      PhysiotherapyData.getDepartmentById(savedDraft.departmentId);
    const prob =
      dept.problems.find((p) => p.id === savedDraft.problemId) ??
      PhysiotherapyData.getProblemById(savedDraft.problemId);
    const pkg =
      packagesList.find((p) => p.id === savedDraft.packageId) ??
      packagesList[Math.min(2, packagesList.length - 1)] ??
      PhysiotherapyData.standardPackages[2];
    setSelectedDepartment(dept);
    setSelectedProblem(prob);
    setSelectedPackage(pkg);
    setIsCustomPackage(savedDraft.isCustomPackage ?? false);
    setCustomSessions(savedDraft.customSessions ?? 10);
    if (savedDraft.patientName) setPatientName(savedDraft.patientName);
    if (savedDraft.patientPhone) setPatientPhone(savedDraft.patientPhone);
    if (savedDraft.address) setAddress(savedDraft.address);
    const step = savedDraft.stepIndex >= 0 && savedDraft.stepIndex < 8 ? savedDraft.stepIndex : 1;
    setSavedDraft(null);
    setCurrentStep(step);
    showToast(`Resumed booking for ${prob.name}`, { backgroundColor: AppColors.primary });
  };

  const discardDraft = () => {
    LocalStorageRepository.clearPhysioDraft();
    setSavedDraft(null);
  };

  const addCurrentServiceToCart = (showBar = true) => {
    const origPrice = isCustomPackage
      ? currentEffectivePrice * 1.25
      : selectedPackage.originalPrice ?? selectedPackage.price;
    const physioService: ServiceModel = {
      id: `physio_${selectedProblem.id}`,
      name: `Physiotherapy (${selectedProblem.name})`,
      category: 'Physiotherapy',
      shortDescription: selectedProblem.shortDescription,
      fullDescription: selectedProblem.overview,
      rating: selectedProblem.rating,
      reviewCount: selectedProblem.reviewsCount,
      basePrice: currentEffectivePrice,
      originalPrice: origPrice,
      unit: isCustomPackage ? `${customSessions} Sessions` : selectedPackage.title,
      image: selectedProblem.image,
      imageKey: selectedProblem.imageKey,
      iconName: 'accessibility-new',
      benefits: selectedProblem.included,
      relatedServiceIds: [],
      diseaseTags: [],
      packages: [
        {
          id: isCustomPackage ? `custom_${customSessions}` : selectedPackage.id,
          title: isCustomPackage ? `Custom (${customSessions} Sessions)` : selectedPackage.title,
          duration: isCustomPackage
            ? `${customSessions} Daily Sessions`
            : `${selectedPackage.sessionsCount} Sessions`,
          price: currentEffectivePrice,
          originalPrice: origPrice,
          features: selectedProblem.included,
        },
      ],
    };
    addToCart(physioService, { pkg: physioService.packages[0] });
    if (showBar) {
      showToast(`${selectedProblem.name} added to cart!`, {
        backgroundColor: AppColors.primary,
        actionLabel: 'View Cart',
        onAction: () => goToStep(5),
      });
    }
  };

  const confirmBookingAction = async () => {
    if (isSubmitting) return;
    if (!agreedToTerms) {
      const msg = 'Please tick the Terms & Conditions agreement checkbox above before confirming.';
      showToast(msg, { backgroundColor: AppColors.error });
      Alert.alert('Terms & Conditions Required', msg);
      return;
    }

    const cleanPhone = patientPhone.replace(/\D/g, '');
    if (!patientName.trim() || patientName.trim() === 'Patient' || cleanPhone.length < 10 || !address.trim()) {
      const msg = 'Please enter valid patient name, 10-digit mobile number, and address.';
      showToast(msg, { backgroundColor: AppColors.error });
      Alert.alert('Missing Details', msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const total = cartItems.length > 0 ? cartTotalAmount : currentEffectivePrice;
      const partialAdvance = 1999;
      let paid = 0;
      let rem = total;
      if (selectedPaymentOption === 'partial') {
        paid = Math.min(partialAdvance, total);
        rem = Math.max(0, total - paid);
      } else if (selectedPaymentOption === 'full' || selectedPaymentOption === 'online') {
        paid = total;
        rem = 0;
      }

      setLastTotal(total);
      setLastPaid(paid);
      setLastRemaining(rem);

      const pkgTitle = isCustomPackage ? `${customSessions} Sessions Plan` : selectedPackage.title;
      const schedIso = new Date(Date.now() + selectedDateChoice.offsetDays * 86400000).toISOString();
      const payMethodLabel =
        selectedPaymentOption === 'partial'
          ? `Partial Advance (Paid ₹${Math.round(paid)}, Due ₹${Math.round(rem)})`
          : selectedPaymentOption === 'offline'
          ? 'Pay on Arrival (Cash/UPI)'
          : 'Online Payment (UPI/Cards)';

      let newId = pendingPhysioBookingIdRef.current;
      if (!newId) {
        const mongoPatient = await bookingsApi.ensurePhysioPatient({
          name: patientName.trim(),
          mobile: cleanPhone.slice(-10),
          email: user.email || undefined,
          address: address.trim(),
        });

        const physioBook = await bookingsApi.createPhysioBooking({
          patientId: mongoPatient._id,
          patientName: patientName.trim(),
          mobile: cleanPhone.slice(-10),
          departmentId: isValidObjectId(selectedDepartment.id) ? selectedDepartment.id : undefined,
          conditionId: isValidObjectId(selectedProblem.id) ? selectedProblem.id : undefined,
          packageId: !isCustomPackage && isValidObjectId(selectedPackage.id) ? selectedPackage.id : undefined,
          totalAmount: total,
          preferredDate: schedIso.split('T')[0],
          preferredTime: selectedTimeSlot,
          address: address.trim(),
          notes: `${selectedDepartment.name} - ${selectedProblem.name} (${pkgTitle})`,
          paymentMethod: selectedPaymentOption === 'offline' ? 'Offline' : 'Online',
          overrideDuplicate: true,
        });
        newId = physioBook.bookingId;
        pendingPhysioBookingIdRef.current = newId;
      }

      if (paid > 0) {
        const rzp = await startRazorpayCheckout({
          bookingId: newId,
          amount: paid,
          patientName: patientName.trim(),
          patientPhone: cleanPhone.slice(-10),
          patientEmail: user.email,
          description: `Physiotherapy: ${selectedProblem.name} (${pkgTitle})`,
        });

        if (!rzp.success) {
          const payMsg = rzp.error || 'Payment was not completed. Please try again.';
          showToast(payMsg, { backgroundColor: AppColors.error });
          Alert.alert('Payment Incomplete', payMsg);
          return;
        }
      }

      setConfirmedBookingId(newId);

      const booking: BookingModel = {
        id: newId,
        serviceName: `Physiotherapy (${selectedProblem.name})`,
        serviceImage: selectedProblem.imageKey,
        packageTitle: pkgTitle,
        quantity: 1,
        amountPaid: paid,
        bookingDate: new Date().toISOString(),
        scheduledDate: schedIso,
        scheduledTime: selectedTimeSlot,
        patientName: patientName.trim(),
        patientAge: String(user.age ?? healthCard.age ?? 35),
        patientGender: user.gender || healthCard.gender || 'Female',
        patientPhone: cleanPhone.slice(-10),
        address: address.trim(),
        city: selectedCity || 'Lucknow',
        paymentMethod: paid > 0 ? `Razorpay (${payMethodLabel})` : payMethodLabel,
        status: 'Booking Confirmed',
        partnerName: 'Dr. Vivek Srivastava',
        partnerPhone: '+91 80050 12345',
        partnerRole: 'Senior Clinical Physiotherapist',
        partnerEta: `Confirmed for ${selectedDateChoice.label}`,
      };

      pendingPhysioBookingIdRef.current = null;
      setConfirmedBooking(booking);
      await addBooking(booking);
      if (paid > 0) {
        markBookingPaid(newId, paid, 'Razorpay');
      }
      clearCart();
      await LocalStorageRepository.clearPhysioDraft();
      setCurrentStep(8);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete physiotherapy booking.';
      showToast(msg, { backgroundColor: AppColors.error });
      Alert.alert('Booking Failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAppBarTitle = () => {
    switch (currentStep) {
      case 0:
        return 'Physiotherapy at Home';
      case 1:
        return 'Choose Department';
      case 2:
        return selectedDepartment.name;
      case 3:
        return `${selectedProblem.name} Care`;
      case 4:
        return 'Choose Package';
      case 5:
        return 'Your Cart';
      case 6:
        return 'Payment Options';
      case 7:
        return 'Terms & Conditions';
      case 8:
        return 'Booking Confirmed';
      default:
        return 'Physiotherapy';
    }
  };

  const deptCardWidth = (SCREEN_WIDTH - 32 - 12) / 2;

  return (
    <SafeAreaView style={styles.container}>
      {/* AppBar + Progress */}
      <View style={styles.appBar}>
        <TouchableOpacity onPress={onBackPressed} style={styles.backBtn}>
          <MaterialIcons name="arrow-back-ios-new" size={20} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle} numberOfLines={1}>
          {getAppBarTitle()}
        </Text>
        {currentStep < 8 && (
          <TouchableOpacity
            onPress={() => showToast('Physiotherapy Desk: +91 80050 12345 (Lucknow HQ)')}
            style={{ padding: 4 }}
          >
            <MaterialIcons name="phone-in-talk" size={22} color={AppColors.primary} />
          </TouchableOpacity>
        )}
      </View>
      {currentStep < 8 && (
        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, { width: `${((currentStep + 1) / 8) * 100}%` }]}
          />
        </View>
      )}

      {/* STEP 0: LANDING */}
      {currentStep === 0 && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad16}>
          {savedDraft && (
            <View style={styles.resumeCard}>
              <View style={styles.resumeHeader}>
                <MaterialIcons name="history" size={20} color={AppColors.primary} />
                <Text style={styles.resumeTitle}>Resume Booking (Smart Save)</Text>
                <TouchableOpacity onPress={discardDraft}>
                  <MaterialIcons name="close" size={18} color={AppColors.textMedium} />
                </TouchableOpacity>
              </View>
              <Text style={styles.resumeSub}>
                You have an unfinished booking for{' '}
                {PhysiotherapyData.getProblemById(savedDraft.problemId).name}. Continue where you
                left off?
              </Text>
              <View style={styles.resumeActions}>
                <TouchableOpacity onPress={restoreDraft} style={styles.resumeBtn}>
                  <MaterialIcons name="play-arrow" size={16} color="#FFFFFF" />
                  <Text style={styles.resumeBtnText}>Resume Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={discardDraft} style={styles.discardBtn}>
                  <Text style={styles.discardText}>Start Fresh</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <LinearGradient
            colors={AppGradients.physioHero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroDecorCircle} />
            <View style={styles.heroBadge}>
              <MaterialIcons name="verified" size={14} color="#FFFFFF" />
              <Text style={styles.heroBadgeText}>Certified Clinical Physiotherapists</Text>
            </View>
            <Text style={styles.heroTitle}>Physiotherapy{'\n'}at Home</Text>
            <Text style={styles.heroSub}>
              Pain Relief, Better Mobility & Independent Living.
            </Text>

            {[
              'Pain Relief & Joint Mobility',
              'Recovery After Injury / Surgery',
              '60 Mins Dedicated Home Session',
            ].map((b) => (
              <View key={b} style={styles.heroBulletRow}>
                <MaterialIcons name="check-circle" size={16} color={AppColors.mintStroke} />
                <Text style={styles.heroBulletText}>{b}</Text>
              </View>
            ))}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => goToStep(1)}
              style={styles.heroCta}
            >
              <Text style={styles.heroCtaText}>Book Now</Text>
              <MaterialIcons name="arrow-forward" size={18} color={AppColors.primaryDark} />
            </TouchableOpacity>
          </LinearGradient>

          <Text style={styles.sectionTitle}>Why Choose Our Home Physiotherapy?</Text>
          <View style={styles.featGridRow}>
            <View style={styles.featCard}>
              <MaterialIcons name="medical-services" size={24} color={AppColors.primary} />
              <Text style={styles.featTitle}>Licensed Doctors</Text>
              <Text style={styles.featSub}>BPT & MPT Specialists</Text>
            </View>
            <View style={{ width: 10 }} />
            <View style={styles.featCard}>
              <MaterialIcons name="home-work" size={24} color={AppColors.primary} />
              <Text style={styles.featTitle}>At Your Home</Text>
              <Text style={styles.featSub}>No travel or waiting</Text>
            </View>
          </View>
          <View style={[styles.featGridRow, { marginTop: 10 }]}>
            <View style={styles.featCard}>
              <MaterialIcons name="electric-bolt" size={24} color={AppColors.primary} />
              <Text style={styles.featTitle}>Modern Modalities</Text>
              <Text style={styles.featSub}>IFT, TENS & Ultrasound</Text>
            </View>
            <View style={{ width: 10 }} />
            <View style={styles.featCard}>
              <MaterialIcons name="currency-rupee" size={24} color={AppColors.primary} />
              <Text style={styles.featTitle}>Affordable Care</Text>
              <Text style={styles.featSub}>From ₹499/session</Text>
            </View>
          </View>

          <View style={styles.otherHeader}>
            <Text style={styles.otherTitle}>Other Services</Text>
            <Text style={styles.otherBrand}>Dr Jhatka Medicare</Text>
          </View>
          <View style={styles.otherRow}>
            {[
              { title: 'Doctor at Home', icon: 'medical-services', color: '#0284C7' },
              { title: 'Nursing at Home', icon: 'personal-injury', color: '#0D9488' },
              { title: 'Lab Test at Home', icon: 'biotech', color: '#7C3AED' },
            ].map((o, i) => (
              <View key={o.title} style={[styles.otherTile, i < 2 && { marginRight: 10 }]}>
                <View style={[styles.otherCircle, { backgroundColor: `${o.color}1F` }]}>
                  <MaterialIcons
                    name={o.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                    size={18}
                    color={o.color}
                  />
                </View>
                <Text style={styles.otherTileTitle}>{o.title}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* STEP 1: DEPARTMENTS */}
      {currentStep === 1 && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad16}>
          <Text style={styles.step2Heading}>Select Department</Text>
          <Text style={styles.step2Sub}>अपनी जरूरत चुनें (6 Specialized Categories)</Text>

          <View style={styles.deptGrid}>
            {departmentsList.map((dept) => {
              const isSelected = selectedDepartment.id === dept.id;
              return (
                <TouchableOpacity
                  key={dept.id}
                  activeOpacity={0.85}
                  onPress={async () => {
                    const updatedDept = await loadDepartmentProblems(dept);
                    setSelectedDepartment(updatedDept);
                    setSelectedProblem(updatedDept.problems[0]);
                    goToStep(2, { dept: updatedDept, prob: updatedDept.problems[0] });
                  }}
                  style={[
                    styles.deptCard,
                    { width: deptCardWidth },
                    isSelected ? styles.deptCardSelected : styles.deptCardDefault,
                  ]}
                >
                  <View
                    style={[
                      styles.deptIconCircle,
                      { backgroundColor: isSelected ? AppColors.primary : AppColors.mintIconBg },
                    ]}
                  >
                    <AppIcon
                      name={dept.iconName}
                      size={28}
                      color={isSelected ? '#FFFFFF' : AppColors.primary}
                    />
                  </View>
                  <Text
                    style={[
                      styles.deptName,
                      { color: isSelected ? AppColors.primaryDark : AppColors.textDark },
                    ]}
                  >
                    {dept.name}
                  </Text>
                  <Text
                    style={[
                      styles.deptHindi,
                      { color: isSelected ? AppColors.primary : AppColors.textMedium },
                    ]}
                  >
                    {dept.hindiName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setHelpModalVisible(true)}
            style={styles.helpBanner}
          >
            <View style={styles.helpIconCircle}>
              <MaterialIcons name="headset-mic" size={20} color={AppColors.primary} />
            </View>
            <View style={{ flex: 1, marginHorizontal: 14 }}>
              <Text style={styles.helpTitle}>Not Sure? Help Me Choose</Text>
              <Text style={styles.helpSub}>Click here to find your exact therapy department</Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={16} color={AppColors.primary} />
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* STEP 2: PROBLEMS + AUTO SLIDER */}
      {currentStep === 2 && (
        <View style={{ flex: 1 }}>
          <View style={styles.probTabsRow}>
            <View style={styles.probTabActive}>
              <Text style={styles.probTabActiveText}>
                Problems ({selectedDepartment.problems.length})
              </Text>
            </View>
            <View style={styles.probTabInactive}>
              <Text style={styles.probTabInactiveText}>Related Services</Text>
            </View>
          </View>
          <View style={styles.hairline} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad16}>
            {problemsLoading ? (
              <View style={{ paddingVertical: 28, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={AppColors.primary} />
              </View>
            ) : (
              selectedDepartment.problems.map((problem) => {
              const isSelected = selectedProblem.id === problem.id;
              return (
                <TouchableOpacity
                  key={problem.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedProblem(problem);
                    goToStep(3, { prob: problem });
                  }}
                  style={[
                    styles.problemCard,
                    isSelected ? styles.problemCardSelected : styles.problemCardDefault,
                  ]}
                >
                  <Image source={problem.image} style={styles.problemThumb} resizeMode="cover" />
                  <View style={{ flex: 1, marginHorizontal: 14 }}>
                    <Text style={styles.problemName}>{problem.name}</Text>
                    <Text style={styles.problemHindi}>({problem.hindiName})</Text>
                    <View style={styles.problemRatingRow}>
                      <MaterialIcons name="star-rate" size={16} color={AppColors.starGold} />
                      <Text style={styles.problemRating}>{problem.rating}</Text>
                      <Text style={styles.problemBookings}> | {problem.bookingsCount}</Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.problemArrowCircle,
                      { backgroundColor: isSelected ? AppColors.primary : AppColors.mintBackground },
                    ]}
                  >
                    <MaterialIcons
                      name="chevron-right"
                      size={18}
                      color={isSelected ? '#FFFFFF' : AppColors.primary}
                    />
                  </View>
                </TouchableOpacity>
              );
            })
            )}

            <View style={styles.relHeaderRow}>
              <View style={styles.relIconBox}>
                <MaterialIcons name="autorenew" size={16} color="#DC2626" />
              </View>
              <Text style={styles.relHeading}>Related Problems (Auto Slider)</Text>
            </View>
            <Text style={styles.relSub}>
              जिस Problem पर click होगा, उसी से related problems automatically नीचे slider में दिखेंगी:
            </Text>

            <ScrollView
              ref={relatedScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={REL_SLIDE_WIDTH + 12}
              decelerationRate="fast"
            >
              {relatedProblems.map((rel) => (
                <TouchableOpacity
                  key={rel.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedProblem(rel);
                    goToStep(3, { prob: rel });
                  }}
                  style={[styles.relSlideCard, { width: REL_SLIDE_WIDTH }]}
                >
                  <Image source={rel.image} style={styles.relSlideImg} resizeMode="cover" />
                  <View style={{ flex: 1, marginHorizontal: 12 }}>
                    <Text style={styles.relSlideTitle} numberOfLines={1}>
                      {rel.name}
                    </Text>
                    <Text style={styles.relSlideHindi}>{rel.hindiName}</Text>
                    <View style={styles.problemRatingRow}>
                      <MaterialIcons name="star-rate" size={14} color={AppColors.starGold} />
                      <Text style={styles.relSlideRating}>{rel.rating}</Text>
                      <Text style={styles.relSlideBookings}> {rel.bookingsCount}</Text>
                    </View>
                  </View>
                  <MaterialIcons name="arrow-forward-ios" size={14} color={AppColors.primary} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </ScrollView>
        </View>
      )}

      {/* STEP 3: PROBLEM DETAILS */}
      {currentStep === 3 && (
        <View style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.detailHeroWrap}>
              <Image source={selectedProblem.image} style={styles.detailHeroImg} resizeMode="cover" />
              <View style={styles.detailHeroBadge}>
                <MaterialIcons name="star-rate" size={16} color={AppColors.starGold} />
                <Text style={styles.detailHeroRating}>
                  {selectedProblem.rating} ({selectedProblem.reviewsCount} Reviews)
                </Text>
                <Text style={styles.detailHeroBookings}> • {selectedProblem.bookingsCount}</Text>
              </View>
            </View>

            <View style={styles.pad16}>
              <Text style={styles.detailTitle}>{selectedProblem.name} Physiotherapy</Text>
              <Text style={styles.detailHindi}>({selectedProblem.hindiName})</Text>

              <View style={styles.detailTabBar}>
                {['Overview', 'Details', 'FAQs'].map((lbl, idx) => {
                  const active = detailsTabIndex === idx;
                  return (
                    <TouchableOpacity
                      key={lbl}
                      onPress={() => setDetailsTabIndex(idx)}
                      style={[styles.detailTabBtn, active && styles.detailTabBtnActive]}
                    >
                      <Text style={[styles.detailTabText, active && { color: '#FFFFFF' }]}>
                        {lbl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {detailsTabIndex === 0 && (
                <View>
                  <View style={styles.shortDescBox}>
                    <View style={styles.shortDescHeader}>
                      <MaterialIcons name="info-outline" size={18} color={AppColors.primary} />
                      <Text style={styles.shortDescLabel}>Short Description</Text>
                    </View>
                    <Text style={styles.shortDescText}>{selectedProblem.shortDescription}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setIsOverviewExpanded((v) => !v)}
                    style={styles.toggleDetailsBtn}
                  >
                    <Text style={styles.toggleDetailsText}>
                      {isOverviewExpanded ? 'Hide Details' : 'View Full Details'}
                    </Text>
                    <MaterialIcons
                      name={isOverviewExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                      size={18}
                      color={AppColors.primary}
                    />
                  </TouchableOpacity>
                  {isOverviewExpanded && (
                    <Text style={styles.overviewBody}>{selectedProblem.overview}</Text>
                  )}
                </View>
              )}

              {detailsTabIndex === 1 && (
                <View>
                  {selectedProblem.details.map((d) => (
                    <View key={d} style={styles.clinicalRow}>
                      <MaterialIcons name="arrow-right" size={22} color={AppColors.primary} />
                      <Text style={styles.clinicalText}>{d}</Text>
                    </View>
                  ))}
                </View>
              )}

              {detailsTabIndex === 2 && (
                <View>
                  {selectedProblem.faqs.map((faq, idx) => {
                    const isOpen = expandedFaqIdx === idx;
                    return (
                      <TouchableOpacity
                        key={faq.question}
                        onPress={() => setExpandedFaqIdx(isOpen ? null : idx)}
                        style={styles.faqCard}
                      >
                        <View style={styles.faqTop}>
                          <Text style={styles.faqQ}>{faq.question}</Text>
                          <MaterialIcons
                            name={isOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                            size={18}
                            color={AppColors.textMedium}
                          />
                        </View>
                        {isOpen && <Text style={styles.faqA}>{faq.answer}</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>What's Included?</Text>
              <View style={styles.includedBox}>
                {selectedProblem.included.map((inc) => (
                  <View key={inc} style={styles.includedRow}>
                    <MaterialIcons name="check-circle" size={18} color={AppColors.primary} />
                    <Text style={styles.includedText}>{inc}</Text>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.stickyBottom}>
            <View>
              <Text style={styles.startsLabel}>Starts from</Text>
              <Text style={styles.startsPrice}>₹499 / session</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => goToStep(4)}
              style={styles.selectPkgBtn}
            >
              <Text style={styles.selectPkgText}>Select Package</Text>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* STEP 4: PACKAGES OR CUSTOM */}
      {currentStep === 4 && (
        <View style={{ flex: 1 }}>
          <View style={styles.pkgSwitcher}>
            {[
              { label: 'Packages', idx: 0, custom: false },
              { label: 'Custom Package', idx: 1, custom: true },
            ].map((tab) => {
              const active = packageTabIndex === tab.idx;
              return (
                <TouchableOpacity
                  key={tab.label}
                  onPress={() => {
                    setPackageTabIndex(tab.idx);
                    setIsCustomPackage(tab.custom);
                  }}
                  style={[styles.pkgSwitchBtn, active && styles.pkgSwitchBtnActive]}
                >
                  <Text style={[styles.pkgSwitchText, active && { color: '#FFFFFF' }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad16}>
            {packageTabIndex === 0 ? (
              packagesList.map((pkg) => {
                const isSelected = !isCustomPackage && selectedPackage.id === pkg.id;
                return (
                  <TouchableOpacity
                    key={pkg.id}
                    activeOpacity={0.85}
                    onPress={() => {
                      setSelectedPackage(pkg);
                      setIsCustomPackage(false);
                    }}
                    style={[
                      styles.pkgCard,
                      isSelected ? styles.pkgCardSelected : styles.pkgCardDefault,
                    ]}
                  >
                    <View style={styles.pkgTopRow}>
                      <MaterialIcons
                        name={isSelected ? 'radio-button-checked' : 'radio-button-off'}
                        size={22}
                        color={isSelected ? AppColors.primary : AppColors.textLight}
                      />
                      <Text style={styles.pkgCardTitle}>{pkg.title}</Text>
                      {pkg.badge && (
                        <View
                          style={[
                            styles.pkgBadge,
                            {
                              backgroundColor: pkg.badge.includes('Popular')
                                ? AppColors.mintPillBg
                                : '#FEF3C7',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.pkgBadgeText,
                              {
                                color: pkg.badge.includes('Popular')
                                  ? AppColors.primaryDark
                                  : '#D97706',
                              },
                            ]}
                          >
                            {pkg.badge}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View style={{ paddingLeft: 32, marginTop: 8 }}>
                      <View style={styles.pkgPriceRow}>
                        <Text style={styles.pkgPrice}>₹{Math.round(pkg.price)}</Text>
                        {pkg.originalPrice && (
                          <Text style={styles.pkgOrigPrice}>₹{Math.round(pkg.originalPrice)}</Text>
                        )}
                      </View>
                      <Text style={styles.pkgDesc}>{pkg.description}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.customCard}>
                <Text style={styles.customTitle}>Create Your Custom Therapy Plan</Text>
                <Text style={styles.customSub}>
                  Choose the exact number of sessions prescribed by your doctor:
                </Text>

                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    onPress={() => setCustomSessions((s) => Math.max(1, s - 1))}
                    style={styles.stepperBtn}
                  >
                    <MaterialIcons name="remove" size={22} color={AppColors.primaryDark} />
                  </TouchableOpacity>
                  <View style={{ alignItems: 'center', marginHorizontal: 24 }}>
                    <Text style={styles.stepperVal}>{customSessions}</Text>
                    <Text style={styles.stepperUnit}>Sessions</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setCustomSessions((s) => Math.min(60, s + 1))}
                    style={styles.stepperBtn}
                  >
                    <MaterialIcons name="add" size={22} color={AppColors.primaryDark} />
                  </TouchableOpacity>
                </View>

                <Slider
                  value={customSessions}
                  minimumValue={1}
                  maximumValue={60}
                  step={1}
                  minimumTrackTintColor={AppColors.primary}
                  maximumTrackTintColor={AppColors.mintBorder}
                  thumbTintColor={AppColors.primary}
                  onValueChange={(val) => setCustomSessions(Math.round(val))}
                />

                <View style={styles.customSummary}>
                  <View>
                    <Text style={styles.customTotalLabel}>Total Plan Price</Text>
                    <Text style={styles.customTotalPrice}>
                      ₹{Math.round(PhysiotherapyData.calculateCustomPrice(customSessions))}
                    </Text>
                  </View>
                  <View style={styles.perSessBadge}>
                    <Text style={styles.perSessText}>
                      ₹{Math.round(PhysiotherapyData.calculateCustomPrice(customSessions) / customSessions)} / session
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.stickyBottom}>
            <TouchableOpacity
              onPress={() => addCurrentServiceToCart(true)}
              style={styles.addToCartOutline}
            >
              <MaterialIcons name="add-shopping-cart" size={18} color={AppColors.primary} />
              <Text style={styles.addToCartOutlineText}>Add to Cart</Text>
            </TouchableOpacity>
            <View style={{ width: 12 }} />
            <TouchableOpacity
              onPress={() => {
                addCurrentServiceToCart(false);
                goToStep(5);
              }}
              style={styles.bookNowSolid}
            >
              <Text style={styles.bookNowSolidText}>Book Now</Text>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* STEP 5: CART */}
      {currentStep === 5 && (
        <View style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pad16}>
            <View style={styles.cartHeadRow}>
              <Text style={styles.cartHeadTitle}>Your Cart ({cartItemCount} Services)</Text>
              {cartItems.length > 0 && (
                <TouchableOpacity onPress={clearCart}>
                  <Text style={styles.clearAllText}>Clear All</Text>
                </TouchableOpacity>
              )}
            </View>

            {cartItems.length === 0 ? (
              <View style={styles.emptyCartWrap}>
                <MaterialIcons name="shopping-cart" size={64} color={AppColors.textLight} />
                <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
                <Text style={styles.emptyCartSub}>
                  Add physiotherapy or other home healthcare services.
                </Text>
                <TouchableOpacity onPress={() => goToStep(4)} style={styles.emptyCartBtn}>
                  <Text style={styles.emptyCartBtnText}>Add Physiotherapy</Text>
                </TouchableOpacity>
              </View>
            ) : (
              cartItems.map((item) => {
                const total =
                  (item.selectedPackage ? item.selectedPackage.price : item.service.basePrice) *
                  item.quantity;
                return (
                  <View key={item.id} style={styles.step6CartCard}>
                    <Image source={item.service.image} style={styles.step6Thumb} resizeMode="cover" />
                    <View style={{ flex: 1, marginHorizontal: 12 }}>
                      <Text style={styles.step6Title} numberOfLines={1}>
                        {item.service.name}
                      </Text>
                      {item.selectedPackage && (
                        <Text style={styles.step6Pkg}>{item.selectedPackage.title}</Text>
                      )}
                      <Text style={styles.step6Price}>₹{Math.round(total)}</Text>
                    </View>
                    <View style={styles.step6QtyBox}>
                      <TouchableOpacity
                        onPress={() => updateCartQuantity(item.id, item.quantity - 1)}
                        style={{ paddingHorizontal: 8, paddingVertical: 4 }}
                      >
                        <MaterialIcons name="remove" size={16} color={AppColors.primary} />
                      </TouchableOpacity>
                      <Text style={styles.step6QtyText}>{item.quantity}</Text>
                      <TouchableOpacity
                        onPress={() => updateCartQuantity(item.id, item.quantity + 1)}
                        style={{ paddingHorizontal: 8, paddingVertical: 4 }}
                      >
                        <MaterialIcons name="add" size={16} color={AppColors.primary} />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={() => removeCartItem(item.id)} style={{ padding: 6 }}>
                      <MaterialIcons name="delete-outline" size={20} color={AppColors.error} />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}

            <TouchableOpacity
              onPress={() => setAddOtherModalVisible(true)}
              style={styles.addAnotherBtn}
            >
              <MaterialIcons name="add" size={18} color={AppColors.primary} />
              <Text style={styles.addAnotherText}>+ Add Another Service</Text>
            </TouchableOpacity>

            <View style={styles.billBox}>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Subtotal</Text>
                <Text style={styles.billVal}>₹{Math.round(cartSubtotal)}</Text>
              </View>
              {couponDiscount > 0 && (
                <View style={styles.billRow}>
                  <Text style={[styles.billLabel, { color: AppColors.success }]}>
                    Discount / Coupon
                  </Text>
                  <Text style={[styles.billVal, { color: AppColors.success }]}>
                    -₹{Math.round(couponDiscount)}
                  </Text>
                </View>
              )}
              <View style={styles.billDivider} />
              <View style={styles.billRow}>
                <Text style={styles.billTotalLabel}>Cart Total</Text>
                <Text style={styles.billTotalVal}>₹{Math.round(cartTotalAmount)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.stickyBottom}>
            <TouchableOpacity onPress={() => goToStep(6)} style={styles.fullWidthCta}>
              <Text style={styles.fullWidthCtaText}>Proceed to Payment</Text>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* STEP 6: PAYMENT OPTIONS */}
      {currentStep === 6 && (() => {
        const total = cartItems.length > 0 ? cartTotalAmount : currentEffectivePrice;
        const advance = Math.min(1999, total);
        const remaining = Math.max(0, total - advance);
        const options: Array<{
          key: 'full' | 'partial' | 'offline' | 'online';
          title: string;
          sub: string;
          badge: string;
          body: React.ReactNode;
        }> = [
          {
            key: 'full',
            title: 'Full Payment',
            sub: '(Pay total amount now)',
            badge: '100% SECURE',
            body: (
              <Text style={styles.payOptDesc}>
                Pay full amount ₹{Math.round(total)} via UPI, Cards or Net Banking.
              </Text>
            ),
          },
          {
            key: 'partial',
            title: 'Partial Payment',
            sub: '(Pay advance now, remaining later)',
            badge: 'MOST FLEXIBLE',
            body: (
              <View style={styles.partialBox}>
                <View style={styles.partialRow}>
                  <Text style={styles.partialAdvLabel}>Pay Now (Advance):</Text>
                  <Text style={styles.partialAdvVal}>₹{Math.round(advance)}</Text>
                </View>
                <View style={styles.partialRow}>
                  <Text style={styles.partialRemLabel}>Remaining Amount:</Text>
                  <Text style={styles.partialRemVal}>₹{Math.round(remaining)}</Text>
                </View>
                <Text style={styles.partialNote}>
                  Remaining balance payable at therapist home arrival (Cash/UPI).
                </Text>
              </View>
            ),
          },
          {
            key: 'offline',
            title: 'Offline Payment',
            sub: '(Pay at service time - Cash/UPI)',
            badge: 'NO ADVANCE',
            body: (
              <Text style={styles.payOptDesc}>
                No advance required. Pay full amount to your certified physical therapist upon arrival.
              </Text>
            ),
          },
          {
            key: 'online',
            title: 'Online Payment',
            sub: '(UPI / Cards / NetBanking)',
            badge: 'INSTANT CONFIRMATION',
            body: (
              <View style={styles.onlineTagsRow}>
                <View style={styles.onlineTag}>
                  <Text style={styles.onlineTagText}>UPI (GPay / PhonePe)</Text>
                </View>
                <View style={styles.onlineTag}>
                  <Text style={styles.onlineTagText}>Cards / NetBanking</Text>
                </View>
              </View>
            ),
          },
        ];

        return (
          <View style={{ flex: 1 }}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.pad16}
            >
              <Text style={styles.step2Heading}>Payment Options</Text>
              <Text style={styles.step6Sub}>
                Choose how you want to pay for your healthcare session:
              </Text>

              {options.map((opt) => {
                const isSelected = selectedPaymentOption === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    activeOpacity={0.85}
                    onPress={() => setSelectedPaymentOption(opt.key)}
                    style={[
                      styles.payCard,
                      isSelected ? styles.pkgCardSelected : styles.pkgCardDefault,
                    ]}
                  >
                    <View style={styles.pkgTopRow}>
                      <MaterialIcons
                        name={isSelected ? 'radio-button-checked' : 'radio-button-off'}
                        size={22}
                        color={isSelected ? AppColors.primary : AppColors.textLight}
                      />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.payOptTitle}>{opt.title}</Text>
                        <Text style={styles.payOptSub}>{opt.sub}</Text>
                      </View>
                      <View style={styles.payBadge}>
                        <Text style={styles.payBadgeText}>{opt.badge}</Text>
                      </View>
                    </View>
                    <View style={{ paddingLeft: 32, marginTop: 10 }}>{opt.body}</View>
                  </TouchableOpacity>
                );
              })}

              <View style={styles.schedSummaryBox}>
                <Text style={styles.schedSummaryTitle}>Patient Details, Schedule & Address</Text>

                <View style={styles.chipSwitchRow}>
                  {PHYSIO_DATE_CHOICES.map((d) => {
                    const active = selectedDateChoice.label === d.label;
                    return (
                      <TouchableOpacity
                        key={d.label}
                        onPress={() => setSelectedDateChoice(d)}
                        style={[styles.miniSchedChip, active && styles.miniSchedChipActive]}
                      >
                        <Text style={[styles.miniSchedText, active && { color: '#FFFFFF' }]}>
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.chipSwitchRow}>
                  {PHYSIO_TIME_SLOTS.map((slot) => {
                    const active = selectedTimeSlot === slot;
                    return (
                      <TouchableOpacity
                        key={slot}
                        onPress={() => setSelectedTimeSlot(slot)}
                        style={[styles.miniSchedChip, active && styles.miniSchedChipActive]}
                      >
                        <Text style={[styles.miniSchedText, active && { color: '#FFFFFF' }]}>
                          {slot}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TextInput
                  value={patientName}
                  onChangeText={setPatientName}
                  placeholder="Patient Full Name"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.physioInput}
                />
                <TextInput
                  value={patientPhone}
                  onChangeText={setPatientPhone}
                  placeholder="10-Digit Mobile Number"
                  keyboardType="phone-pad"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.physioInput}
                />
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Complete Home Address"
                  placeholderTextColor={AppColors.textLight}
                  style={[styles.physioInput, { marginBottom: 0 }]}
                />
              </View>
            </ScrollView>

            <View style={styles.stickyBottom}>
              <TouchableOpacity
                onPress={() => {
                  const cleanPhone = patientPhone.replace(/\D/g, '');
                  if (!patientName.trim() || patientName.trim() === 'Patient') {
                    showToast('Please enter patient full name.', { backgroundColor: AppColors.error });
                    return;
                  }
                  if (cleanPhone.length < 10) {
                    showToast('Please enter a valid 10-digit mobile number.', { backgroundColor: AppColors.error });
                    return;
                  }
                  if (!address.trim() || address.trim().length < 5) {
                    showToast('Please enter complete home visit address.', { backgroundColor: AppColors.error });
                    return;
                  }
                  goToStep(7);
                }}
                style={styles.fullWidthCta}
              >
                <Text style={styles.fullWidthCtaText}>Continue</Text>
                <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        );
      })()}

      {/* STEP 7: TERMS & CONDITIONS */}
      {currentStep === 7 && (
        <View style={{ flex: 1 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.pad16}
          >
            <Text style={styles.step2Heading}>Terms & Conditions</Text>
            <Text style={styles.step6Sub}>
              Please review and agree to our clinical policies before booking:
            </Text>

            {[
              {
                key: 'terms',
                icon: 'description',
                title: 'Terms & Conditions',
                content:
                  '1. All physiotherapy sessions are conducted by licensed BPT/MPT physiotherapists.\n2. Patients must provide true clinical medical history and previous diagnosis documents.\n3. The therapist reserves the right to modify exercise intensity based on clinical vitals.',
              },
              {
                key: 'service',
                icon: 'verified-user',
                title: 'Service Policy',
                content:
                  '1. Therapist will arrive within the selected time window (±15 mins).\n2. Sanitized certified electrotherapy modalities will be brought directly to your home.\n3. A responsible family member or attendant should be present during home sessions.',
              },
              {
                key: 'cancellation',
                icon: 'currency-exchange',
                title: 'Cancellation & Refund',
                content:
                  '1. Free cancellation or rescheduling up to 2 hours before the scheduled appointment slot.\n2. If canceled within 2 hours, a nominal visit fee of ₹150 applies.\n3. Unutilized package sessions are refundable on a pro-rata basis.',
              },
              {
                key: 'privacy',
                icon: 'lock-outline',
                title: 'Privacy Policy',
                content:
                  '1. Patient health records and diagnostic reports are strictly confidential under HIPAA & Indian Digital Health guidelines.\n2. Data is never shared with third parties without patient authorization.',
              },
            ].map((pol) => {
              const isOpen = policyExpanded[pol.key] ?? false;
              return (
                <View key={pol.key} style={styles.policyCard}>
                  <TouchableOpacity
                    onPress={() =>
                      setPolicyExpanded((prev) => ({ ...prev, [pol.key]: !isOpen }))
                    }
                    style={styles.policyHeaderRow}
                  >
                    <MaterialIcons
                      name={pol.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                      size={20}
                      color={AppColors.primary}
                    />
                    <Text style={styles.policyCardTitle}>{pol.title}</Text>
                    <MaterialIcons
                      name={isOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                      size={22}
                      color={AppColors.textMedium}
                    />
                  </TouchableOpacity>
                  {isOpen && (
                    <View style={styles.policyBody}>
                      <Text style={styles.policyBodyText}>{pol.content}</Text>
                    </View>
                  )}
                </View>
              );
            })}

            {(patientPhone.replace(/\D/g, '').length < 10 || !address.trim() || !patientName.trim() || patientName.trim() === 'Patient') && (
              <View style={[styles.schedSummaryBox, { marginBottom: 14 }]}>
                <Text style={styles.schedSummaryTitle}>Confirm Contact Details</Text>
                <TextInput
                  value={patientName}
                  onChangeText={setPatientName}
                  placeholder="Patient Full Name"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.physioInput}
                />
                <TextInput
                  value={patientPhone}
                  onChangeText={setPatientPhone}
                  placeholder="10-Digit Mobile Number"
                  keyboardType="phone-pad"
                  placeholderTextColor={AppColors.textLight}
                  style={styles.physioInput}
                />
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Complete Home Address"
                  placeholderTextColor={AppColors.textLight}
                  style={[styles.physioInput, { marginBottom: 0 }]}
                />
              </View>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setAgreedToTerms((v) => !v)}
              style={[styles.agreeBox, agreedToTerms && styles.agreeBoxChecked]}
            >
              <MaterialIcons
                name={agreedToTerms ? 'check-box' : 'check-box-outline-blank'}
                size={22}
                color={agreedToTerms ? AppColors.primary : AppColors.textLight}
              />
              <Text style={styles.agreeText}>
                I have read and agree to the Terms & Conditions and all applicable policies.
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.stickyBottom}>
            <TouchableOpacity
              disabled={isSubmitting}
              onPress={confirmBookingAction}
              style={[
                styles.fullWidthCta,
                (!agreedToTerms || isSubmitting) && { backgroundColor: '#94A3B8' },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.fullWidthCtaText}>Confirm Booking</Text>
                  <MaterialIcons name="check-circle" size={20} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* STEP 8: CONFIRMED */}
      {currentStep === 8 && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.confirmPad}>
          <View style={styles.confirmBadge}>
            <MaterialIcons name="check-circle" size={64} color={AppColors.primary} />
          </View>
          <Text style={styles.confirmTitle}>Booking Confirmed!</Text>
          <Text style={styles.confirmId}>Booking ID: {confirmedBookingId}</Text>

          <View style={styles.confirmBox}>
            {[
              { label: 'Service', val: 'Physiotherapy' },
              { label: 'Problem', val: selectedProblem.name },
              {
                label: 'Package',
                val: isCustomPackage ? `${customSessions} Sessions Plan` : selectedPackage.title,
              },
              { label: 'Scheduled Slot', val: `${selectedDateChoice.label} (${selectedTimeSlot})` },
            ].map((row) => (
              <View key={row.label} style={styles.confirmRow}>
                <Text style={styles.confirmRowLabel}>{row.label}</Text>
                <Text style={styles.confirmRowVal}>{row.val}</Text>
              </View>
            ))}
            <View style={styles.billDivider} />
            <View style={styles.confirmRow}>
              <Text style={styles.confirmRowLabel}>Total Amount</Text>
              <Text style={[styles.confirmRowVal, { fontFamily: FontFamily.bold }]}>
                ₹{Math.round(lastTotal)}
              </Text>
            </View>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmRowLabel}>Paid Amount</Text>
              <Text
                style={[
                  styles.confirmRowVal,
                  { fontFamily: FontFamily.bold, color: AppColors.success },
                ]}
              >
                ₹{Math.round(lastPaid)}
              </Text>
            </View>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmRowLabel}>Remaining Due</Text>
              <Text
                style={[
                  styles.confirmRowVal,
                  {
                    fontFamily: FontFamily.bold,
                    color: lastRemaining > 0 ? '#D97706' : AppColors.textMedium,
                  },
                ]}
              >
                ₹{Math.round(lastRemaining)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              if (confirmedBooking) {
                navigation.replace('Tracking', {
                  booking: confirmedBooking,
                  isFromConfirmation: true,
                });
              } else {
                navigation.goBack();
              }
            }}
            style={styles.trackApptBtn}
          >
            <MaterialIcons name="location-on" size={20} color="#FFFFFF" />
            <Text style={styles.trackApptText}>Track Appointment</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.returnHomeBtn}
          >
            <Text style={styles.returnHomeText}>View Full Details / Return Home</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Help Me Choose Modal */}
      <Modal
        visible={helpModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHelpModalVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setHelpModalVisible(false)}
          />
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <View style={styles.helpSheetIcon}>
                <MaterialIcons name="support-agent" size={28} color={AppColors.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.sheetTitle}>Physiotherapy Helpdesk</Text>
                <Text style={styles.sheetSub}>Dr Jhatka Medicare Clinical Support</Text>
              </View>
              <TouchableOpacity onPress={() => setHelpModalVisible(false)}>
                <MaterialIcons name="close" size={22} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpPrompt}>What symptoms are you experiencing?</Text>
            {[
              { label: 'Knee, Shoulder or Back Pain', deptId: 'orthopedic' },
              { label: 'Stroke, Paralysis or Numbness', deptId: 'neurological' },
              { label: 'Sports Injury or Muscle Sprain', deptId: 'sports_injury' },
              { label: 'Post-Pregnancy or Pelvic Care', deptId: 'womens_health' },
              { label: 'Elderly Balance & Fall Prevention', deptId: 'geriatric' },
              { label: 'Knee / Spine Surgery Recovery (TKR)', deptId: 'post_surgical' },
            ].map((item) => (
              <TouchableOpacity
                key={item.deptId}
                onPress={async () => {
                  setHelpModalVisible(false);
                  const baseDept =
                    departmentsList.find((d) =>
                      d.name.toLowerCase().includes(item.deptId.split('_')[0])
                    ) ?? PhysiotherapyData.getDepartmentById(item.deptId);
                  const updatedDept = await loadDepartmentProblems(baseDept);
                  setSelectedDepartment(updatedDept);
                  setSelectedProblem(updatedDept.problems[0]);
                  goToStep(2, { dept: updatedDept, prob: updatedDept.problems[0] });
                }}
                style={styles.helperChip}
              >
                <MaterialIcons name="check-circle-outline" size={18} color={AppColors.primary} />
                <Text style={styles.helperChipText}>{item.label}</Text>
                <MaterialIcons name="chevron-right" size={20} color={AppColors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Add Another Service Modal */}
      <Modal
        visible={addOtherModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddOtherModalVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setAddOtherModalVisible(false)}
          />
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { flex: 1 }]}>Add Another Service</Text>
              <TouchableOpacity onPress={() => setAddOtherModalVisible(false)}>
                <MaterialIcons name="close" size={22} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.sheetSub}>
              Bundle additional healthcare services in the same visit:
            </Text>
            <View style={{ height: 12 }} />
            {[
              {
                id: 'doc_visit_1',
                title: 'Doctor Visit at Home',
                subtitle: 'Consultation & Physical Exam',
                price: 799,
                icon: 'medical-services',
              },
              {
                id: 'nursing_1',
                title: 'Nursing Services at Home',
                subtitle: 'Vitals, Injection & Dressing Care',
                price: 699,
                icon: 'personal-injury',
              },
              {
                id: 'lab_1',
                title: 'Full Body Blood Diagnostics',
                subtitle: 'Sample collection from home',
                price: 499,
                icon: 'biotech',
              },
              {
                id: 'amb_normal',
                title: 'Normal Ambulance Service',
                subtitle: 'Emergency home transfer',
                price: 1199,
                icon: 'airport-shuttle',
              },
            ].map((tile) => (
              <View key={tile.id} style={styles.quickTile}>
                <View style={styles.quickTileIcon}>
                  <MaterialIcons
                    name={tile.icon as React.ComponentProps<typeof MaterialIcons>['name']}
                    size={24}
                    color={AppColors.primary}
                  />
                </View>
                <View style={{ flex: 1, marginHorizontal: 12 }}>
                  <Text style={styles.quickTileTitle}>{tile.title}</Text>
                  <Text style={styles.quickTileSub}>{tile.subtitle}</Text>
                  <Text style={styles.quickTilePrice}>₹{tile.price}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    const s: ServiceModel =
                      servicesCatalog.find((svc) => svc.id === tile.id) ??
                      HealthcareRepository.getServiceById(tile.id) ?? {
                      id: tile.id,
                      name: tile.title,
                      category: 'Healthcare',
                      shortDescription: tile.subtitle,
                      fullDescription: tile.subtitle,
                      rating: 4.8,
                      reviewCount: 320,
                      basePrice: tile.price,
                      originalPrice: tile.price * 1.3,
                      unit: 'Visit',
                      image: AppAssets.doctorVisitPromo,
                      imageKey: 'assets/images/doctor_visit_at_home.jpg',
                      iconName: tile.icon,
                      benefits: [],
                      packages: [],
                      relatedServiceIds: [],
                      diseaseTags: [],
                    };
                    addToCart(s);
                    setAddOtherModalVisible(false);
                    showToast(`${tile.title} added to cart!`, { backgroundColor: AppColors.primary });
                  }}
                  style={styles.quickAddBtn}
                >
                  <Text style={styles.quickAddBtnText}>Add</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 52 },
  backBtn: { padding: 6, marginRight: 8 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  progressTrack: { height: 3, backgroundColor: AppColors.mintBorder, width: '100%' },
  progressFill: { height: 3, backgroundColor: AppColors.primary },
  pad16: { padding: 16 },
  resumeCard: {
    marginBottom: 16,
    padding: 14,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    borderRadius: 16,
  },
  resumeHeader: { flexDirection: 'row', alignItems: 'center' },
  resumeTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primaryDark, marginLeft: 8 },
  resumeSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 6 },
  resumeActions: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 10,
  },
  resumeBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF', marginLeft: 4 },
  discardBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  discardText: { fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textMedium },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 24,
    ...createShadow(AppColors.primary, 0.25, 16, 8, 6),
  },
  heroDecorCircle: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  heroBadgeText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: '#FFFFFF', marginLeft: 4 },
  heroTitle: { fontFamily: FontFamily.bold, fontSize: 26, color: '#FFFFFF', lineHeight: 30 },
  heroSub: { fontFamily: FontFamily.regular, fontSize: 13, color: '#FFFFFF', marginTop: 8, marginBottom: 16 },
  heroBulletRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  heroBulletText: { fontFamily: FontFamily.medium, fontSize: 12, color: '#FFFFFF', marginLeft: 8 },
  heroCta: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCtaText: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.primaryDark, marginRight: 8 },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark, marginBottom: 12 },
  featGridRow: { flexDirection: 'row' },
  featCard: {
    flex: 1,
    padding: 12,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  featTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark, marginTop: 8 },
  featSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  otherHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  otherTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  otherBrand: { fontFamily: FontFamily.semiBold, fontSize: 12, color: 'rgba(8,122,61,0.8)' },
  otherRow: { flexDirection: 'row', marginBottom: 20 },
  otherTile: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: 'center',
  },
  otherCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  otherTileTitle: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textDark, textAlign: 'center' },
  step2Heading: { fontFamily: FontFamily.bold, fontSize: 20, color: AppColors.textDark },
  step2Sub: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium, marginTop: 2, marginBottom: 18 },
  deptGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  deptCard: {
    aspectRatio: 0.98,
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...createShadow('#000000', 0.03, 8, 3, 2),
  },
  deptCardSelected: { backgroundColor: '#ECFDF5', borderWidth: 2, borderColor: AppColors.primary },
  deptCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  deptIconCircle: { padding: 12, borderRadius: 30, marginBottom: 10 },
  deptName: { fontFamily: FontFamily.bold, fontSize: 14, textAlign: 'center' },
  deptHindi: { fontFamily: FontFamily.medium, fontSize: 11, textAlign: 'center', marginTop: 2 },
  helpBanner: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpIconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  helpTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primaryDark },
  helpSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  probTabsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8 },
  probTabActive: { backgroundColor: AppColors.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8 },
  probTabActiveText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' },
  probTabInactive: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  probTabInactiveText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textMedium },
  hairline: { height: 1, backgroundColor: AppColors.border },
  problemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    ...createShadow('#000000', 0.03, 6, 2, 2),
  },
  problemCardSelected: { backgroundColor: AppColors.mintSoft, borderWidth: 2, borderColor: AppColors.primary },
  problemCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  problemThumb: { width: 72, height: 72, borderRadius: 12 },
  problemName: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  problemHindi: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  problemRatingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  problemRating: { fontFamily: FontFamily.bold, fontSize: 12, marginLeft: 3 },
  problemBookings: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  problemArrowCircle: { padding: 8, borderRadius: 20 },
  relHeaderRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  relIconBox: { padding: 6, borderRadius: 6, backgroundColor: '#FEE2E2', marginRight: 8 },
  relHeading: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  relSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 6, marginBottom: 12 },
  relSlideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 14,
    marginRight: 12,
  },
  relSlideImg: { width: 60, height: 60, borderRadius: 10 },
  relSlideTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  relSlideHindi: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  relSlideRating: { fontFamily: FontFamily.bold, fontSize: 11, marginLeft: 2 },
  relSlideBookings: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textMedium },
  detailHeroWrap: { height: 210, width: '100%', position: 'relative' },
  detailHeroImg: { width: '100%', height: '100%' },
  detailHeroBadge: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailHeroRating: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF', marginLeft: 4 },
  detailHeroBookings: { fontFamily: FontFamily.regular, fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  detailTitle: { fontFamily: FontFamily.bold, fontSize: 20, color: AppColors.textDark },
  detailHindi: { fontFamily: FontFamily.medium, fontSize: 14, color: AppColors.textMedium, marginBottom: 14 },
  detailTabBar: {
    flexDirection: 'row',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    marginBottom: 16,
  },
  detailTabBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  detailTabBtnActive: { backgroundColor: AppColors.primary },
  detailTabText: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textMedium },
  shortDescBox: {
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  shortDescHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  shortDescLabel: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.primaryDark, marginLeft: 8 },
  shortDescText: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textDark, lineHeight: 19 },
  toggleDetailsBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  toggleDetailsText: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.primary, marginRight: 4 },
  overviewBody: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium, lineHeight: 20 },
  clinicalRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  clinicalText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textDark, marginLeft: 4 },
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  faqTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQ: { flex: 1, fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark, marginRight: 8 },
  faqA: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, lineHeight: 18, marginTop: 8 },
  includedBox: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 14,
  },
  includedRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  includedText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textDark, marginLeft: 10 },
  stickyBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
    ...createShadow('#000000', 0.05, 10, -4, 6),
  },
  startsLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  startsPrice: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.primaryDark },
  selectPkgBtn: {
    backgroundColor: AppColors.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectPkgText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginRight: 6 },
  pkgSwitcher: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 4,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
  },
  pkgSwitchBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  pkgSwitchBtnActive: { backgroundColor: AppColors.primary },
  pkgSwitchText: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textMedium },
  pkgCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    ...createShadow('#000000', 0.03, 6, 2, 2),
  },
  pkgCardSelected: { backgroundColor: AppColors.mintSoft, borderWidth: 2, borderColor: AppColors.primary },
  pkgCardDefault: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: AppColors.border },
  pkgTopRow: { flexDirection: 'row', alignItems: 'center' },
  pkgCardTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark, marginLeft: 10 },
  pkgBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  pkgBadgeText: { fontFamily: FontFamily.bold, fontSize: 10 },
  pkgPriceRow: { flexDirection: 'row', alignItems: 'baseline' },
  pkgPrice: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.primaryDark },
  pkgOrigPrice: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  pkgDesc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, lineHeight: 17, marginTop: 4 },
  customCard: { padding: 16, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  customTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark },
  customSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 4 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  stepperBtn: { padding: 10, borderRadius: 22, backgroundColor: AppColors.mintBackground },
  stepperVal: { fontFamily: FontFamily.bold, fontSize: 32, color: AppColors.primaryDark },
  stepperUnit: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  customSummary: {
    marginTop: 16,
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customTotalLabel: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  customTotalPrice: { fontFamily: FontFamily.bold, fontSize: 22, color: AppColors.primaryDark },
  perSessBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  perSessText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primary },
  addToCartOutline: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: AppColors.primary,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartOutlineText: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primary, marginLeft: 6 },
  bookNowSolid: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: AppColors.primary,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookNowSolidText: { fontFamily: FontFamily.bold, fontSize: 14, color: '#FFFFFF', marginRight: 6 },
  cartHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cartHeadTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  clearAllText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.error },
  emptyCartWrap: { padding: 32, alignItems: 'center' },
  emptyCartTitle: { fontFamily: FontFamily.bold, fontSize: 16, marginTop: 12 },
  emptyCartSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 6, textAlign: 'center' },
  emptyCartBtn: { marginTop: 16, backgroundColor: AppColors.primary, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10 },
  emptyCartBtnText: { fontFamily: FontFamily.bold, color: '#FFFFFF' },
  step6CartCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 12,
  },
  step6Thumb: { width: 64, height: 64, borderRadius: 12 },
  step6Title: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  step6Pkg: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.primary },
  step6Price: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.primaryDark, marginTop: 4 },
  step6QtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  step6QtyText: { fontFamily: FontFamily.bold, fontSize: 13, paddingHorizontal: 4 },
  addAnotherBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  addAnotherText: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primary, marginLeft: 6 },
  billBox: {
    padding: 16,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  billLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium },
  billVal: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark },
  billDivider: { height: 1, backgroundColor: AppColors.mintBorder, marginVertical: 10 },
  billTotalLabel: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark },
  billTotalVal: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.primaryDark },
  fullWidthCta: {
    flex: 1,
    backgroundColor: AppColors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidthCtaText: { fontFamily: FontFamily.bold, fontSize: 16, color: '#FFFFFF', marginRight: 8 },
  step6Sub: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium, marginTop: 4, marginBottom: 16 },
  payCard: { padding: 14, borderRadius: 16, marginBottom: 12 },
  payOptTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  payOptSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  payBadge: { backgroundColor: AppColors.mintBackground, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  payBadgeText: { fontFamily: FontFamily.bold, fontSize: 9, color: AppColors.primary },
  payOptDesc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  partialBox: { padding: 12, backgroundColor: '#FFFFFF', borderRadius: 10, borderWidth: 1, borderColor: AppColors.mintBorder },
  partialRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  partialAdvLabel: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.primaryDark },
  partialAdvVal: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.primaryDark },
  partialRemLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium },
  partialRemVal: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  partialNote: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 4 },
  onlineTagsRow: { flexDirection: 'row' },
  onlineTag: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
  },
  onlineTagText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.textDark },
  schedSummaryBox: {
    marginTop: 8,
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  schedSummaryTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.primaryDark, marginBottom: 8 },
  schedSummaryDate: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark },
  schedSummaryAddr: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  chipSwitchRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  miniSchedChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginRight: 6,
    marginBottom: 6,
  },
  miniSchedChipActive: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  miniSchedText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textDark },
  physioInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  policyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  policyHeaderRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  policyCardTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark, marginLeft: 12 },
  policyBody: { padding: 14, borderTopWidth: 1, borderTopColor: AppColors.divider },
  policyBodyText: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, lineHeight: 18 },
  agreeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: '#FFFFFF',
    marginTop: 10,
  },
  agreeBoxChecked: { backgroundColor: AppColors.mintSoft, borderColor: AppColors.primary },
  agreeText: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark, marginLeft: 8, lineHeight: 18 },
  confirmPad: { padding: 20, alignItems: 'center' },
  confirmBadge: {
    padding: 20,
    borderRadius: 60,
    backgroundColor: AppColors.mintPillBg,
    marginTop: 16,
    marginBottom: 16,
    ...createShadow(AppColors.primary, 0.2, 20, 8, 6),
  },
  confirmTitle: { fontFamily: FontFamily.bold, fontSize: 22, color: AppColors.textDark },
  confirmId: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primaryDark, marginTop: 4, marginBottom: 24 },
  confirmBox: {
    width: '100%',
    padding: 16,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 24,
  },
  confirmRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  confirmRowLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium },
  confirmRowVal: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textDark },
  trackApptBtn: {
    width: '100%',
    backgroundColor: AppColors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  trackApptText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginLeft: 8 },
  returnHomeBtn: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  returnHomeText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textDark },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  helpSheetIcon: { padding: 12, borderRadius: 28, backgroundColor: AppColors.mintIconBg },
  sheetTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  sheetSub: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textMedium },
  helpPrompt: { fontFamily: FontFamily.semiBold, fontSize: 15, color: AppColors.textDark, marginTop: 8, marginBottom: 12 },
  helperChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  helperChipText: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark, marginLeft: 10 },
  quickTile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 14,
    marginBottom: 10,
  },
  quickTileIcon: { padding: 10, borderRadius: 10, backgroundColor: '#FFFFFF' },
  quickTileTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  quickTileSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium },
  quickTilePrice: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.primary, marginTop: 2 },
  quickAddBtn: { backgroundColor: AppColors.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  quickAddBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' },
});
