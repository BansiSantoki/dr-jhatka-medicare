import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  SafeAreaView,
  StatusBar,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import {
  physioDepartments,
  physioStandardPackages,
  calculateCustomPhysioPrice,
  getPhysioDepartmentById,
  getPhysioProblemById,
} from '../../services/healthcareData';
import { PhysioDepartment, PhysioProblem, PhysioPackage, BookingModel } from '../../types/models';
import { LocalStorage } from '../../services/storage';
import { useBooking } from '../../context/BookingContext';
import { useCart } from '../../context/CartContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type PhysioRouteProp = RouteProp<RootStackParamList, 'PhysiotherapyService'>;

export const PhysiotherapyServiceScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<PhysioRouteProp>();
  const { addBooking } = useBooking();
  const { items, updateQuantity, removeItem } = useCart();

  // Step indicator (0: Landing, 1: Department, 2: Problem, 3: Details, 4: Package, 5: Cart, 6: Payment, 7: Terms, 8: Confirmed)
  const [currentStep, setCurrentStep] = useState<number>(route.params?.initialStep || 0);

  // Selections
  const [selectedDept, setSelectedDept] = useState<PhysioDepartment>(physioDepartments[0]);
  const [selectedProb, setSelectedProb] = useState<PhysioProblem>(
    route.params?.problemId ? getPhysioProblemById(route.params.problemId) : physioDepartments[0].problems[0]
  );
  const [selectedPkg, setSelectedPkg] = useState<PhysioPackage>(physioStandardPackages[2]); // 15 Days default

  // Custom package state
  const [isCustomPackage, setIsCustomPackage] = useState<boolean>(false);
  const [customSessions, setCustomSessions] = useState<number>(10);
  const [pkgTab, setPkgTab] = useState<'packages' | 'custom'>('packages');

  // Details Tabs
  const [detailsTab, setDetailsTab] = useState<'overview' | 'details' | 'faqs'>('overview');
  const [isOverviewExpanded, setIsOverviewExpanded] = useState<boolean>(false);

  // Payment Option (full, partial, offline, online)
  const [paymentOption, setPaymentOption] = useState<'partial' | 'full' | 'offline' | 'online'>('partial');
  const partialAdvanceAmount = 1999;

  // Terms & Conditions Checkbox & Accordion
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [expandedPolicy, setExpandedPolicy] = useState<{ [key: string]: boolean }>({
    terms: false,
    service: false,
    cancellation: false,
    privacy: false,
  });

  // Smart Resume Draft
  const [savedDraft, setSavedDraft] = useState<any | null>(null);

  // Auto Slider for Related Problems
  const [relatedSliderIndex, setRelatedSliderIndex] = useState<number>(0);
  const relatedScrollRef = useRef<any>(null);

  // Confirmed State
  const [confirmedBookingId, setConfirmedBookingId] = useState<string>('DJM-0145');

  useEffect(() => {
    checkSavedDraft();
  }, []);

  // Save draft on state changes
  useEffect(() => {
    if (currentStep > 0 && currentStep < 8) {
      saveDraftState();
    }
  }, [currentStep, selectedDept, selectedProb, selectedPkg, isCustomPackage, customSessions, paymentOption]);

  const checkSavedDraft = async () => {
    const draft = await LocalStorage.getPhysioDraft();
    if (draft && draft.stepIndex > 0) {
      setSavedDraft(draft);
    }
  };

  const saveDraftState = async () => {
    await LocalStorage.savePhysioDraft({
      stepIndex: currentStep,
      departmentId: selectedDept.id,
      problemId: selectedProb.id,
      packageId: selectedPkg.id,
      isCustomPackage,
      customSessions,
      customPrice: calculateCustomPhysioPrice(customSessions),
      paymentOption,
      timestamp: new Date().toISOString(),
    });
  };

  const restoreDraft = () => {
    if (!savedDraft) return;
    if (savedDraft.departmentId) setSelectedDept(getPhysioDepartmentById(savedDraft.departmentId));
    if (savedDraft.problemId) setSelectedProb(getPhysioProblemById(savedDraft.problemId));
    if (savedDraft.packageId) {
      const pkg = physioStandardPackages.find(p => p.id === savedDraft.packageId);
      if (pkg) setSelectedPkg(pkg);
    }
    if (savedDraft.isCustomPackage) {
      setIsCustomPackage(true);
      setCustomSessions(savedDraft.customSessions || 10);
    }
    if (savedDraft.paymentOption) setPaymentOption(savedDraft.paymentOption);
    setCurrentStep(savedDraft.stepIndex || 1);
    setSavedDraft(null);
  };

  const dismissDraft = async () => {
    await LocalStorage.clearPhysioDraft();
    setSavedDraft(null);
  };

  // Pricing calculations
  const currentPrice = isCustomPackage
    ? calculateCustomPhysioPrice(customSessions)
    : selectedPkg.price;
  const payNowAmount =
    paymentOption === 'partial' ? Math.min(partialAdvanceAmount, currentPrice) : currentPrice;
  const remainingAmount = Math.max(0, currentPrice - payNowAmount);

  // Confirm booking action
  const handleConfirmBooking = async () => {
    if (!agreedToTerms) {
      Alert.alert('Terms Agreement', 'Please accept the Terms & Conditions before confirming.');
      return;
    }

    const bookingId = `DJM-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedBookingId(bookingId);

    const newBooking: BookingModel = {
      id: bookingId,
      serviceName: 'Physiotherapy at Home',
      serviceImage: AppAssets.physiotherapyAtHome,
      packageTitle: isCustomPackage ? `${customSessions} Sessions (Custom)` : selectedPkg.title,
      quantity: 1,
      amountPaid: payNowAmount,
      bookingDate: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledTime: '10:00 AM',
      patientName: 'Aditya Dodiya',
      patientAge: '28',
      patientGender: 'Male',
      patientPhone: '+91 98765 43210',
      address: 'B-402, Shivalik Heights, Gomti Nagar, Lucknow',
      city: 'Lucknow',
      paymentMethod:
        paymentOption === 'partial'
          ? 'Partial Payment (Advance UPI)'
          : paymentOption === 'offline'
          ? 'Pay at Home (Cash/UPI)'
          : 'Full Payment (Online UPI)',
      status: 'Confirmed',
      partnerName: 'Dr. Rajesh Sharma',
      partnerPhone: '+91 98765 12340',
      partnerRole: 'Senior Physiotherapist',
      partnerEta: '12 Mins away',
    };

    await addBooking(newBooking);
    await dismissDraft();
    setCurrentStep(8); // Step 8: Confirmed
  };

  // Helper for step headers
  const getStepTitle = () => {
    switch (currentStep) {
      case 0:
        return 'Physiotherapy at Home';
      case 1:
        return 'Choose Department';
      case 2:
        return selectedDept.name;
      case 3:
        return `${selectedProb.name} Physiotherapy`;
      case 4:
        return 'Choose Package';
      case 5:
        return 'Your Cart (Multiple Services)';
      case 6:
        return 'Payment Options';
      case 7:
        return 'Terms & Confirm';
      case 8:
        return 'Booking Confirmed!';
      default:
        return 'Physiotherapy';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header
        title={getStepTitle()}
        showBack={currentStep > 0 && currentStep < 8}
        onBack={() => setCurrentStep(prev => prev - 1)}
      />

      {/* Smart Resume Draft Notification Banner */}
      {savedDraft && currentStep === 0 && (
        <View style={styles.resumeBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.resumeTitle}>Resume Previous Booking?</Text>
            <Text style={styles.resumeSubtitle}>
              You have an unfinished booking for {savedDraft.problemId || 'Physiotherapy'}.
            </Text>
          </View>
          <TouchableOpacity style={styles.resumeBtn} onPress={restoreDraft}>
            <Text style={styles.resumeBtnText}>Resume</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={dismissDraft} style={{ padding: 6 }}>
            <Ionicons name="close" size={18} color={AppColors.textLight} />
          </TouchableOpacity>
        </View>
      )}

      {/* Step Tracker Indicator */}
      {currentStep > 0 && currentStep < 8 && (
        <View style={styles.trackerContainer}>
          <Text style={styles.trackerText}>STEP {currentStep} OF 7</Text>
          <View style={styles.trackerBar}>
            <View style={[styles.trackerFill, { width: `${(currentStep / 7) * 100}%` }]} />
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ================= STEP 0: LANDING / ENTRY POINT ================= */}
        {currentStep === 0 && (
          <View>
            <View style={styles.landingHero}>
              <Image source={AppAssets.physiotherapyAtHome} style={styles.landingHeroImg} resizeMode="cover" />
              <View style={styles.landingHeroOverlay}>
                <View style={styles.landingTag}>
                  <Text style={styles.landingTagText}>EXPERT CLINICAL PHYSIOTHERAPY</Text>
                </View>
                <Text style={styles.landingHeroTitle}>Physiotherapy at Home</Text>
                <Text style={styles.landingHeroSubtitle}>
                  Pain Relief, Better Mobility & Independent Living in Lucknow
                </Text>
                <TouchableOpacity
                  style={styles.landingBookBtn}
                  onPress={() => setCurrentStep(1)}
                  activeOpacity={0.88}
                >
                  <Text style={styles.landingBookBtnText}>Book Now →</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.landingSectionTitle}>Why Choose Dr Jhatka Medicare?</Text>
            <View style={styles.benefitsGrid}>
              <View style={styles.benefitBox}>
                <Ionicons name="shield-checkmark" size={24} color={AppColors.primary} />
                <Text style={styles.benefitBoxTitle}>Certified Specialists</Text>
                <Text style={styles.benefitBoxDesc}>BPT & MPT licensed physical therapists</Text>
              </View>
              <View style={styles.benefitBox}>
                <Ionicons name="flash" size={24} color="#F59E0B" />
                <Text style={styles.benefitBoxTitle}>Modern Modalities</Text>
                <Text style={styles.benefitBoxDesc}>IFT, TENS, Ultrasound & Dry Needling</Text>
              </View>
              <View style={styles.benefitBox}>
                <Ionicons name="home" size={24} color="#3B82F6" />
                <Text style={styles.benefitBoxTitle}>Home Convenience</Text>
                <Text style={styles.benefitBoxDesc}>No hospital queues, treatment at your sofa</Text>
              </View>
              <View style={styles.benefitBox}>
                <Ionicons name="analytics" size={24} color="#10B981" />
                <Text style={styles.benefitBoxTitle}>Weekly Tracking</Text>
                <Text style={styles.benefitBoxDesc}>Range of motion & pain index evaluation</Text>
              </View>
            </View>
          </View>
        )}

        {/* ================= STEP 1: CHOOSE DEPARTMENT (Icon-Based) ================= */}
        {currentStep === 1 && (
          <View>
            <Text style={styles.stepHeaderHindi}>अपनी ज़रूरत चुनें</Text>
            <Text style={styles.stepSubheader}>
              Select the medical department suited to your condition
            </Text>

            <View style={styles.deptGrid}>
              {physioDepartments.map(dept => (
                <TouchableOpacity
                  key={dept.id}
                  style={styles.deptCard}
                  onPress={() => {
                    setSelectedDept(dept);
                    setSelectedProb(dept.problems[0]);
                    setCurrentStep(2);
                  }}
                  activeOpacity={0.85}
                >
                  <View style={styles.deptIconCircle}>
                    <Ionicons name="medkit" size={28} color={AppColors.primary} />
                  </View>
                  <Text style={styles.deptName}>{dept.name}</Text>
                  <Text style={styles.deptHindi}>({dept.hindiName})</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Helpline helper pill */}
            <TouchableOpacity
              style={styles.notSurePill}
              onPress={() => Alert.alert('Consultation Support', 'Call Lucknow Care Manager at +91 80050 12345')}
            >
              <Ionicons name="headset" size={18} color={AppColors.primaryDark} />
              <Text style={styles.notSureText}>Not Sure? Help Me Choose</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 2: SELECT PROBLEM (Photo-Based + Auto Slider) ================= */}
        {currentStep === 2 && (
          <View>
            <Text style={styles.sectionHeaderTitle}>Select Specific Condition</Text>

            {/* List of Problems in this department */}
            {selectedDept.problems.map(prob => (
              <TouchableOpacity
                key={prob.id}
                style={[styles.problemCardItem, selectedProb.id === prob.id && styles.problemCardSelected]}
                onPress={() => {
                  setSelectedProb(prob);
                  setCurrentStep(3);
                }}
                activeOpacity={0.88}
              >
                <Image source={prob.image} style={styles.problemThumb} resizeMode="cover" />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.probName}>{prob.name}</Text>
                  <Text style={styles.probHindi}>({prob.hindiName})</Text>
                  <View style={styles.probMetaRow}>
                    <Ionicons name="star" size={13} color="#F59E0B" />
                    <Text style={styles.probRating}>{prob.rating}</Text>
                    <Text style={styles.probBookings}>• {prob.bookingsCount}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={AppColors.primary} />
              </TouchableOpacity>
            ))}

            {/* Auto Related Slider (Horizontal) */}
            <View style={styles.relatedSliderBox}>
              <View style={styles.relatedHeader}>
                <Text style={styles.relatedTitle}>Related Problems (Auto Slider)</Text>
                <Text style={styles.autoTag}>Auto Rotate</Text>
              </View>

              <ScrollView
                ref={relatedScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
              >
                {selectedDept.problems.map(rel => (
                  <TouchableOpacity
                    key={rel.id}
                    style={styles.relatedCard}
                    onPress={() => {
                      setSelectedProb(rel);
                      setCurrentStep(3);
                    }}
                  >
                    <Image source={rel.image} style={styles.relatedImg} resizeMode="cover" />
                    <Text style={styles.relatedName} numberOfLines={1}>
                      {rel.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* ================= STEP 3: SERVICE DETAILS (Short + Full) ================= */}
        {currentStep === 3 && (
          <View>
            {/* Main Problem Photo Banner */}
            <Image source={selectedProb.image} style={styles.probBannerImg} resizeMode="cover" />

            <View style={styles.detailsHeader}>
              <View style={styles.probRatingRow}>
                <Ionicons name="star" size={14} color="#F59E0B" />
                <Text style={styles.probRatingVal}>{selectedProb.rating}</Text>
                <Text style={styles.probReviewsVal}>({selectedProb.reviewsCount} Reviews)</Text>
                <View style={styles.bookingsPill}>
                  <Text style={styles.bookingsPillText}>{selectedProb.bookingsCount}</Text>
                </View>
              </View>

              <Text style={styles.probDetailTitle}>{selectedProb.name} Physiotherapy</Text>
              <Text style={styles.probHindiSubtitle}>({selectedProb.hindiName})</Text>

              {/* Short Description */}
              <View style={styles.shortDescBox}>
                <Text style={styles.shortDescHeading}>Short Description</Text>
                <Text style={styles.shortDescText}>{selectedProb.shortDescription}</Text>
                <TouchableOpacity
                  onPress={() => setIsOverviewExpanded(!isOverviewExpanded)}
                  style={styles.viewFullDetailsBtn}
                >
                  <Text style={styles.viewFullDetailsText}>
                    {isOverviewExpanded ? 'Show Less ▲' : 'View Full Details ▼'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Details Tabs (Overview, Details, FAQs) */}
            <View style={styles.tabsRow}>
              {(['overview', 'details', 'faqs'] as const).map(tab => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tabBtn, detailsTab === tab && styles.tabBtnActive]}
                  onPress={() => setDetailsTab(tab)}
                >
                  <Text style={[styles.tabBtnText, detailsTab === tab && styles.tabBtnTextActive]}>
                    {tab.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.tabBody}>
              {detailsTab === 'overview' && (
                <View>
                  <Text style={styles.overviewText}>{selectedProb.overview}</Text>
                  {isOverviewExpanded && (
                    <View style={{ marginTop: 12 }}>
                      <Text style={styles.whatsIncludedTitle}>Clinical Protocol</Text>
                      {selectedProb.details.map((d, i) => (
                        <View key={i} style={styles.bulletRow}>
                          <Ionicons name="checkmark-circle" size={14} color={AppColors.primary} />
                          <Text style={styles.bulletText}>{d}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {detailsTab === 'details' && (
                <View>
                  <Text style={styles.whatsIncludedTitle}>What's Included in Every Visit?</Text>
                  {selectedProb.included.map((inc, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Ionicons name="shield-checkmark" size={16} color={AppColors.primary} />
                      <Text style={styles.bulletText}>{inc}</Text>
                    </View>
                  ))}
                </View>
              )}

              {detailsTab === 'faqs' && (
                <View>
                  {selectedProb.faqs.map((faq, i) => (
                    <View key={i} style={styles.faqBox}>
                      <Text style={styles.faqQ}>Q: {faq.question}</Text>
                      <Text style={styles.faqA}>A: {faq.answer}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        {/* ================= STEP 4: CHOOSE PACKAGE OR CUSTOM ================= */}
        {currentStep === 4 && (
          <View>
            {/* Packages vs Custom Tabs */}
            <View style={styles.pkgTabsContainer}>
              <TouchableOpacity
                style={[styles.pkgTabBtn, pkgTab === 'packages' && styles.pkgTabBtnActive]}
                onPress={() => {
                  setPkgTab('packages');
                  setIsCustomPackage(false);
                }}
              >
                <Text style={[styles.pkgTabBtnText, pkgTab === 'packages' && styles.pkgTabBtnTextActive]}>
                  Standard Packages
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.pkgTabBtn, pkgTab === 'custom' && styles.pkgTabBtnActive]}
                onPress={() => {
                  setPkgTab('custom');
                  setIsCustomPackage(true);
                }}
              >
                <Text style={[styles.pkgTabBtnText, pkgTab === 'custom' && styles.pkgTabBtnTextActive]}>
                  Custom Calculator
                </Text>
              </TouchableOpacity>
            </View>

            {pkgTab === 'packages' ? (
              <View>
                {physioStandardPackages.map(pkg => {
                  const isSelected = !isCustomPackage && selectedPkg.id === pkg.id;
                  return (
                    <TouchableOpacity
                      key={pkg.id}
                      style={[styles.packageCard, isSelected && styles.packageCardSelected]}
                      onPress={() => {
                        setSelectedPkg(pkg);
                        setIsCustomPackage(false);
                      }}
                      activeOpacity={0.88}
                    >
                      <View style={styles.pkgTopRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.pkgTitleText}>{pkg.title}</Text>
                            {pkg.badge && (
                              <View style={styles.pkgBadge}>
                                <Text style={styles.pkgBadgeText}>{pkg.badge}</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.pkgDescText}>{pkg.description}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', marginLeft: 12 }}>
                          <Text style={styles.pkgPriceText}>₹{pkg.price.toLocaleString()}</Text>
                          {pkg.originalPrice && (
                            <Text style={styles.pkgOrigPriceText}>₹{pkg.originalPrice.toLocaleString()}</Text>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={styles.customCard}>
                <Text style={styles.customHeading}>Customize Treatment Sessions</Text>
                <Text style={styles.customSub}>Choose exact number of days recommended by your doctor</Text>

                <View style={styles.sessionCounterRow}>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => setCustomSessions(Math.max(1, customSessions - 1))}
                  >
                    <Ionicons name="remove" size={20} color={AppColors.primaryDark} />
                  </TouchableOpacity>
                  <View style={styles.counterDisplay}>
                    <Text style={styles.counterNum}>{customSessions}</Text>
                    <Text style={styles.counterLabel}>Sessions (Days)</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => setCustomSessions(customSessions + 1)}
                  >
                    <Ionicons name="add" size={20} color={AppColors.primaryDark} />
                  </TouchableOpacity>
                </View>

                {/* Quick Presets */}
                <View style={styles.presetRow}>
                  {[5, 10, 14, 21, 30].map(s => (
                    <TouchableOpacity
                      key={s}
                      style={[styles.presetBtn, customSessions === s && styles.presetBtnActive]}
                      onPress={() => setCustomSessions(s)}
                    >
                      <Text style={[styles.presetBtnText, customSessions === s && styles.presetBtnTextActive]}>
                        {s} Days
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.customPriceBox}>
                  <Text style={styles.customPriceLabel}>Calculated Package Rate:</Text>
                  <Text style={styles.customPriceVal}>
                    ₹{calculateCustomPhysioPrice(customSessions).toLocaleString()}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* ================= STEP 5: ADD TO CART (Multiple Services) ================= */}
        {currentStep === 5 && (
          <View>
            <View style={styles.cartHeaderInfo}>
              <Text style={styles.cartHeadline}>Your Multi-Service Cart</Text>
              <Text style={styles.cartSubheadline}>Add companion services or adjust session quantity</Text>
            </View>

            {/* Primary Physio Service Card */}
            <View style={styles.cartItemRow}>
              <Image source={selectedProb.image} style={styles.cartThumb} resizeMode="cover" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cartItemTitle}>
                  Physiotherapy ({selectedProb.name})
                </Text>
                <Text style={styles.cartItemSub}>
                  {isCustomPackage ? `${customSessions} Sessions` : selectedPkg.title}
                </Text>
                <Text style={styles.cartItemPrice}>₹{currentPrice.toLocaleString()}</Text>
              </View>
            </View>

            {/* Companion Service 1: Doctor Visit at Home */}
            <View style={styles.cartItemRow}>
              <Image source={AppAssets.doctorVisitAtHome} style={styles.cartThumb} resizeMode="cover" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cartItemTitle}>Doctor Visit at Home</Text>
                <Text style={styles.cartItemSub}>1 Home Consultation</Text>
                <Text style={styles.cartItemPrice}>₹799</Text>
              </View>
            </View>

            {/* Total Cart Summary */}
            <View style={styles.cartTotalCard}>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryLineLabel}>Cart Total (2 Services)</Text>
                <Text style={styles.summaryLineVal}>₹{(currentPrice + 799).toLocaleString()}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.addAnotherServiceBtn}
              onPress={() => (navigation as any).navigate('ServicesTab')}
            >
              <Ionicons name="add-circle-outline" size={18} color={AppColors.primary} />
              <Text style={styles.addAnotherText}>+ Add Another Service</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 6: PAYMENT OPTIONS (Flexible) ================= */}
        {currentStep === 6 && (
          <View>
            <View style={styles.payableNotice}>
              <Text style={styles.payableNoticeLabel}>Total Service Fare</Text>
              <Text style={styles.payableNoticeVal}>₹{currentPrice.toLocaleString()}</Text>
            </View>

            <Text style={styles.sectionHeading}>Choose How You Want to Pay</Text>

            {/* 1. Full Payment */}
            <TouchableOpacity
              style={[styles.payOptionCard, paymentOption === 'full' && styles.payOptionCardSelected]}
              onPress={() => setPaymentOption('full')}
            >
              <Ionicons
                name={paymentOption === 'full' ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={paymentOption === 'full' ? AppColors.primary : AppColors.textLight}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payOptionTitle}>Full Payment</Text>
                <Text style={styles.payOptionDesc}>Pay total amount now</Text>
              </View>
              <Text style={styles.payOptionPrice}>₹{currentPrice.toLocaleString()}</Text>
            </TouchableOpacity>

            {/* 2. Partial Payment (Default) */}
            <TouchableOpacity
              style={[styles.payOptionCard, paymentOption === 'partial' && styles.payOptionCardSelected]}
              onPress={() => setPaymentOption('partial')}
            >
              <Ionicons
                name={paymentOption === 'partial' ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={paymentOption === 'partial' ? AppColors.primary : AppColors.textLight}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.payOptionTitle}>Partial Payment</Text>
                  <View style={styles.recBadge}>
                    <Text style={styles.recBadgeText}>POPULAR</Text>
                  </View>
                </View>
                <Text style={styles.payOptionDesc}>Pay advance now, remaining later</Text>
                <View style={styles.partialSplitBox}>
                  <Text style={styles.advanceLine}>Pay Now (Advance): ₹{partialAdvanceAmount.toLocaleString()}</Text>
                  <Text style={styles.remainingLine}>Remaining Amount: ₹{Math.max(0, currentPrice - partialAdvanceAmount).toLocaleString()}</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* 3. Offline Payment */}
            <TouchableOpacity
              style={[styles.payOptionCard, paymentOption === 'offline' && styles.payOptionCardSelected]}
              onPress={() => setPaymentOption('offline')}
            >
              <Ionicons
                name={paymentOption === 'offline' ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={paymentOption === 'offline' ? AppColors.primary : AppColors.textLight}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payOptionTitle}>Offline Payment</Text>
                <Text style={styles.payOptionDesc}>Pay at service time — Cash / UPI</Text>
              </View>
            </TouchableOpacity>

            {/* 4. Online Payment */}
            <TouchableOpacity
              style={[styles.payOptionCard, paymentOption === 'online' && styles.payOptionCardSelected]}
              onPress={() => setPaymentOption('online')}
            >
              <Ionicons
                name={paymentOption === 'online' ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={paymentOption === 'online' ? AppColors.primary : AppColors.textLight}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payOptionTitle}>Online Payment</Text>
                <Text style={styles.payOptionDesc}>UPI / Cards / Netbanking</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 7: TERMS & CONFIRM (Accept & Book) ================= */}
        {currentStep === 7 && (
          <View>
            <Text style={styles.sectionHeading}>Terms & Policies</Text>

            {/* Expandable Policy Accordions */}
            {[
              { id: 'terms', title: 'Terms & Conditions', content: 'Appointments can be scheduled and managed via the mobile app. Specialists carry verified medical ID badges.' },
              { id: 'service', title: 'Service Policy', content: 'Our certified physiotherapist will arrive at the scheduled time with necessary portable modalities.' },
              { id: 'cancellation', title: 'Cancellation & Refund', content: 'Free cancellation up to 2 hours before scheduled slot. Partial advance is refundable.' },
              { id: 'privacy', title: 'Privacy Policy', content: 'Patient health records and medical details are protected under standard HIPAA-grade clinical protocols.' },
            ].map(policy => (
              <View key={policy.id} style={styles.policyCard}>
                <TouchableOpacity
                  style={styles.policyHeader}
                  onPress={() =>
                    setExpandedPolicy(prev => ({ ...prev, [policy.id]: !prev[policy.id] }))
                  }
                >
                  <Text style={styles.policyTitle}>{policy.title}</Text>
                  <Ionicons
                    name={expandedPolicy[policy.id] ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={AppColors.textMedium}
                  />
                </TouchableOpacity>
                {expandedPolicy[policy.id] && (
                  <Text style={styles.policyContent}>{policy.content}</Text>
                )}
              </View>
            ))}

            {/* Agreement Checkbox */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              activeOpacity={0.85}
            >
              <Ionicons
                name={agreedToTerms ? 'checkbox' : 'square-outline'}
                size={24}
                color={agreedToTerms ? AppColors.primary : AppColors.textLight}
              />
              <Text style={styles.checkboxText}>
                I have read and agree to the Terms & Conditions and all applicable policies.
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= STEP 8: BOOKING CONFIRMED (With Tracking) ================= */}
        {currentStep === 8 && (
          <View style={styles.confirmedCenter}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={48} color="#FFFFFF" />
            </View>

            <Text style={styles.confirmHeaderTitle}>Booking Confirmed!</Text>
            <View style={styles.confirmIdBadge}>
              <Text style={styles.confirmIdText}>Booking ID: #{confirmedBookingId}</Text>
            </View>

            <View style={styles.confirmReceiptCard}>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Service:</Text>
                <Text style={styles.receiptVal}>Physiotherapy</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Problem:</Text>
                <Text style={styles.receiptVal}>{selectedProb.name}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Package:</Text>
                <Text style={styles.receiptVal}>
                  {isCustomPackage ? `${customSessions} Sessions` : selectedPkg.title}
                </Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Total:</Text>
                <Text style={styles.receiptVal}>₹{currentPrice.toLocaleString()}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Paid:</Text>
                <Text style={[styles.receiptVal, { color: AppColors.primaryDark }]}>
                  ₹{payNowAmount.toLocaleString()}
                </Text>
              </View>
              {remainingAmount > 0 && (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptLabel}>Remaining:</Text>
                  <Text style={styles.receiptVal}>₹{remainingAmount.toLocaleString()}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.trackApptBtn}
              onPress={() => navigation.navigate('Tracking', { bookingId: confirmedBookingId })}
            >
              <Ionicons name="navigate" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.trackApptBtnText}>Track Appointment</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.viewHomeBtn}
              onPress={() => navigation.navigate('MainTabs')}
            >
              <Text style={styles.viewHomeBtnText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Persistent Bottom Action Bar (Steps 3 through 7) */}
      {currentStep >= 3 && currentStep <= 7 && (
        <View style={styles.bottomBar}>
          {currentStep === 3 && (
            <>
              <TouchableOpacity
                style={styles.cartOutlinedBtn}
                onPress={() => setCurrentStep(4)}
              >
                <Text style={styles.cartOutlinedBtnText}>Select Package</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => setCurrentStep(4)}
              >
                <Text style={styles.primaryActionBtnText}>Choose Package →</Text>
              </TouchableOpacity>
            </>
          )}

          {currentStep === 4 && (
            <>
              <View>
                <Text style={styles.bottomPriceLabel}>Package Rate</Text>
                <Text style={styles.bottomPriceVal}>₹{currentPrice.toLocaleString()}</Text>
              </View>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => setCurrentStep(5)}
              >
                <Text style={styles.primaryActionBtnText}>Add to Cart →</Text>
              </TouchableOpacity>
            </>
          )}

          {currentStep === 5 && (
            <>
              <View>
                <Text style={styles.bottomPriceLabel}>Cart Subtotal</Text>
                <Text style={styles.bottomPriceVal}>₹{(currentPrice + 799).toLocaleString()}</Text>
              </View>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => setCurrentStep(6)}
              >
                <Text style={styles.primaryActionBtnText}>Proceed to Payment →</Text>
              </TouchableOpacity>
            </>
          )}

          {currentStep === 6 && (
            <>
              <View>
                <Text style={styles.bottomPriceLabel}>Pay Now</Text>
                <Text style={styles.bottomPriceVal}>₹{payNowAmount.toLocaleString()}</Text>
              </View>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => setCurrentStep(7)}
              >
                <Text style={styles.primaryActionBtnText}>Continue →</Text>
              </TouchableOpacity>
            </>
          )}

          {currentStep === 7 && (
            <TouchableOpacity
              style={[styles.primaryActionBtn, { flex: 1 }]}
              onPress={handleConfirmBooking}
            >
              <Text style={styles.primaryActionBtnText}>Confirm Booking →</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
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
  resumeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
    gap: 8,
  },
  resumeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  resumeSubtitle: {
    fontSize: 11,
    color: '#B45309',
  },
  resumeBtn: {
    backgroundColor: '#D97706',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  resumeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  trackerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F8FAF9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  trackerText: {
    fontSize: 10,
    fontWeight: '800',
    color: AppColors.primary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  trackerBar: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  trackerFill: {
    height: '100%',
    backgroundColor: AppColors.primaryDark,
  },
  landingHero: {
    height: 200,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#005B32',
    marginBottom: 20,
  },
  landingHeroImg: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  landingHeroOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 40, 20, 0.55)',
    padding: 18,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  landingTag: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  landingTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  landingHeroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  landingHeroSubtitle: {
    fontSize: 13,
    color: '#F1F5F9',
    marginBottom: 14,
  },
  landingBookBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  landingBookBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  landingSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  benefitBox: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  benefitBoxTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
    marginTop: 8,
    marginBottom: 2,
  },
  benefitBoxDesc: {
    fontSize: 11,
    color: AppColors.textMedium,
    lineHeight: 16,
  },
  stepHeaderHindi: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  stepSubheader: {
    fontSize: 13,
    color: AppColors.textMedium,
    marginBottom: 16,
  },
  deptGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  deptCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  deptIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8F7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  deptName: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textDark,
    textAlign: 'center',
  },
  deptHindi: {
    fontSize: 12,
    color: AppColors.primary,
    marginTop: 2,
    fontWeight: '600',
  },
  notSurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E8F7ED',
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 20,
  },
  notSureText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  problemCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 12,
  },
  problemCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  problemThumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  probName: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  probHindi: {
    fontSize: 12,
    color: AppColors.primary,
    fontWeight: '600',
  },
  probMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  probRating: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  probBookings: {
    fontSize: 12,
    color: AppColors.textLight,
  },
  relatedSliderBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginTop: 16,
  },
  relatedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  relatedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  autoTag: {
    fontSize: 10,
    fontWeight: '800',
    color: AppColors.primary,
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  relatedCard: {
    width: 100,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 6,
    alignItems: 'center',
  },
  relatedImg: {
    width: 70,
    height: 70,
    borderRadius: 10,
    marginBottom: 4,
  },
  relatedName: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  probBannerImg: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 14,
  },
  detailsHeader: {
    marginBottom: 14,
  },
  probRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  probRatingVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#B45309',
  },
  probReviewsVal: {
    fontSize: 12,
    color: AppColors.textLight,
  },
  bookingsPill: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  bookingsPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.primary,
  },
  probDetailTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  probHindiSubtitle: {
    fontSize: 13,
    color: AppColors.primary,
    fontWeight: '700',
    marginBottom: 10,
  },
  shortDescBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  shortDescHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: AppColors.primaryDark,
    marginBottom: 4,
  },
  shortDescText: {
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 18,
  },
  viewFullDetailsBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  viewFullDetailsText: {
    fontSize: 12,
    fontWeight: '800',
    color: AppColors.primary,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
    marginVertical: 10,
  },
  tabBtn: {
    paddingVertical: 10,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: AppColors.primaryDark,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textLight,
  },
  tabBtnTextActive: {
    color: AppColors.primaryDark,
    fontWeight: '800',
  },
  tabBody: {
    paddingVertical: 8,
  },
  overviewText: {
    fontSize: 13,
    color: AppColors.textMedium,
    lineHeight: 20,
  },
  whatsIncludedTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  bulletText: {
    fontSize: 13,
    color: AppColors.textDark,
    flex: 1,
  },
  faqBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  faqQ: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
    marginBottom: 4,
  },
  faqA: {
    fontSize: 12,
    color: AppColors.textMedium,
    lineHeight: 18,
  },
  pkgTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  pkgTabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  pkgTabBtnActive: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  pkgTabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  pkgTabBtnTextActive: {
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  packageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  packageCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  pkgTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pkgTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  pkgBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pkgBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: AppColors.primary,
  },
  pkgDescText: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 4,
    lineHeight: 16,
  },
  pkgPriceText: {
    fontSize: 17,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  pkgOrigPriceText: {
    fontSize: 11,
    color: AppColors.textLight,
    textDecorationLine: 'line-through',
  },
  customCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    alignItems: 'center',
  },
  customHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  customSub: {
    fontSize: 12,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginVertical: 4,
  },
  sessionCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    gap: 20,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: AppColors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterDisplay: {
    alignItems: 'center',
  },
  counterNum: {
    fontSize: 32,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  counterLabel: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetBtnActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  presetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  presetBtnTextActive: {
    color: '#FFFFFF',
  },
  customPriceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customPriceLabel: {
    fontSize: 13,
    color: AppColors.textMedium,
  },
  customPriceVal: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  cartHeaderInfo: {
    marginBottom: 14,
  },
  cartHeadline: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  cartSubheadline: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
  },
  cartThumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  cartItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  cartItemSub: {
    fontSize: 12,
    color: AppColors.textMedium,
  },
  cartItemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  cartTotalCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLineLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  summaryLineVal: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  addAnotherServiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7ED',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  addAnotherText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  payableNotice: {
    backgroundColor: '#E8F7ED',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  payableNoticeLabel: {
    fontSize: 11,
    color: AppColors.textMedium,
  },
  payableNoticeVal: {
    fontSize: 24,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  payOptionCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  payOptionCardSelected: {
    borderColor: AppColors.primary,
    backgroundColor: '#F8FAF9',
  },
  payOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  payOptionDesc: {
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  payOptionPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  recBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  recBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: AppColors.primary,
  },
  partialSplitBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  advanceLine: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  remainingLine: {
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  policyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 8,
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  policyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  policyContent: {
    fontSize: 12,
    color: AppColors.textMedium,
    lineHeight: 18,
    marginTop: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  checkboxText: {
    fontSize: 13,
    color: AppColors.textDark,
    flex: 1,
    lineHeight: 18,
  },
  confirmedCenter: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmHeaderTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 4,
  },
  confirmIdBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 16,
  },
  confirmIdText: {
    fontSize: 12,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  confirmReceiptCard: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 16,
    gap: 6,
  },
  receiptLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  receiptLabel: {
    fontSize: 13,
    color: AppColors.textMedium,
  },
  receiptVal: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  trackApptBtn: {
    width: '100%',
    height: 50,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  trackApptBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  viewHomeBtn: {
    width: '100%',
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewHomeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textMedium,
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
    gap: 12,
  },
  bottomPriceLabel: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  bottomPriceVal: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  cartOutlinedBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: AppColors.primaryDark,
  },
  cartOutlinedBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  primaryActionBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
  },
  primaryActionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
