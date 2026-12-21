import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  LocalStorageRepository,
} from '../repositories/localStorage';
import { ApiError } from '../services/apiClient';
import { authApi, mapBackendPatientToUser } from '../services/authApi';
import {
  BackendPaymentItem,
  bookingsApi,
  mapDashboardPayloadToBookings,
} from '../services/bookingsApi';
import { catalogApi } from '../services/catalogApi';
import { contentApi, getPrescriptionFileUrl } from '../services/contentApi';
import {
  BackendFamilyMember,
  BackendHealthCardDashboardResponse,
  healthCardApi,
  mergeBackendFamilyMembers,
} from '../services/healthCardApi';
import { useRecaptcha } from './RecaptchaContext';
import { DEMO_PATIENT_ID, extractPhone10 } from '../utils/profileUtils';
import {
  BackendPatientProfile,
  BookingModel,
  CartItemModel,
  CityModel,
  HealthCardFamilyMember,
  HealthCardModel,
  HealthRecordItem,
  NotificationPreferences,
  PatientNotificationItem,
  ServiceModel,
  ServicePackage,
  UserModel,
} from '../types/models';

function createDemoHealthCard(): HealthCardModel {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  return {
    patientId: 'DJM-PT-000001',
    name: 'Pintu Singh',
    phone: '+91 98765 43210',
    age: 28,
    gender: 'Male',
    bloodGroup: 'O+',
    dob: new Date(1996, 4, 14).toISOString(),
    address: 'B-402, Shivalik Heights, SG Highway',
    city: 'Ahmedabad',
    issueDate: new Date(now - 15 * dayMs).toISOString(),
    validUntil: new Date(now + 3650 * dayMs).toISOString(),
    isVerified: true,
    familyMembers: [
      { id: 'fam_1', name: 'Sunita Singh', relation: 'Mother', age: 54, gender: 'Female', bloodGroup: 'B+' },
      { id: 'fam_2', name: 'Rajendra Singh', relation: 'Father', age: 58, gender: 'Male', bloodGroup: 'O+' },
      { id: 'fam_3', name: 'Aarav Singh', relation: 'Son', age: 8, gender: 'Male', bloodGroup: 'O+' },
    ],
    healthRecords: [
      {
        id: 'rec_1',
        title: 'Complete Blood Count (CBC)',
        category: 'Lab Report',
        date: new Date(now - 5 * dayMs).toISOString(),
        doctorOrLab: 'NABL Certified Dr Jhatka Lab',
        notes: 'Hemoglobin 14.2 g/dL, all parameters normal.',
      },
      {
        id: 'rec_2',
        title: 'General Physician Assessment',
        category: 'Prescription',
        date: new Date(now - 12 * dayMs).toISOString(),
        doctorOrLab: 'Dr. Rajesh Sharma (MBBS, MD)',
        notes: 'Routine checkup completed. Vitals stable.',
      },
    ],
  };
}

const DEMO_RECORD_IDS = new Set(['rec_1', 'rec_2']);

function formatCampVisitNotes(cv: NonNullable<BackendHealthCardDashboardResponse['campVisits']>[number]): string {
  const vitals: string[] = [];
  if (cv.bpSystolic || cv.bpDiastolic) {
    vitals.push(`BP: ${cv.bpSystolic || '--'}/${cv.bpDiastolic || '--'} mmHg`);
  }
  if (cv.sugarRBS) vitals.push(`Sugar (RBS): ${cv.sugarRBS} mg/dL`);
  if (cv.weight) vitals.push(`Weight: ${cv.weight} kg`);
  if (cv.bmi) vitals.push(`BMI: ${cv.bmi}`);
  if (cv.doctorNotes?.trim()) vitals.push(cv.doctorNotes.trim());
  if (vitals.length === 0) {
    vitals.push(`Status: ${cv.checkStatus || 'Pending'}`);
  }
  return vitals.join(' • ');
}

function mapDashboardHealthRecords(
  res: BackendHealthCardDashboardResponse,
  existingRecords: HealthRecordItem[]
): HealthRecordItem[] {
  const remoteRecords: HealthRecordItem[] = [];

  for (const cv of res.campVisits ?? []) {
    const id = cv._id ? `camp_${cv._id}` : `camp_${cv.campId || Date.now()}`;
    remoteRecords.push({
      id,
      title: cv.campName || 'Free Health Camp Check-up',
      category: cv.checkStatus === 'Completed' ? 'Camp Checkup & Vitals' : 'Camp Registration',
      date: cv.visitDate || cv.createdAt || new Date().toISOString(),
      doctorOrLab: cv.location ? `Camp · ${cv.location}` : 'Dr Jhatka Medicare Camp',
      notes: formatCampVisitNotes(cv),
    });
  }

  for (const rx of res.prescriptions ?? []) {
    const rxKey = rx.prescriptionId || rx._id || String(Date.now());
    const fileUrl = getPrescriptionFileUrl(rx, false);
    const downloadUrl = getPrescriptionFileUrl(rx, true);
    remoteRecords.push({
      id: `rx_${rxKey}`,
      title: rx.prescriptionId ? `Prescription ${rx.prescriptionId}` : 'Medical Prescription',
      category: 'Prescription',
      date: rx.createdAt || new Date().toISOString(),
      doctorOrLab: rx.uploadSource || 'Dr Jhatka Medicare',
      notes: rx.notes?.trim() || `Status: ${rx.status || 'Pending'}`,
      prescriptionId: rx.prescriptionId,
      status: rx.status,
      fileUrl,
      downloadUrl,
    });
  }

  const customLocalRecords = existingRecords.filter(
    (rec) =>
      !DEMO_RECORD_IDS.has(rec.id) &&
      !rec.id.startsWith('camp_') &&
      !rec.id.startsWith('rx_') &&
      !(remoteRecords.length > 0 && rec.id === 'rec_welcome')
  );

  return [...remoteRecords, ...customLocalRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

function mergeBookingLists(localList: BookingModel[], remoteList: BookingModel[]): BookingModel[] {
  const mergedMap = new Map<string, BookingModel>();
  for (const localItem of localList) {
    mergedMap.set(localItem.id, localItem);
  }
  for (const remoteItem of remoteList) {
    const existing = mergedMap.get(remoteItem.id);
    mergedMap.set(
      remoteItem.id,
      existing
        ? {
            ...existing,
            ...remoteItem,
            serviceImage: remoteItem.serviceImage || existing.serviceImage,
            packageTitle: remoteItem.packageTitle ?? existing.packageTitle,
            patientAge: remoteItem.patientAge || existing.patientAge,
            patientGender: remoteItem.patientGender || existing.patientGender,
            patientPhone: remoteItem.patientPhone || existing.patientPhone,
          }
        : remoteItem
    );
  }
  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
  );
}

interface ToastState {
  message: string;
  backgroundColor?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface AddFamilyMemberResult {
  synced: boolean;
  rejected?: boolean;
  member?: HealthCardFamilyMember;
  errorMessage?: string;
}

export interface AddHealthRecordResult {
  synced: boolean;
  record: HealthRecordItem;
  errorMessage?: string;
}

export interface RemoveFamilyMemberResult {
  removedLocally: boolean;
  hiddenFromServerList: boolean;
}

interface AppContextValue {
  // App Tab State
  currentTabIndex: number;
  setTabIndex: (index: number) => void;
  selectedServicesCategory: string;
  setSelectedServicesCategory: (category: string) => void;
  homeSearchQuery: string;
  setHomeSearchQuery: (q: string) => void;

  // Services Catalog State (from MongoDB)
  servicesCatalog: ServiceModel[];
  catalogLoading: boolean;
  refreshServicesCatalog: () => Promise<void>;

  // Auth State
  user: UserModel;
  authToken: string | null;
  authHydrated: boolean;
  isLoggedIn: boolean;
  authLoading: boolean;
  sendOtp: (mobileOrEmail: string) => Promise<boolean>;
  verifyOtp: (identifier: string, otp: string) => Promise<boolean>;
  completeGoogleLoginSession: (token: string, patient: BackendPatientProfile) => Promise<UserModel>;
  logout: () => Promise<void>;
  updateUser: (u: UserModel) => Promise<void>;
  sendContactUpdateOtp: (params: {
    target: 'mobile' | 'email';
    newValue: string;
  }) => Promise<{ message?: string; devOtp?: string; deliveredToEmail: string }>;
  verifyAndUpdateMobile: (params: { newMobile: string; otp: string }) => Promise<UserModel>;
  verifyAndUpdateEmail: (params: { newEmail: string; otp: string }) => Promise<UserModel>;
  savePatientProfile: (params: {
    name?: string;
    mobile: string;
    whatsappNumber?: string;
    age: number;
    gender: string;
    bloodGroup?: string;
    address?: string;
    pincode?: string;
    city?: string;
  }) => Promise<UserModel>;

  // Location State
  selectedCity: string;
  citySearchQuery: string;
  setCitySearchQuery: (q: string) => void;
  filteredCities: CityModel[];
  selectCity: (city: string) => Promise<void>;

  // Cart State
  cartItems: CartItemModel[];
  cartItemCount: number;
  cartUniqueItemCount: number;
  appliedCoupon: string | null;
  couponDiscount: number;
  cartSubtotal: number;
  cartTotalAmount: number;
  addToCart: (service: ServiceModel, options?: { pkg?: ServicePackage | null; quantity?: number }) => void;
  updateCartQuantity: (cartItemId: string, newQuantity: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Booking State
  bookings: BookingModel[];
  latestBooking: BookingModel | null;
  bookingLoading: boolean;
  createBooking: (params: {
    items: CartItemModel[];
    totalAmount: number;
    scheduledDate: Date;
    scheduledTime: string;
    patientName: string;
    patientAge: string;
    patientGender: string;
    patientPhone: string;
    address: string;
    city: string;
    paymentMethod: string;
  }) => Promise<BookingModel>;
  createBookingsBatch: (params: {
    items: CartItemModel[];
    totalAmount: number;
    scheduledDate: Date;
    scheduledTime: string;
    patientName: string;
    patientAge: string;
    patientGender: string;
    patientPhone: string;
    address: string;
    city: string;
    paymentMethod: string;
  }) => Promise<BookingModel[]>;
  addBooking: (booking: BookingModel) => Promise<void>;
  refreshBookings: () => Promise<void>;
  refreshFamilyMembers: () => Promise<void>;
  selectBooking: (booking: BookingModel) => void;
  updateBookingStatus: (bookingId: string, newStatus: string) => void;
  markBookingPaid: (
    bookingId: string,
    amountPaid: number,
    paymentMethod?: string,
    options?: { syncPaymentRecord?: boolean }
  ) => void;
  recordBookingPayment: (params: {
    bookingId: string;
    amountPaid: number;
    paymentMethod: string;
  }) => Promise<void>;

  // Health Card State
  healthCard: HealthCardModel;
  healthCardSyncing: boolean;
  syncHealthCardDashboard: (patientIdOverride?: string) => Promise<boolean>;
  registerHealthCard: (params: {
    name: string;
    phone: string;
    age: number;
    gender: string;
    bloodGroup: string;
    address?: string;
    city?: string;
    pincode?: string;
    photo?: string;
  }) => Promise<void>;
  addHealthCardFamilyMember: (
    member: Omit<HealthCardFamilyMember, 'id'>
  ) => Promise<AddFamilyMemberResult>;
  removeHealthCardFamilyMember: (memberId: string) => Promise<RemoveFamilyMemberResult>;
  hiddenFamilyMembersCount: number;
  restoreHiddenFamilyMembers: () => Promise<void>;
  addHealthCardRecord: (
    record: Omit<HealthRecordItem, 'id' | 'date'> & {
      file?: {
        uri: string;
        name: string;
        mimeType: string;
        uploadSource?: 'Take Photo' | 'Gallery';
      };
    }
  ) => Promise<AddHealthRecordResult>;
  dashboardPayments: BackendPaymentItem[];
  notificationPreferences: NotificationPreferences;
  updateNotificationPreferences: (patch: Partial<NotificationPreferences>) => Promise<boolean>;
  resendHealthCard: (channel: 'whatsapp' | 'email' | 'all') => Promise<{
    success: boolean;
    message?: string;
    results?: { whatsapp?: string; email?: string };
  }>;
  updateHealthCardStatus: (
    action: 'deactivate' | 'reactivate',
    reason?: string
  ) => Promise<string>;
  resetHealthCardToDemo: () => Promise<void>;

  // Notifications State
  notifications: PatientNotificationItem[];
  unreadNotificationsCount: number;
  refreshNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;

  // Toast / Snackbar
  showToast: (
    message: string,
    options?: { backgroundColor?: string; actionLabel?: string; onAction?: () => void }
  ) => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function recalcDiscount(items: CartItemModel[], coupon: string | null): number {
  const sub = items.reduce(
    (sum, item) => sum + (item.selectedPackage ? item.selectedPackage.price : item.service.basePrice) * item.quantity,
    0
  );
  if (coupon === 'JHATKA20') return Math.round(sub * 0.2);
  if (coupon === 'JHATKA50') return sub > 700 ? 700 : sub;
  if (coupon === 'WELCOME100') return sub > 100 ? 100 : sub;
  return 0;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { requestRecaptchaToken } = useRecaptcha();
  // App navigation state
  const [currentTabIndex, setTabIndex] = useState(0);
  const [selectedServicesCategory, setSelectedServicesCategory] = useState('All');
  const [homeSearchQuery, setHomeSearchQuery] = useState('');

  // Auth state
  const [user, setUser] = useState<UserModel>({
    name: 'Patient',
    email: '',
    phone: '',
    city: 'Lucknow',
    address: 'Lucknow, Uttar Pradesh',
  });
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authHydrated, setAuthHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Location state
  const [selectedCity, setSelectedCity] = useState('Lucknow');
  const [citySearchQuery, setCitySearchQuery] = useState('');

  // Cart state (starts empty and hydrates from AsyncStorage)
  const [cartItems, setCartItems] = useState<CartItemModel[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const cartHydratedRef = useRef(false);

  // Bookings state
  const [bookings, setBookings] = useState<BookingModel[]>([]);
  const [latestBooking, setLatestBooking] = useState<BookingModel | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Health Card state
  const [healthCard, setHealthCard] = useState<HealthCardModel>(() => createDemoHealthCard());
  const [healthCardSyncing, setHealthCardSyncing] = useState(false);
  const [dashboardPayments, setDashboardPayments] = useState<BackendPaymentItem[]>([]);
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>(
    () => ({ ...DEFAULT_NOTIFICATION_PREFERENCES })
  );

  const userRef = useRef(user);
  const healthCardRef = useRef(healthCard);
  const selectedCityRef = useRef(selectedCity);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    healthCardRef.current = healthCard;
  }, [healthCard]);

  useEffect(() => {
    selectedCityRef.current = selectedCity;
  }, [selectedCity]);

  // Notifications state
  const [notifications, setNotifications] = useState<PatientNotificationItem[]>([]);

  // Catalog state
  const [servicesCatalog, setServicesCatalog] = useState<ServiceModel[]>(HealthcareRepository.services);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const refreshNotifications = useCallback(async () => {
    try {
      const token = await LocalStorageRepository.getAuthToken();
      if (!token) {
        setNotifications([]);
        return;
      }
      const res = await contentApi.getPatientNotifications();
      setNotifications(res.notifications);
    } catch {
      // Keep existing notifications on network failure
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await contentApi.markNotificationsRead({ markAll: true });
    } catch {
      // Best-effort backend sync
    }
  }, []);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
    );
    try {
      await contentApi.markNotificationsRead({ notificationId });
    } catch {
      // Best-effort backend sync
    }
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Toast state
  const [toast, setToast] = useState<ToastState | null>(null);
  const [toastAnim] = useState(() => new Animated.Value(0));
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshServicesCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const unified = await catalogApi.getUnifiedServicesCatalog();
      if (unified.length > 0) {
        setServicesCatalog(unified);
      }
    } catch {
      // Keep fallback catalog if offline
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void refreshServicesCatalog();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [refreshServicesCatalog]);

  const hiddenFamilyIdsRef = useRef<string[]>([]);
  const [hiddenFamilyMembersCount, setHiddenFamilyMembersCount] = useState(0);

  const applySyncedFamilyMembers = useCallback(
    (
      remoteMembers: BackendFamilyMember[],
      options: { primaryPatientId?: string; discoveredFamilyId?: string }
    ) => {
      const discoveredFamilyId =
        options.discoveredFamilyId?.trim() ||
        remoteMembers.find((m) => m.familyId)?.familyId?.trim();

      if (discoveredFamilyId) {
        setUser((prev) => {
          if (prev.familyId === discoveredFamilyId) return prev;
          const nextUser = { ...prev, familyId: discoveredFamilyId };
          void LocalStorageRepository.saveUser(nextUser);
          return nextUser;
        });
      }

      setHealthCard((prev) => {
        const existingNonDemo = prev.patientId === DEMO_PATIENT_ID ? [] : prev.familyMembers;
        const merged = mergeBackendFamilyMembers(remoteMembers, {
          primaryPatientId: options.primaryPatientId,
          existingLocal: existingNonDemo,
          hiddenIds: hiddenFamilyIdsRef.current,
        });
        const updated = { ...prev, familyMembers: merged };
        void LocalStorageRepository.saveHealthCard(updated);
        return updated;
      });
    },
    []
  );

  const syncHealthCardDashboard = useCallback(
    async (patientIdOverride?: string): Promise<boolean> => {
      const currentUser = userRef.current;
      const currentHealthCard = healthCardRef.current;
      const candidateId = (
        patientIdOverride ||
        (currentUser.patientId && currentUser.patientId !== DEMO_PATIENT_ID ? currentUser.patientId : '') ||
        (currentHealthCard.patientId && currentHealthCard.patientId !== DEMO_PATIENT_ID
          ? currentHealthCard.patientId
          : '')
      ).trim();

      if (!candidateId) return false;

      setHealthCardSyncing(true);
      try {
        const res = await healthCardApi.getHealthCardDashboard(candidateId);
        if (!res?.success || !res.patient) {
          return false;
        }

        const baseSyncedUser = mapBackendPatientToUser(res.patient, selectedCityRef.current);
        const discoveredFamilyId =
          baseSyncedUser.familyId ||
          res.family?.familyId ||
          res.familyMembers?.find((m) => m.familyId)?.familyId;
        const syncedUser: UserModel = discoveredFamilyId
          ? { ...baseSyncedUser, familyId: discoveredFamilyId }
          : baseSyncedUser;
        setUser(syncedUser);
        await LocalStorageRepository.saveUser(syncedUser);
        if (syncedUser.notificationPreferences) {
          setNotificationPreferences((prev) => {
            const next: NotificationPreferences = {
              whatsapp: syncedUser.notificationPreferences?.whatsapp ?? prev.whatsapp,
              email: syncedUser.notificationPreferences?.email ?? prev.email,
              sms: syncedUser.notificationPreferences?.sms ?? prev.sms,
              reminders: syncedUser.notificationPreferences?.reminders ?? prev.reminders,
              offers: syncedUser.notificationPreferences?.offers ?? prev.offers,
            };
            void LocalStorageRepository.saveNotificationPreferences(next);
            return next;
          });
        }

        setHealthCard((prev) => {
          const isDemoPrev = prev.patientId === DEMO_PATIENT_ID;
          const mappedMembers = mergeBackendFamilyMembers(res.familyMembers ?? [], {
            primaryPatientId: syncedUser.patientId || candidateId,
            existingLocal: isDemoPrev ? [] : prev.familyMembers,
            hiddenIds: hiddenFamilyIdsRef.current,
          });
          const mappedRecords = mapDashboardHealthRecords(res, prev.healthRecords);
          const issuedAt =
            res.patient?.cardIssuedAt ||
            res.patient?.createdAt ||
            (isDemoPrev ? new Date().toISOString() : prev.issueDate);
          const validUntil = prev.validUntil || new Date(Date.now() + 3650 * 86400000).toISOString();

          const updated: HealthCardModel = {
            ...prev,
            patientId: syncedUser.patientId || candidateId,
            name: syncedUser.name || prev.name,
            phone: syncedUser.phone ?? '',
            age: syncedUser.age ?? (isDemoPrev ? 28 : prev.age),
            gender: syncedUser.gender || prev.gender,
            bloodGroup: syncedUser.bloodGroup || (isDemoPrev ? '' : prev.bloodGroup),
            address: syncedUser.address || prev.address,
            city: syncedUser.city || selectedCityRef.current || prev.city,
            issueDate: issuedAt,
            validUntil,
            isVerified: ['ACTIVE', 'VERIFIED'].includes(
              (syncedUser.cardStatus || 'ACTIVE').trim().toUpperCase()
            ),
            cardStatus: syncedUser.cardStatus || 'ACTIVE',
            qrToken: syncedUser.qrToken || prev.qrToken,
            cardDeactivationReason: syncedUser.cardDeactivationReason,
            familyMembers: mappedMembers,
            healthRecords:
              mappedRecords.length > 0
                ? mappedRecords
                : [
                    {
                      id: 'rec_welcome',
                      title: 'Health Card Active',
                      category: 'Digital Card',
                      date: issuedAt,
                      doctorOrLab: 'Dr Jhatka Medicare Portal',
                      notes: 'Digital Health Card synced with Dr Jhatka Medicare records.',
                    },
                  ],
          };
          void LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });

        const dashBookings = mapDashboardPayloadToBookings(res);
        if (dashBookings.length > 0) {
          const storedBookings = await LocalStorageRepository.getBookings();
          setBookings((prev) => {
            const base = prev.length > 0 ? prev : storedBookings;
            const merged = mergeBookingLists(base, dashBookings);
            void LocalStorageRepository.saveBookings(merged);
            setLatestBooking(merged[0] ?? null);
            return merged;
          });
        }

        const dashPayments = bookingsApi.mapDashboardPayloadToPayments(res.payments);
        if (dashPayments.length > 0) {
          setDashboardPayments(dashPayments);
        }

        if (Array.isArray(res.notifications) && res.notifications.length > 0) {
          setNotifications(
            res.notifications.map((n) => ({
              ...n,
              patientId: n.patientId || syncedUser.patientId || candidateId,
            }))
          );
        }

        return true;
      } catch {
        return false;
      } finally {
        setHealthCardSyncing(false);
      }
    },
    []
  );

  useEffect(() => {
    (async () => {
      const [
        loadedUser,
        loggedIn,
        storedToken,
        city,
        loadedBookings,
        loadedCard,
        loadedCart,
        loadedHiddenIds,
        loadedNotifPrefs,
      ] = await Promise.all([
        LocalStorageRepository.getUser(),
        LocalStorageRepository.isLoggedIn(),
        LocalStorageRepository.getAuthToken(),
        LocalStorageRepository.getSelectedCity(),
        LocalStorageRepository.getBookings(),
        LocalStorageRepository.getHealthCard(),
        LocalStorageRepository.getCart(),
        LocalStorageRepository.getHiddenFamilyMemberIds(),
        LocalStorageRepository.getNotificationPreferences(),
      ]);
      hiddenFamilyIdsRef.current = loadedHiddenIds;
      setHiddenFamilyMembersCount(loadedHiddenIds.length);
      setNotificationPreferences(loadedNotifPrefs);
      setUser(loadedUser);
      setAuthToken(storedToken);
      setIsLoggedIn(loggedIn);
      setSelectedCity(city);
      setBookings(loadedBookings);
      if (loadedBookings.length > 0) setLatestBooking(loadedBookings[0]);
      setCartItems(loadedCart.items);
      setAppliedCoupon(loadedCart.appliedCoupon);
      setCouponDiscount(recalcDiscount(loadedCart.items, loadedCart.appliedCoupon));
      cartHydratedRef.current = true;
      if (loadedCard) {
        setHealthCard(loadedCard);
      } else {
        const demo = createDemoHealthCard();
        setHealthCard(demo);
        await LocalStorageRepository.saveHealthCard(demo);
      }
      setAuthHydrated(true);

      if (loggedIn && storedToken) {
        authApi
          .getPatientSession()
          .then(async (sessionRes) => {
            if (sessionRes?.loggedIn && sessionRes.patient) {
              const syncedUser = mapBackendPatientToUser(sessionRes.patient, city);
              setUser(syncedUser);
              await LocalStorageRepository.saveUser(syncedUser);
              if (syncedUser.patientId && syncedUser.patientId !== DEMO_PATIENT_ID) {
                void syncHealthCardDashboard(syncedUser.patientId);
              }
              const remoteFromSession = await bookingsApi
                .getPatientBookings(
                  syncedUser.phone,
                  loadedBookings.map((b) => b.patientPhone).filter(Boolean),
                  syncedUser.patientId
                )
                .catch(() => []);
              if (remoteFromSession.length > 0) {
                setBookings((prev) => {
                  const base = prev.length > 0 ? prev : loadedBookings;
                  const merged = mergeBookingLists(base, remoteFromSession);
                  void LocalStorageRepository.saveBookings(merged);
                  setLatestBooking(merged[0] ?? null);
                  return merged;
                });
              }
            }
          })
          .catch(() => {});

        bookingsApi
          .getPatientBookings(
            loadedUser.phone,
            loadedBookings.map((b) => b.patientPhone).filter(Boolean),
            loadedUser.patientId
          )
          .then(async (remoteBookings) => {
            setBookings((prev) => {
              const base = prev.length > 0 ? prev : loadedBookings;
              const merged = mergeBookingLists(base, remoteBookings);
              void LocalStorageRepository.saveBookings(merged);
              setLatestBooking(merged[0] ?? null);
              return merged;
            });
          })
          .catch(() => {});

        contentApi
          .getPatientNotifications()
          .then((res) => setNotifications(res.notifications))
          .catch(() => {});

        if (loadedUser.patientId && loadedUser.patientId !== DEMO_PATIENT_ID) {
          void syncHealthCardDashboard(loadedUser.patientId);
        } else if (loadedUser.familyId) {
          healthCardApi
            .getFamilyMembers({
              familyId: loadedUser.familyId,
              patientId: loadedUser.patientId,
            })
            .then((famRes) => {
              if (famRes?.success) {
                applySyncedFamilyMembers(famRes.members ?? [], {
                  primaryPatientId: loadedUser.patientId,
                  discoveredFamilyId: famRes.familyId || famRes.family?.familyId,
                });
              }
            })
            .catch(() => {});
        }
      }
    })();
  }, [applySyncedFamilyMembers, syncHealthCardDashboard]);

  const hideToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    Animated.timing(toastAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => setToast(null));
  }, [toastAnim]);

  const showToast = useCallback(
    (message: string, options?: { backgroundColor?: string; actionLabel?: string; onAction?: () => void }) => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      setToast({ message, ...options });
      toastAnim.setValue(0);
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
      toastTimer.current = setTimeout(() => {
        hideToast();
      }, 2600);
    },
    [hideToast, toastAnim]
  );

  // Auth methods (OTP delivered via Email only)
  const sendOtp = useCallback(async (identifier: string) => {
    setAuthLoading(true);
    try {
      const clean = identifier.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        showToast('OTP login is only available via Email Address.', {
          backgroundColor: AppColors.error,
        });
        return false;
      }
      const res = await healthCardApi.sendOtp({ email: clean, channel: 'email' });
      if (res?.otp) {
        showToast(`Verification OTP: ${res.otp}`, { backgroundColor: AppColors.primaryDark });
      }
      return Boolean(res?.success);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send OTP.', {
        backgroundColor: AppColors.error,
      });
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const verifyOtp = useCallback(async (identifier: string, otp: string) => {
    setAuthLoading(true);
    try {
      const clean = identifier.trim().toLowerCase();
      if (!clean.includes('@')) {
        showToast('Please enter the OTP sent to your email address.', {
          backgroundColor: AppColors.error,
        });
        return false;
      }
      const res = await healthCardApi.verifyOtp({
        email: clean,
        otp: otp.trim(),
      });
      if (!res?.success || !res?.patient) {
        showToast(res?.message || 'Invalid OTP. Please try again.', {
          backgroundColor: AppColors.error,
        });
        return false;
      }

      const mappedUser = mapBackendPatientToUser(res.patient, selectedCity);
      const token = res.token || '';
      setUser(mappedUser);
      setAuthToken(token || null);
      setIsLoggedIn(true);

      await Promise.all([
        token ? LocalStorageRepository.saveAuthToken(token) : Promise.resolve(),
        LocalStorageRepository.saveUser(mappedUser),
        LocalStorageRepository.setLoggedIn(true),
      ]);

      if (mappedUser.patientId && mappedUser.patientId !== DEMO_PATIENT_ID) {
        void syncHealthCardDashboard(mappedUser.patientId);
      }

      bookingsApi
        .getPatientBookings(mappedUser.phone, [], mappedUser.patientId)
        .then(async (remoteBookings) => {
          const storedLocal = await LocalStorageRepository.getBookings();
          setBookings((prev) => {
            const base = prev.length > 0 ? prev : storedLocal;
            const merged = mergeBookingLists(base, remoteBookings);
            void LocalStorageRepository.saveBookings(merged);
            setLatestBooking(merged[0] ?? null);
            return merged;
          });
        })
        .catch(() => {});

      refreshNotifications();

      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'OTP verification failed.', {
        backgroundColor: AppColors.error,
      });
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [refreshNotifications, selectedCity, showToast, syncHealthCardDashboard]);

  const completeGoogleLoginSession = useCallback(
    async (token: string, patient: BackendPatientProfile): Promise<UserModel> => {
      const mappedUser = mapBackendPatientToUser(patient, selectedCity);
      setUser(mappedUser);
      setAuthToken(token);
      setIsLoggedIn(true);

      await Promise.all([
        LocalStorageRepository.saveAuthToken(token),
        LocalStorageRepository.saveUser(mappedUser),
        LocalStorageRepository.setLoggedIn(true),
      ]);

      if (mappedUser.patientId && mappedUser.patientId !== DEMO_PATIENT_ID) {
        void syncHealthCardDashboard(mappedUser.patientId);
      } else if (mappedUser.familyId) {
        healthCardApi
          .getFamilyMembers({
            familyId: mappedUser.familyId,
            patientId: mappedUser.patientId,
          })
          .then((famRes) => {
            if (famRes?.success) {
              applySyncedFamilyMembers(famRes.members ?? [], {
                primaryPatientId: mappedUser.patientId,
                discoveredFamilyId: famRes.familyId || famRes.family?.familyId,
              });
            }
          })
          .catch(() => {});
      }

      bookingsApi
        .getPatientBookings(mappedUser.phone, [], mappedUser.patientId)
        .then(async (remoteBookings) => {
          const storedLocal = await LocalStorageRepository.getBookings();
          setBookings((prev) => {
            const base = prev.length > 0 ? prev : storedLocal;
            const merged = mergeBookingLists(base, remoteBookings);
            void LocalStorageRepository.saveBookings(merged);
            setLatestBooking(merged[0] ?? null);
            return merged;
          });
        })
        .catch(() => {});

      refreshNotifications();

      return mappedUser;
    },
    [applySyncedFamilyMembers, refreshNotifications, selectedCity, syncHealthCardDashboard]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logoutSession();
    } catch {
      // Best-effort backend session cleanup
    }
    setAuthToken(null);
    setIsLoggedIn(false);
    setBookings([]);
    setLatestBooking(null);
    setNotifications([]);
    setCartItems([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setUser({
      name: 'Patient',
      email: '',
      phone: '',
      city: selectedCity || 'Lucknow',
      address: '',
    });
    setHealthCard(createDemoHealthCard());
    setDashboardPayments([]);
    setNotificationPreferences({ ...DEFAULT_NOTIFICATION_PREFERENCES });
    hiddenFamilyIdsRef.current = [];
    setHiddenFamilyMembersCount(0);
    await LocalStorageRepository.clearAuthSession();
  }, [selectedCity]);

  const updateUser = useCallback(async (updatedUser: UserModel) => {
    setUser(updatedUser);
    await LocalStorageRepository.saveUser(updatedUser);
    if (updatedUser.patientId) {
      healthCardApi
        .updateHealthCardProfile({
          patientId: updatedUser.patientId,
          name: updatedUser.name,
          mobile: updatedUser.phone,
          email: updatedUser.email,
          age: updatedUser.age,
          gender: updatedUser.gender,
          bloodGroup: updatedUser.bloodGroup,
          address: updatedUser.address,
          city: updatedUser.city,
        })
        .catch(() => {});
    }
  }, []);

  const savePatientProfile = useCallback(
    async (params: {
      name?: string;
      mobile: string;
      whatsappNumber?: string;
      age: number;
      gender: string;
      bloodGroup?: string;
      address?: string;
      pincode?: string;
      city?: string;
    }): Promise<UserModel> => {
      const cleanMobile = extractPhone10(params.mobile);
      if (cleanMobile.length !== 10) {
        throw new Error('Please enter a valid 10-digit mobile number.');
      }
      if (!Number.isFinite(params.age) || params.age <= 0) {
        throw new Error('Please enter a valid age.');
      }
      if (!params.gender.trim()) {
        throw new Error('Please select your gender.');
      }

      const cleanWhatsapp = extractPhone10(params.whatsappNumber) || cleanMobile;
      const cleanAddress = params.address?.trim() || '';
      const cleanPincode = params.pincode?.trim() || '';
      const cleanName = params.name?.trim() || user.name || 'Patient';
      const cleanBlood = params.bloodGroup?.trim() || user.bloodGroup || '';
      const cleanCity = params.city?.trim() || user.city || selectedCity || 'Lucknow';

      const token = authToken || (await LocalStorageRepository.getAuthToken());
      let mergedUser: UserModel = {
        ...user,
        name: cleanName,
        phone: `+91 ${cleanMobile}`,
        whatsappNumber: `+91 ${cleanWhatsapp}`,
        age: params.age,
        gender: params.gender,
        bloodGroup: cleanBlood,
        address: cleanAddress || user.address || `${cleanCity}, Uttar Pradesh`,
        pincode: cleanPincode,
        city: cleanCity,
      };

      const lockedPatientId =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : undefined) ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined);

      const mergeServerPatient = (serverPatient: BackendPatientProfile) => {
        const serverUser = mapBackendPatientToUser(serverPatient, cleanCity);
        mergedUser = {
          ...mergedUser,
          ...serverUser,
          patientId: lockedPatientId || serverUser.patientId || mergedUser.patientId,
          name: cleanName || serverUser.name,
          phone: serverUser.phone || `+91 ${cleanMobile}`,
          whatsappNumber: serverUser.whatsappNumber || `+91 ${cleanWhatsapp}`,
          bloodGroup: cleanBlood || serverUser.bloodGroup,
          pincode: cleanPincode || serverUser.pincode,
        };
      };

      let profileApiSucceeded = false;
      let profileApiError: unknown = null;

      if (token) {
        try {
          const res = await authApi.updatePatientProfile({
            mobile: cleanMobile,
            email: user.email?.trim() || undefined,
            name: cleanName,
            age: params.age,
            gender: params.gender,
            bloodGroup: cleanBlood || undefined,
            address: cleanAddress,
            pincode: cleanPincode,
            whatsappNumber: cleanWhatsapp,
          });
          profileApiSucceeded = true;
          if (res?.patient) {
            mergeServerPatient(res.patient);
          }
        } catch (err) {
          const status = (err as { status?: number })?.status;
          const msg = err instanceof Error ? err.message : '';
          const isAuthOrRouteIssue =
            status === 401 ||
            status === 403 ||
            status === 404 ||
            /not authenticated|unauthorized|invalid token/i.test(msg);
          if (!isAuthOrRouteIssue) {
            throw err;
          }
          profileApiError = err;
        }
      }

      const candidatePid =
        lockedPatientId ||
        (mergedUser.patientId && mergedUser.patientId !== DEMO_PATIENT_ID
          ? mergedUser.patientId
          : undefined);

      let realPid = candidatePid;

      if (realPid) {
        const hcPayload = {
          patientId: realPid,
          name: cleanName,
          mobile: cleanMobile,
          whatsappNumber: cleanWhatsapp,
          email: user.email?.trim() || undefined,
          age: params.age,
          gender: params.gender,
          bloodGroup: cleanBlood || undefined,
          address: cleanAddress || undefined,
          city: cleanCity,
          pincode: cleanPincode || undefined,
        };
        if (profileApiSucceeded) {
          await healthCardApi.updateHealthCardProfile(hcPayload).catch(() => null);
        } else {
          const hcRes = await healthCardApi.updateHealthCardProfile(hcPayload);
          if (hcRes?.patient) {
            mergeServerPatient(hcRes.patient);
          }
          profileApiSucceeded = true;
        }
      } else if (!profileApiSucceeded) {
        if (!isLoggedIn) {
          throw profileApiError instanceof Error
            ? profileApiError
            : new Error('Please sign in first to update your profile.');
        }
        const regRes = await healthCardApi.registerHealthCard({
          name: cleanName,
          mobile: cleanMobile,
          email: user.email?.trim() || undefined,
          age: params.age,
          gender: params.gender,
          bloodGroup: cleanBlood || undefined,
          address: cleanAddress || undefined,
          city: cleanCity,
          source: 'Website',
        });
        if (regRes?.patient) {
          realPid =
            regRes.patient.patientId && regRes.patient.patientId !== DEMO_PATIENT_ID
              ? regRes.patient.patientId
              : undefined;
          mergeServerPatient(regRes.patient);
          if (
            realPid &&
            (!regRes.exists ||
              (user.email &&
                regRes.patient.email &&
                regRes.patient.email.toLowerCase() === user.email.toLowerCase()))
          ) {
            const hcRes = await healthCardApi
              .updateHealthCardProfile({
                patientId: realPid,
                name: cleanName,
                mobile: cleanMobile,
                whatsappNumber: cleanWhatsapp,
                age: params.age,
                gender: params.gender,
                bloodGroup: cleanBlood || undefined,
                address: cleanAddress || undefined,
                city: cleanCity,
                pincode: cleanPincode || undefined,
              })
              .catch(() => null);
            if (hcRes?.patient) {
              mergeServerPatient(hcRes.patient);
            }
          }
          profileApiSucceeded = true;
        }
      }

      if (!profileApiSucceeded) {
        throw profileApiError instanceof Error
          ? profileApiError
          : new Error('Unable to save profile right now. Please sign in and try again.');
      }

      setUser(mergedUser);
      await LocalStorageRepository.saveUser(mergedUser);

      if (realPid || healthCard.patientId === mergedUser.patientId) {
        setHealthCard((prev) => {
          const updated: HealthCardModel = {
            ...prev,
            patientId: mergedUser.patientId || prev.patientId,
            name: mergedUser.name || prev.name,
            phone: mergedUser.phone,
            age: mergedUser.age ?? prev.age,
            gender: mergedUser.gender || prev.gender,
            bloodGroup: mergedUser.bloodGroup || prev.bloodGroup,
            address: mergedUser.address || prev.address,
            city: mergedUser.city || prev.city,
          };
          void LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
      }

      void bookingsApi
        .getPatientBookings(
          mergedUser.phone,
          [cleanMobile, cleanWhatsapp],
          mergedUser.patientId
        )
        .then(async (remoteBookings) => {
          if (remoteBookings.length === 0) return;
          const storedLocal = await LocalStorageRepository.getBookings();
          setBookings((prev) => {
            const base = prev.length > 0 ? prev : storedLocal;
            const merged = mergeBookingLists(base, remoteBookings);
            void LocalStorageRepository.saveBookings(merged);
            setLatestBooking(merged[0] ?? null);
            return merged;
          });
        })
        .catch(() => {});

      return mergedUser;
    },
    [authToken, healthCard.patientId, isLoggedIn, selectedCity, user]
  );

  const sendContactUpdateOtp = useCallback(
    async (params: {
      target: 'mobile' | 'email';
      newValue: string;
    }): Promise<{ message?: string; devOtp?: string; deliveredToEmail: string }> => {
      if (params.target === 'mobile') {
        const cleanMobile = extractPhone10(params.newValue);
        if (cleanMobile.length !== 10) {
          throw new Error('Please enter a valid 10-digit mobile number.');
        }
        const currentMobile = extractPhone10(user.phone);
        if (currentMobile && cleanMobile === currentMobile) {
          throw new Error('This mobile number is already saved in your profile.');
        }
        const targetEmail = (user.email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
          throw new Error(
            'Please add & verify your Email Address first — OTP is sent only via Email.'
          );
        }
        const res = await healthCardApi.sendOtp({ channel: 'email', email: targetEmail });
        if (!res?.success) {
          throw new Error(res?.message || 'Unable to send verification OTP to your email.');
        }
        return { message: res.message, devOtp: res.otp, deliveredToEmail: targetEmail };
      }

      const cleanEmail = params.newValue.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error('Please enter a valid email address.');
      }
      if (user.email?.trim().toLowerCase() === cleanEmail) {
        throw new Error('This email address is already saved in your profile.');
      }
      const res = await healthCardApi.sendOtp({ channel: 'email', email: cleanEmail });
      if (!res?.success) {
        throw new Error(res?.message || 'Unable to send verification OTP to this email.');
      }
      return { message: res.message, devOtp: res.otp, deliveredToEmail: cleanEmail };
    },
    [user.email, user.phone]
  );

  const verifyAndUpdateMobile = useCallback(
    async (params: { newMobile: string; otp: string }): Promise<UserModel> => {
      const cleanMobile = extractPhone10(params.newMobile);
      const cleanOtp = params.otp.trim();
      if (cleanMobile.length !== 10) {
        throw new Error('Please enter a valid 10-digit mobile number.');
      }
      if (cleanOtp.length < 4) {
        throw new Error('Please enter the verification OTP sent to your email.');
      }
      const verificationEmail = (user.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(verificationEmail)) {
        throw new Error('Please verify your Email Address first before updating mobile.');
      }

      // OTP is always verified via Email, never SMS
      const verifyRes = await healthCardApi.verifyOtp({
        email: verificationEmail,
        otp: cleanOtp,
      });
      if (verifyRes?.success === false || (!verifyRes?.success && !verifyRes?.verified)) {
        throw new Error(verifyRes?.message || 'Invalid or expired Email OTP. Please try again.');
      }

      // Preserve existing Patient ID strictly: never swap accounts or change patientId
      const lockedPatientId =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : undefined) ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined);

      const oldMobile = extractPhone10(user.phone);
      const oldWhatsapp = extractPhone10(user.whatsappNumber);
      const nextWhatsapp =
        !oldWhatsapp || oldWhatsapp === oldMobile ? `+91 ${cleanMobile}` : user.whatsappNumber;

      const token = authToken || (await LocalStorageRepository.getAuthToken());
      let backendUpdated = false;

      if (lockedPatientId) {
        await healthCardApi.updateHealthCardProfile({
          patientId: lockedPatientId,
          mobile: cleanMobile,
          whatsappNumber: extractPhone10(nextWhatsapp) || cleanMobile,
          email: user.email?.trim() || undefined,
        });
        backendUpdated = true;
      }

      if (token) {
        try {
          await authApi.updatePatientProfile({
            mobile: cleanMobile,
            email: user.email?.trim() || undefined,
            name: user.name && user.name !== 'Patient' ? user.name : undefined,
            age: user.age ?? 25,
            gender: user.gender || 'Male',
            address: user.address || undefined,
            pincode: user.pincode || undefined,
            whatsappNumber: extractPhone10(nextWhatsapp) || cleanMobile,
          });
          backendUpdated = true;
        } catch (err) {
          if (!backendUpdated) throw err;
        }
      }

      const updatedUser: UserModel = {
        ...user,
        patientId: lockedPatientId || user.patientId,
        phone: `+91 ${cleanMobile}`,
        whatsappNumber: nextWhatsapp,
      };
      setUser(updatedUser);
      await LocalStorageRepository.saveUser(updatedUser);

      setHealthCard((prev) => {
        const updatedCard: HealthCardModel = {
          ...prev,
          patientId: lockedPatientId || prev.patientId,
          phone: updatedUser.phone,
        };
        void LocalStorageRepository.saveHealthCard(updatedCard);
        return updatedCard;
      });

      void bookingsApi
        .getPatientBookings(updatedUser.phone, [cleanMobile], updatedUser.patientId)
        .then(async (remoteBookings) => {
          if (remoteBookings.length === 0) return;
          const storedLocal = await LocalStorageRepository.getBookings();
          setBookings((prev) => {
            const base = prev.length > 0 ? prev : storedLocal;
            const merged = mergeBookingLists(base, remoteBookings);
            void LocalStorageRepository.saveBookings(merged);
            setLatestBooking(merged[0] ?? null);
            return merged;
          });
        })
        .catch(() => {});

      return updatedUser;
    },
    [authToken, healthCard.patientId, user]
  );

  const verifyAndUpdateEmail = useCallback(
    async (params: { newEmail: string; otp: string }): Promise<UserModel> => {
      const cleanEmail = params.newEmail.trim().toLowerCase();
      const cleanOtp = params.otp.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error('Please enter a valid email address.');
      }
      if (cleanOtp.length < 4) {
        throw new Error('Please enter the email verification OTP.');
      }

      const verifyRes = await healthCardApi.verifyOtp({
        email: cleanEmail,
        otp: cleanOtp,
      });
      if (verifyRes?.success === false || (!verifyRes?.success && !verifyRes?.verified)) {
        throw new Error(verifyRes?.message || 'Invalid or expired OTP. Please try again.');
      }

      // Preserve existing Patient ID strictly: never swap accounts or change patientId
      const lockedPatientId =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : undefined) ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined);

      const token = authToken || (await LocalStorageRepository.getAuthToken());
      const currentMobile10 =
        extractPhone10(user.phone) || extractPhone10(healthCard.phone);
      let backendUpdated = false;

      if (lockedPatientId) {
        await healthCardApi.updateHealthCardProfile({
          patientId: lockedPatientId,
          email: cleanEmail,
          mobile: currentMobile10 || undefined,
        });
        backendUpdated = true;
      }

      if (token && currentMobile10.length === 10) {
        try {
          await authApi.updatePatientProfile({
            mobile: currentMobile10,
            email: cleanEmail,
            name: user.name && user.name !== 'Patient' ? user.name : undefined,
            age: user.age ?? 25,
            gender: user.gender || 'Male',
            address: user.address || undefined,
            pincode: user.pincode || undefined,
            whatsappNumber: extractPhone10(user.whatsappNumber) || currentMobile10,
          });
          backendUpdated = true;
        } catch (err) {
          if (!backendUpdated) throw err;
        }
      }

      const updatedUser: UserModel = {
        ...user,
        patientId: lockedPatientId || user.patientId,
        email: cleanEmail,
      };
      setUser(updatedUser);
      await LocalStorageRepository.saveUser(updatedUser);

      return updatedUser;
    },
    [authToken, healthCard.patientId, healthCard.phone, user]
  );

  // Location methods
  const filteredCities = useMemo(() => {
    if (!citySearchQuery.trim()) return HealthcareRepository.cities;
    const q = citySearchQuery.toLowerCase().trim();
    return HealthcareRepository.cities.filter(
      (c) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }, [citySearchQuery]);

  const selectCity = useCallback(
    async (city: string) => {
      setSelectedCity(city);
      await LocalStorageRepository.saveSelectedCity(city);
      setUser((prev) => {
        const updated = { ...prev, city };
        LocalStorageRepository.saveUser(updated);
        return updated;
      });
      if (user.patientId) {
        healthCardApi
          .updateHealthCardProfile({
            patientId: user.patientId,
            city,
          })
          .catch(() => {});
      }
    },
    [user.patientId]
  );

  // Cart methods
  const cartItemCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  const cartUniqueItemCount = cartItems.length;
  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (item.selectedPackage ? item.selectedPackage.price : item.service.basePrice) * item.quantity,
        0
      ),
    [cartItems]
  );
  const cartTotalAmount = useMemo(() => {
    const net = cartSubtotal - couponDiscount;
    return net > 0 ? net : 0;
  }, [cartSubtotal, couponDiscount]);

  const addToCart = useCallback(
    (service: ServiceModel, options?: { pkg?: ServicePackage | null; quantity?: number }) => {
      const pkg = options?.pkg ?? null;
      const qty = options?.quantity ?? 1;
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.service.id === service.id && (i.selectedPackage?.id ?? null) === (pkg?.id ?? null)
        );
        let next: CartItemModel[];
        if (idx >= 0) {
          next = prev.map((it, i) => (i === idx ? { ...it, quantity: it.quantity + qty } : it));
        } else {
          next = [
            ...prev,
            {
              id: `cart_${service.id}_${Date.now()}`,
              service,
              selectedPackage: pkg,
              quantity: qty,
            },
          ];
        }
        setCouponDiscount(recalcDiscount(next, appliedCoupon));
        return next;
      });
    },
    [appliedCoupon]
  );

  const updateCartQuantity = useCallback(
    (cartItemId: string, newQuantity: number) => {
      setCartItems((prev) => {
        const next =
          newQuantity <= 0
            ? prev.filter((item) => item.id !== cartItemId)
            : prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQuantity } : item));
        setCouponDiscount(recalcDiscount(next, appliedCoupon));
        return next;
      });
    },
    [appliedCoupon]
  );

  const removeCartItem = useCallback(
    (cartItemId: string) => {
      setCartItems((prev) => {
        const next = prev.filter((item) => item.id !== cartItemId);
        setCouponDiscount(recalcDiscount(next, appliedCoupon));
        return next;
      });
    },
    [appliedCoupon]
  );

  useEffect(() => {
    if (!cartHydratedRef.current) return;
    void LocalStorageRepository.saveCart({ items: cartItems, appliedCoupon });
  }, [appliedCoupon, cartItems]);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
    void LocalStorageRepository.clearCart();
  }, []);

  const applyCoupon = useCallback(
    (code: string) => {
      if (cartItems.length === 0) return false;
      const upper = code.trim().toUpperCase();
      if (upper === 'JHATKA20') {
        setAppliedCoupon(upper);
        setCouponDiscount(Math.round(cartSubtotal * 0.2));
        return true;
      }
      if (upper === 'JHATKA50') {
        setAppliedCoupon(upper);
        setCouponDiscount(cartSubtotal > 700 ? 700 : cartSubtotal);
        return true;
      }
      if (upper === 'WELCOME100') {
        setAppliedCoupon(upper);
        setCouponDiscount(cartSubtotal > 100 ? 100 : cartSubtotal);
        return true;
      }
      return false;
    },
    [cartItems.length, cartSubtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
  }, []);

  // Booking methods
  const refreshBookings = useCallback(async () => {
    try {
      const storedLocal = await LocalStorageRepository.getBookings();
      const extraPhones = storedLocal
        .map((b) => b.patientPhone)
        .filter((p): p is string => Boolean(p && p.trim()));
      if (healthCard.patientId !== DEMO_PATIENT_ID && healthCard.phone) {
        extraPhones.push(healthCard.phone);
      }
      const remoteBookings = await bookingsApi.getPatientBookings(
        user.phone,
        extraPhones,
        user.patientId || (healthCard.patientId !== DEMO_PATIENT_ID ? healthCard.patientId : undefined)
      );
      setBookings((prev) => {
        const base = prev.length > 0 ? prev : storedLocal;
        const merged = mergeBookingLists(base, remoteBookings);
        void LocalStorageRepository.saveBookings(merged);
        setLatestBooking(merged[0] ?? null);
        return merged;
      });
      refreshNotifications();
    } catch {
      // Keep existing local bookings on network error
    }
  }, [healthCard.patientId, healthCard.phone, refreshNotifications, user.patientId, user.phone]);

  const refreshFamilyMembers = useCallback(async () => {
    const familyId = user.familyId?.trim() || undefined;
    const rawPatientId =
      user.patientId && user.patientId !== DEMO_PATIENT_ID
        ? user.patientId
        : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
        ? healthCard.patientId
        : undefined;
    const patientId = rawPatientId?.trim() || undefined;
    if (!familyId && !patientId) return;
    try {
      const famRes = await healthCardApi.getFamilyMembers({ familyId, patientId });
      if (famRes?.success) {
        applySyncedFamilyMembers(famRes.members ?? [], {
          primaryPatientId: patientId,
          discoveredFamilyId: famRes.familyId || famRes.family?.familyId,
        });
      }
    } catch {
      // Keep existing local members on network error
    }
  }, [applySyncedFamilyMembers, healthCard.patientId, user.familyId, user.patientId]);

  const createBookingsBatch = useCallback(
    async (params: {
      items: CartItemModel[];
      totalAmount: number;
      scheduledDate: Date;
      scheduledTime: string;
      patientName: string;
      patientAge: string;
      patientGender: string;
      patientPhone: string;
      address: string;
      city: string;
      paymentMethod: string;
    }): Promise<BookingModel[]> => {
      const targetItems = params.items.length > 0 ? params.items : [];
      if (targetItems.length === 0) {
        throw new Error('No services selected for booking.');
      }

      setBookingLoading(true);
      try {
        const lineTotals = targetItems.map(
          (item) =>
            (item.selectedPackage ? item.selectedPackage.price : item.service.basePrice) *
            item.quantity
        );
        const rawSubtotal = lineTotals.reduce((s, v) => s + v, 0);
        const ratio = rawSubtotal > 0 ? Math.max(0, params.totalAmount) / rawSubtotal : 1;

        let allocated = 0;
        const itemAmounts = targetItems.map((_, idx) => {
          if (idx === targetItems.length - 1) {
            return Math.max(0, Math.round(params.totalAmount - allocated));
          }
          const share = Math.max(0, Math.round(lineTotals[idx] * ratio));
          allocated += share;
          return share;
        });

        const created: BookingModel[] = [];

        for (let idx = 0; idx < targetItems.length; idx += 1) {
          const item = targetItems[idx];
          const itemAmount = itemAmounts[idx];
          let bookingId = '';
          const serviceTitle = item.service.name ?? 'Healthcare Service';
          const category = item.service.category ?? 'General';
          const isHomeCare =
            category.toLowerCase().includes('home') || category.toLowerCase().includes('nursing');
          const isCod = params.paymentMethod.toLowerCase().includes('cash');
          const isValidObjectId = Boolean(
            item.service.id && /^[0-9a-fA-F]{24}$/.test(item.service.id)
          );

          const scheduledDateObj = item.appointmentDate
            ? new Date(item.appointmentDate)
            : params.scheduledDate;
          const scheduledDateStr = Number.isNaN(scheduledDateObj.getTime())
            ? params.scheduledDate.toISOString().split('T')[0]
            : scheduledDateObj.toISOString().split('T')[0];
          const scheduledTimeStr = item.appointmentTime || params.scheduledTime;
          const resolvedPatientName =
            item.patientName || params.patientName.trim() || user.name || 'Patient';

          if (isHomeCare && isValidObjectId) {
            const cleanPhone = (params.patientPhone.trim() || user.phone || '')
              .replace(/\D/g, '')
              .slice(-10);
            const hcRes = await bookingsApi.createHomeCareBooking({
              category: category.toLowerCase().includes('nursing') ? 'nursing-care' : 'home-care',
              serviceId: item.service.id,
              serviceName: serviceTitle,
              existingPatientId: user.patientId,
              patientType: user.patientId ? 'existing' : 'new',
              patientName: resolvedPatientName,
              patientAge: params.patientAge.trim() || undefined,
              patientGender: params.patientGender.trim() || 'Male',
              patientPhone: cleanPhone || params.patientPhone.trim() || user.phone,
              patientEmail: user.email || undefined,
              careType: item.selectedPackage?.title || serviceTitle,
              address: params.address.trim() || user.address || 'Lucknow',
              city: params.city.trim() || 'Lucknow',
              startDate: scheduledDateStr,
              startTime: scheduledTimeStr,
              duration: item.selectedPackage?.duration || '1 Visit',
              totalAmount: itemAmount,
              paymentMethod: isCod ? 'Cash' : 'online',
            });
            if (!hcRes?.success || !hcRes?.data?.bookingId) {
              throw new Error(hcRes?.message || 'Failed to create home care booking.');
            }
            bookingId = hcRes.data.bookingId;
          } else {
            const recapRes = await requestRecaptchaToken();
            if (!recapRes.success || !recapRes.token) {
              throw new Error(recapRes.error || 'Please complete human verification to proceed.');
            }
            const apptRes = await bookingsApi.createAppointment({
              patientName: resolvedPatientName,
              phone: params.patientPhone.trim() || user.phone,
              email: user.email || undefined,
              age: params.patientAge.trim() || undefined,
              gender: params.patientGender.trim() || 'Male',
              service: item.quantity > 1 ? `${serviceTitle} (x${item.quantity})` : serviceTitle,
              category,
              package: item.selectedPackage?.title,
              appointmentDate: scheduledDateStr,
              appointmentTime: scheduledTimeStr,
              patientAddress: params.address.trim() || user.address || 'Lucknow',
              zone: params.city.trim() || 'Lucknow',
              totalAmount: itemAmount,
              paymentMethod: params.paymentMethod,
              paymentStatus: 'Pending',
              recaptchaToken: recapRes.token,
            });
            if (typeof apptRes?.bookingId !== 'string' || !apptRes.bookingId) {
              throw new Error('Server did not return a booking ID.');
            }
            bookingId = apptRes.bookingId;
          }

          const booking: BookingModel = {
            id: bookingId,
            serviceName: item.quantity > 1 ? `${serviceTitle} (x${item.quantity})` : serviceTitle,
            serviceImage: item.service.imageKey ?? 'assets/images/physiotherapy.png',
            packageTitle: item.selectedPackage?.title,
            quantity: item.quantity || 1,
            amountPaid: 0,
            totalAmount: itemAmount,
            paymentStatus: 'Pending',
            bookingDate: new Date().toISOString(),
            scheduledDate: scheduledDateObj.toISOString(),
            scheduledTime: scheduledTimeStr,
            patientName: resolvedPatientName,
            patientAge: params.patientAge.trim() || '28',
            patientGender: params.patientGender.trim() || 'Male',
            patientPhone: params.patientPhone.trim() || user.phone || '',
            address: params.address.trim() || user.address || 'Lucknow',
            city: params.city.trim() || 'Lucknow',
            paymentMethod: params.paymentMethod,
            status: 'Booking Confirmed',
            partnerName: 'Not assigned yet',
            partnerPhone: '',
            partnerRole: 'Assignment pending',
            partnerEta: 'Assignment pending',
          };

          created.push(booking);
          setBookings((prev) => [booking, ...prev]);
          setLatestBooking(booking);
          await LocalStorageRepository.addBooking(booking);
        }

        return created;
      } finally {
        setBookingLoading(false);
      }
    },
    [requestRecaptchaToken, user]
  );

  const createBooking = useCallback(
    async (params: {
      items: CartItemModel[];
      totalAmount: number;
      scheduledDate: Date;
      scheduledTime: string;
      patientName: string;
      patientAge: string;
      patientGender: string;
      patientPhone: string;
      address: string;
      city: string;
      paymentMethod: string;
    }): Promise<BookingModel> => {
      const results = await createBookingsBatch(params);
      return results[0];
    },
    [createBookingsBatch]
  );

  const addBooking = useCallback(async (booking: BookingModel) => {
    setBookings((prev) => {
      const next = [booking, ...prev.filter((b) => b.id !== booking.id)];
      void LocalStorageRepository.saveBookings(next);
      return next;
    });
    setLatestBooking(booking);
  }, []);

  const selectBooking = useCallback((booking: BookingModel) => {
    setLatestBooking(booking);
  }, []);

  const updateBookingStatus = useCallback((bookingId: string, newStatus: string) => {
    setBookings((prev) => {
      const next = prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b));
      LocalStorageRepository.saveBookings(next);
      return next;
    });
    setLatestBooking((prev) => (prev?.id === bookingId ? { ...prev, status: newStatus } : prev));
  }, []);

  const markBookingPaid = useCallback(
    (
      bookingId: string,
      amountPaid: number,
      paymentMethod = 'Razorpay',
      options?: { syncPaymentRecord?: boolean }
    ) => {
      const applyPayment = (b: BookingModel): BookingModel => {
        const total = b.totalAmount ?? amountPaid;
        const paid = Math.min(total, amountPaid);
        const balanceDue = Math.max(0, total - paid);
        return {
          ...b,
          amountPaid: paid,
          balanceDue,
          paymentStatus: paid >= total ? 'Paid' : paid > 0 ? 'Partial' : b.paymentStatus,
          paymentMethod,
        };
      };

      setBookings((prev) => {
        const next = prev.map((b) => (b.id === bookingId ? applyPayment(b) : b));
        LocalStorageRepository.saveBookings(next);
        return next;
      });
      setLatestBooking((prev) => (prev?.id === bookingId ? applyPayment(prev) : prev));

      if (options?.syncPaymentRecord !== false && amountPaid > 0) {
        bookingsApi
          .syncPaymentRecordIfMissing({
            bookingId,
            amount: amountPaid,
            method: paymentMethod,
          })
          .catch(() => {});
      }
    },
    []
  );

  const recordBookingPayment = useCallback(
    async (params: { bookingId: string; amountPaid: number; paymentMethod: string }) => {
      await bookingsApi.createPaymentRecord({
        bookingId: params.bookingId,
        amount: params.amountPaid,
        method: params.paymentMethod,
        status: 'Paid',
      });
      markBookingPaid(params.bookingId, params.amountPaid, params.paymentMethod, {
        syncPaymentRecord: false,
      });
      await refreshBookings();
    },
    [markBookingPaid, refreshBookings]
  );

  // Health Card methods
  const registerHealthCard = useCallback(
    async (params: {
      name: string;
      phone: string;
      age: number;
      gender: string;
      bloodGroup: string;
      address?: string;
      city?: string;
      pincode?: string;
      photo?: string;
    }) => {
      const cleanMobile = extractPhone10(params.phone) || params.phone.trim();
      const targetCity = params.city?.trim() || selectedCity || user.city || 'Lucknow';
      const existingPid =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : '') ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID ? healthCard.patientId : '');

      let serverPatient: BackendPatientProfile | undefined;

      if (existingPid) {
        try {
          const updateRes = await healthCardApi.updateHealthCardProfile({
            patientId: existingPid,
            name: params.name,
            mobile: cleanMobile,
            email: user.email?.trim() || undefined,
            age: params.age,
            gender: params.gender,
            bloodGroup: params.bloodGroup || undefined,
            address: params.address,
            city: targetCity,
            pincode: params.pincode || undefined,
            photo: params.photo,
          });
          serverPatient = updateRes?.patient;
        } catch (err) {
          const status = (err as { status?: number })?.status;
          if (status !== 404) {
            throw err;
          }
        }
      }

      if (!serverPatient) {
        const regRes = await healthCardApi.registerHealthCard({
          name: params.name,
          mobile: cleanMobile,
          email: user.email?.trim() || undefined,
          age: params.age,
          gender: params.gender,
          bloodGroup: params.bloodGroup,
          address: params.address,
          city: targetCity,
          familyId: user.familyId,
          photo: params.photo,
          source: 'Website',
        });
        serverPatient = regRes?.patient;

        if (regRes?.exists && serverPatient?.patientId) {
          const updateExistingRes = await healthCardApi
            .updateHealthCardProfile({
              patientId: serverPatient.patientId,
              name: params.name,
              mobile: cleanMobile,
              age: params.age,
              gender: params.gender,
              bloodGroup: params.bloodGroup || undefined,
              address: params.address,
              city: targetCity,
              pincode: params.pincode || undefined,
              photo: params.photo,
            })
            .catch(() => null);
          if (updateExistingRes?.patient) {
            serverPatient = updateExistingRes.patient;
          }
        }
      }

      const resolvedPatientId =
        serverPatient?.patientId ||
        existingPid ||
        `DJM-PT-${10000 + Math.floor(Math.random() * 90000)}`;
      const resolvedFamilyId = serverPatient?.familyId || user.familyId;
      const resolvedQrToken = serverPatient?.qrToken || user.qrToken;
      const resolvedCardStatus = serverPatient?.cardStatus || user.cardStatus || 'ACTIVE';
      const resolvedPhoto = serverPatient?.photo || params.photo || user.photo;

      const mappedServerUser = serverPatient
        ? mapBackendPatientToUser(serverPatient, targetCity)
        : null;

      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const newCard: HealthCardModel = {
        patientId: resolvedPatientId,
        name: mappedServerUser?.name || params.name,
        phone: mappedServerUser?.phone || (cleanMobile.length === 10 ? `+91 ${cleanMobile}` : params.phone),
        age: mappedServerUser?.age ?? params.age,
        gender: mappedServerUser?.gender || params.gender,
        bloodGroup: mappedServerUser?.bloodGroup || params.bloodGroup,
        address: mappedServerUser?.address || params.address || user.address || 'Lucknow',
        city: mappedServerUser?.city || targetCity,
        issueDate: healthCard.patientId === resolvedPatientId ? healthCard.issueDate : new Date(now).toISOString(),
        validUntil:
          healthCard.patientId === resolvedPatientId
            ? healthCard.validUntil
            : new Date(now + 3650 * dayMs).toISOString(),
        isVerified: resolvedCardStatus.toUpperCase() !== 'INACTIVE',
        cardStatus: resolvedCardStatus,
        qrToken: resolvedQrToken,
        cardDeactivationReason: serverPatient?.cardDeactivationReason,
        familyMembers: healthCard.familyMembers,
        healthRecords:
          healthCard.patientId === resolvedPatientId && healthCard.healthRecords.length > 0
            ? healthCard.healthRecords
            : [
                {
                  id: 'rec_welcome',
                  title: 'Health Card Registration',
                  category: 'Digital Card',
                  date: new Date(now).toISOString(),
                  doctorOrLab: 'Dr Jhatka Medicare Portal',
                  notes: 'Digital Health Card verified and activated for lifetime home care benefits.',
                },
              ],
      };
      setHealthCard(newCard);
      await LocalStorageRepository.saveHealthCard(newCard);

      const updatedUser: UserModel = {
        ...user,
        ...(mappedServerUser || {}),
        name: mappedServerUser?.name || params.name,
        phone: mappedServerUser?.phone || newCard.phone,
        age: mappedServerUser?.age ?? params.age,
        gender: mappedServerUser?.gender || params.gender,
        bloodGroup: mappedServerUser?.bloodGroup || params.bloodGroup,
        address: mappedServerUser?.address || params.address || user.address,
        city: mappedServerUser?.city || targetCity,
        pincode: params.pincode || mappedServerUser?.pincode || user.pincode,
        photo: resolvedPhoto,
        patientId: resolvedPatientId,
        familyId: resolvedFamilyId,
        cardStatus: resolvedCardStatus,
        qrToken: resolvedQrToken,
      };
      setUser(updatedUser);
      await LocalStorageRepository.saveUser(updatedUser);

      if (resolvedPatientId && resolvedPatientId !== DEMO_PATIENT_ID) {
        void syncHealthCardDashboard(resolvedPatientId);
      }
    },
    [
      healthCard.familyMembers,
      healthCard.healthRecords,
      healthCard.issueDate,
      healthCard.patientId,
      healthCard.validUntil,
      selectedCity,
      syncHealthCardDashboard,
      user,
    ]
  );

  const addHealthCardFamilyMember = useCallback(
    async (member: Omit<HealthCardFamilyMember, 'id'>): Promise<AddFamilyMemberResult> => {
      const realPatientId =
        user.patientId && user.patientId !== DEMO_PATIENT_ID
          ? user.patientId
          : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined;
      const familyId = user.familyId?.trim() || undefined;

      if (!realPatientId && !familyId) {
        const localOnly: HealthCardFamilyMember = {
          ...member,
          id: `fam_${Date.now()}`,
        };
        setHealthCard((prev) => {
          const updated: HealthCardModel = {
            ...prev,
            familyMembers: [...prev.familyMembers, localOnly],
          };
          void LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
        return {
          synced: false,
          member: localOnly,
          errorMessage: 'Saved on device. Register your Health Card to sync across devices.',
        };
      }

      try {
        const res = await healthCardApi.addFamilyMember({
          primaryPatientId: realPatientId,
          familyId,
          name: member.name,
          relation: member.relation,
          mobile: member.mobile,
          age: member.age,
          gender: member.gender,
          bloodGroup: member.bloodGroup,
        });

        const discoveredFamilyId =
          res?.familyId || res?.family?.familyId || res?.member?.familyId;
        if (discoveredFamilyId) {
          setUser((prev) => {
            if (prev.familyId === discoveredFamilyId) return prev;
            const nextUser = { ...prev, familyId: discoveredFamilyId };
            void LocalStorageRepository.saveUser(nextUser);
            return nextUser;
          });
        }

        const createdMember: HealthCardFamilyMember = res?.member
          ? {
              id: res.member.patientId,
              name: res.member.name || member.name,
              relation: res.member.relation || member.relation,
              age: typeof res.member.age === 'number' ? res.member.age : member.age,
              gender: res.member.gender || member.gender,
              bloodGroup: res.member.bloodGroup || member.bloodGroup,
              mobile: res.member.mobile || member.mobile,
            }
          : {
              ...member,
              id: `fam_${Date.now()}`,
            };

        setHealthCard((prev) => {
          const filtered = prev.familyMembers.filter((m) => m.id !== createdMember.id);
          const updated: HealthCardModel = {
            ...prev,
            familyMembers: [...filtered, createdMember],
          };
          void LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });

        void refreshFamilyMembers();
        return { synced: Boolean(res?.member?.patientId), member: createdMember };
      } catch (err) {
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          return {
            synced: false,
            rejected: true,
            errorMessage: err.message || 'Unable to add family member.',
          };
        }

        const offlineMember: HealthCardFamilyMember = {
          ...member,
          id: `fam_${Date.now()}`,
        };
        setHealthCard((prev) => {
          const updated: HealthCardModel = {
            ...prev,
            familyMembers: [...prev.familyMembers, offlineMember],
          };
          void LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
        return {
          synced: false,
          member: offlineMember,
          errorMessage:
            err instanceof Error ? err.message : 'Network error; saved locally on device.',
        };
      }
    },
    [healthCard.patientId, refreshFamilyMembers, user.familyId, user.patientId]
  );

  const removeHealthCardFamilyMember = useCallback(
    async (memberId: string): Promise<RemoveFamilyMemberResult> => {
      const isLocalOnly = memberId.startsWith('fam_');
      if (!isLocalOnly) {
        const nextHidden = await LocalStorageRepository.hideFamilyMemberId(memberId);
        hiddenFamilyIdsRef.current = nextHidden;
        setHiddenFamilyMembersCount(nextHidden.length);
      }
      setHealthCard((prev) => {
        const updated: HealthCardModel = {
          ...prev,
          familyMembers: prev.familyMembers.filter((m) => m.id !== memberId),
        };
        void LocalStorageRepository.saveHealthCard(updated);
        return updated;
      });
      return {
        removedLocally: isLocalOnly,
        hiddenFromServerList: !isLocalOnly,
      };
    },
    []
  );

  const restoreHiddenFamilyMembers = useCallback(async () => {
    await LocalStorageRepository.clearHiddenFamilyMemberIds();
    hiddenFamilyIdsRef.current = [];
    setHiddenFamilyMembersCount(0);
    await refreshFamilyMembers();
  }, [refreshFamilyMembers]);

  const addHealthCardRecord = useCallback(
    async (
      record: Omit<HealthRecordItem, 'id' | 'date'> & {
        file?: {
          uri: string;
          name: string;
          mimeType: string;
          uploadSource?: 'Take Photo' | 'Gallery';
        };
      }
    ): Promise<AddHealthRecordResult> => {
      const { file, ...recordFields } = record;
      const realPatientId =
        user.patientId && user.patientId !== DEMO_PATIENT_ID
          ? user.patientId
          : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined;
      const phone10 = extractPhone10(user.phone) || extractPhone10(healthCard.phone);
      const patientDisplayName =
        (user.name && user.name !== 'Patient' ? user.name : healthCard.name) || 'Patient';

      if (file) {
        try {
          const uploadRes = await contentApi.uploadPrescription({
            fileUri: file.uri,
            fileName: file.name,
            mimeType: file.mimeType,
            patientName: patientDisplayName,
            patientPhone: phone10 || '9999999999',
            patientId: realPatientId,
            notes: [recordFields.title, recordFields.category, recordFields.notes]
              .filter(Boolean)
              .join(' — '),
            uploadSource: file.uploadSource || 'Gallery',
          });

          if (uploadRes?.success && uploadRes.prescription) {
            const rx = uploadRes.prescription;
            const rxKey = rx.prescriptionId || rx._id || String(Date.now());
            const uploadedRec: HealthRecordItem = {
              id: `rx_${rxKey}`,
              title:
                recordFields.title ||
                (rx.prescriptionId ? `Prescription ${rx.prescriptionId}` : 'Medical Record'),
              category: recordFields.category || 'Prescription',
              date: rx.createdAt || new Date().toISOString(),
              doctorOrLab: recordFields.doctorOrLab || rx.uploadSource || 'Uploaded Attachment',
              notes: recordFields.notes || rx.notes || 'Attached medical file',
              prescriptionId: rx.prescriptionId,
              fileName: rx.fileName || file.name,
              fileType: rx.fileType || file.mimeType,
              status: rx.status,
              fileUrl: getPrescriptionFileUrl(rx, false),
              downloadUrl: getPrescriptionFileUrl(rx, true),
            };
            setHealthCard((prev) => {
              const filtered = prev.healthRecords.filter((r) => r.id !== uploadedRec.id);
              const updated: HealthCardModel = {
                ...prev,
                healthRecords: [uploadedRec, ...filtered],
              };
              void LocalStorageRepository.saveHealthCard(updated);
              return updated;
            });
            if (realPatientId) {
              void syncHealthCardDashboard(realPatientId);
            }
            return { synced: true, record: uploadedRec };
          }
        } catch (err) {
          const localFallbackWithFile: HealthRecordItem = {
            ...recordFields,
            id: `rec_${Date.now()}`,
            date: new Date().toISOString(),
            fileName: file.name,
            fileType: file.mimeType,
            fileUrl: file.uri,
          };
          setHealthCard((prev) => {
            const updated: HealthCardModel = {
              ...prev,
              healthRecords: [localFallbackWithFile, ...prev.healthRecords],
            };
            void LocalStorageRepository.saveHealthCard(updated);
            return updated;
          });
          return {
            synced: false,
            record: localFallbackWithFile,
            errorMessage:
              err instanceof Error
                ? `${err.message} Saved locally on device.`
                : 'Upload failed; saved locally on device.',
          };
        }
      }

      const newRec: HealthRecordItem = {
        ...recordFields,
        id: `rec_${Date.now()}`,
        date: new Date().toISOString(),
      };
      setHealthCard((prev) => {
        const updated: HealthCardModel = {
          ...prev,
          healthRecords: [newRec, ...prev.healthRecords],
        };
        void LocalStorageRepository.saveHealthCard(updated);
        return updated;
      });
      return { synced: false, record: newRec };
    },
    [
      healthCard.name,
      healthCard.patientId,
      healthCard.phone,
      syncHealthCardDashboard,
      user.name,
      user.patientId,
      user.phone,
    ]
  );

  const updateNotificationPreferences = useCallback(
    async (patch: Partial<NotificationPreferences>): Promise<boolean> => {
      const mergedPrefs: NotificationPreferences = {
        ...notificationPreferences,
        ...patch,
      };
      setNotificationPreferences(mergedPrefs);
      await LocalStorageRepository.saveNotificationPreferences(mergedPrefs);

      setUser((prev) => {
        const nextUser = { ...prev, notificationPreferences: mergedPrefs };
        void LocalStorageRepository.saveUser(nextUser);
        return nextUser;
      });

      const realPatientId =
        user.patientId && user.patientId !== DEMO_PATIENT_ID
          ? user.patientId
          : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
          ? healthCard.patientId
          : undefined;

      if (!realPatientId) return false;
      try {
        await healthCardApi.updateHealthCardProfile({
          patientId: realPatientId,
          notificationPreferences: mergedPrefs,
        });
        return true;
      } catch {
        return false;
      }
    },
    [healthCard.patientId, notificationPreferences, user.patientId]
  );

  const resetHealthCardToDemo = useCallback(async () => {
    const demo = createDemoHealthCard();
    setHealthCard(demo);
    await LocalStorageRepository.saveHealthCard(demo);
  }, []);

  const resendHealthCard = useCallback(
    async (channel: 'whatsapp' | 'email' | 'all') => {
      const targetPid =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : '') ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID ? healthCard.patientId : '');
      if (!targetPid) {
        throw new Error('Register your Health Card first before resending.');
      }
      return healthCardApi.resendHealthCard({ patientId: targetPid, channel });
    },
    [healthCard.patientId, user.patientId]
  );

  const updateHealthCardStatus = useCallback(
    async (action: 'deactivate' | 'reactivate', reason?: string): Promise<string> => {
      const targetPid =
        (user.patientId && user.patientId !== DEMO_PATIENT_ID ? user.patientId : '') ||
        (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID ? healthCard.patientId : '');
      if (!targetPid) {
        throw new Error('Health Card is not issued yet.');
      }

      const res = await healthCardApi.toggleHealthCardStatus({
        patientId: targetPid,
        action,
        reason,
        performedBy: 'Patient App',
      });

      const nextStatus = (
        res.cardStatus ||
        res.patient?.cardStatus ||
        (action === 'reactivate' ? 'ACTIVE' : 'INACTIVE')
      ).toUpperCase();
      const nextActive = nextStatus !== 'INACTIVE';
      const nextReason = nextActive
        ? undefined
        : res.patient?.cardDeactivationReason || reason || 'Deactivated by Patient';

      setUser((prev) => {
        const updatedUser: UserModel = {
          ...prev,
          cardStatus: nextStatus,
          cardDeactivationReason: nextReason,
          qrToken: res.patient?.qrToken || prev.qrToken,
        };
        void LocalStorageRepository.saveUser(updatedUser);
        return updatedUser;
      });

      setHealthCard((prev) => {
        const updatedCard: HealthCardModel = {
          ...prev,
          cardStatus: nextStatus,
          isVerified: nextActive,
          qrToken: res.patient?.qrToken || prev.qrToken,
          cardDeactivationReason: nextReason,
        };
        void LocalStorageRepository.saveHealthCard(updatedCard);
        return updatedCard;
      });

      refreshNotifications();
      return nextStatus;
    },
    [healthCard.patientId, refreshNotifications, user.patientId]
  );

  const value: AppContextValue = {
    servicesCatalog,
    catalogLoading,
    refreshServicesCatalog,
    currentTabIndex,
    setTabIndex,
    selectedServicesCategory,
    setSelectedServicesCategory,
    homeSearchQuery,
    setHomeSearchQuery,
    user,
    authToken,
    authHydrated,
    isLoggedIn,
    authLoading,
    sendOtp,
    verifyOtp,
    completeGoogleLoginSession,
    logout,
    updateUser,
    sendContactUpdateOtp,
    verifyAndUpdateMobile,
    verifyAndUpdateEmail,
    savePatientProfile,
    selectedCity,
    citySearchQuery,
    setCitySearchQuery,
    filteredCities,
    selectCity,
    cartItems,
    cartItemCount,
    cartUniqueItemCount,
    appliedCoupon,
    couponDiscount,
    cartSubtotal,
    cartTotalAmount,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    bookings,
    latestBooking,
    bookingLoading,
    createBooking,
    createBookingsBatch,
    addBooking,
    refreshBookings,
    refreshFamilyMembers,
    selectBooking,
    updateBookingStatus,
    markBookingPaid,
    recordBookingPayment,
    healthCard,
    healthCardSyncing,
    syncHealthCardDashboard,
    registerHealthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    hiddenFamilyMembersCount,
    restoreHiddenFamilyMembers,
    addHealthCardRecord,
    dashboardPayments,
    notificationPreferences,
    updateNotificationPreferences,
    resendHealthCard,
    updateHealthCardStatus,
    resetHealthCardToDemo,
    notifications,
    unreadNotificationsCount,
    refreshNotifications,
    markAllNotificationsRead,
    markNotificationRead,
    showToast,
    hideToast,
  };

  return (
    <AppContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        {toast && (
          <Animated.View
            style={[
              styles.toastContainer,
              { backgroundColor: toast.backgroundColor ?? AppColors.textDark },
              {
                opacity: toastAnim,
                transform: [
                  {
                    translateY: toastAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.toastText} numberOfLines={2}>
              {toast.message}
            </Text>
            {Boolean(toast.actionLabel) && (
              <TouchableOpacity
                onPress={() => {
                  hideToast();
                  toast.onAction?.();
                }}
                style={styles.toastAction}
              >
                <Text style={styles.toastActionText}>{toast.actionLabel}</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        )}
      </View>
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 84,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 9999,
    ...createShadow('#000000', 0.2, 10, 4, 8),
  },
  toastText: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  toastAction: {
    marginLeft: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toastActionText: {
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
    fontSize: 13,
  },
});
