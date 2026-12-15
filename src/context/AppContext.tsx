import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import { LocalStorageRepository } from '../repositories/localStorage';
import { authApi, mapBackendPatientToUser } from '../services/authApi';
import { bookingsApi } from '../services/bookingsApi';
import { catalogApi } from '../services/catalogApi';
import { contentApi } from '../services/contentApi';
import { healthCardApi } from '../services/healthCardApi';
import {
  BackendPatientProfile,
  BookingModel,
  CartItemModel,
  CityModel,
  HealthCardFamilyMember,
  HealthCardModel,
  HealthRecordItem,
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

interface ToastState {
  message: string;
  backgroundColor?: string;
  actionLabel?: string;
  onAction?: () => void;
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
  addBooking: (booking: BookingModel) => Promise<void>;
  refreshBookings: () => Promise<void>;
  refreshFamilyMembers: () => Promise<void>;
  selectBooking: (booking: BookingModel) => void;
  updateBookingStatus: (bookingId: string, newStatus: string) => void;
  markBookingPaid: (bookingId: string, amountPaid: number, paymentMethod?: string) => void;

  // Health Card State
  healthCard: HealthCardModel;
  registerHealthCard: (params: {
    name: string;
    phone: string;
    age: number;
    gender: string;
    bloodGroup: string;
    address?: string;
    city?: string;
  }) => Promise<void>;
  addHealthCardFamilyMember: (member: Omit<HealthCardFamilyMember, 'id'>) => Promise<void>;
  removeHealthCardFamilyMember: (memberId: string) => Promise<void>;
  addHealthCardRecord: (record: Omit<HealthRecordItem, 'id' | 'date'>) => Promise<void>;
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

function buildInitialCart(): CartItemModel[] {
  const physio = HealthcareRepository.getServiceById('physio_1');
  const doctor = HealthcareRepository.getServiceById('doc_visit_1');
  const items: CartItemModel[] = [];
  if (physio) {
    items.push({
      id: 'cart_physio',
      service: physio,
      quantity: 1,
      selectedPackage: physio.packages[0] ?? null,
    });
  }
  if (doctor) {
    items.push({
      id: 'cart_doctor',
      service: doctor,
      quantity: 1,
      selectedPackage: doctor.packages[0] ?? null,
    });
  }
  return items;
}

function recalcDiscount(items: CartItemModel[], coupon: string | null): number {
  const sub = items.reduce(
    (sum, item) => sum + (item.selectedPackage ? item.selectedPackage.price : item.service.basePrice) * item.quantity,
    0
  );
  if (coupon === 'JHATKA20') return sub * 0.2;
  if (coupon === 'JHATKA50') return sub > 700 ? 700 : sub;
  if (coupon === 'WELCOME100') return sub > 100 ? 100 : sub;
  return 0;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // App navigation state
  const [currentTabIndex, setTabIndex] = useState(0);
  const [selectedServicesCategory, setSelectedServicesCategory] = useState('All');
  const [homeSearchQuery, setHomeSearchQuery] = useState('');

  // Auth state
  const [user, setUser] = useState<UserModel>({
    name: 'Patient',
    email: '',
    phone: '+91 9876543210',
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

  // Cart state
  const [cartItems, setCartItems] = useState<CartItemModel[]>(() => buildInitialCart());
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>('JHATKA50');
  const [couponDiscount, setCouponDiscount] = useState<number>(700);

  // Bookings state
  const [bookings, setBookings] = useState<BookingModel[]>([]);
  const [latestBooking, setLatestBooking] = useState<BookingModel | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Health Card state
  const [healthCard, setHealthCard] = useState<HealthCardModel>(() => createDemoHealthCard());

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
  const toastAnim = useRef(new Animated.Value(0)).current;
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
    refreshServicesCatalog();
  }, [refreshServicesCatalog]);

  useEffect(() => {
    (async () => {
      const [loadedUser, loggedIn, storedToken, city, loadedBookings, loadedCard] = await Promise.all([
        LocalStorageRepository.getUser(),
        LocalStorageRepository.isLoggedIn(),
        LocalStorageRepository.getAuthToken(),
        LocalStorageRepository.getSelectedCity(),
        LocalStorageRepository.getBookings(),
        LocalStorageRepository.getHealthCard(),
      ]);
      setUser(loadedUser);
      setAuthToken(storedToken);
      setIsLoggedIn(loggedIn);
      setSelectedCity(city);
      setBookings(loadedBookings);
      if (loadedBookings.length > 0) setLatestBooking(loadedBookings[0]);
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
              if (syncedUser.patientId) {
                setHealthCard((prev) => {
                  const updated: HealthCardModel = {
                    ...prev,
                    patientId: syncedUser.patientId || prev.patientId,
                    name: syncedUser.name || prev.name,
                    phone: syncedUser.phone ?? '',
                    age: syncedUser.age ?? prev.age,
                    gender: syncedUser.gender || prev.gender,
                    bloodGroup: syncedUser.bloodGroup || prev.bloodGroup,
                    address: syncedUser.address || prev.address,
                    city: syncedUser.city || prev.city,
                  };
                  LocalStorageRepository.saveHealthCard(updated);
                  return updated;
                });
              }
            }
          })
          .catch(() => {});

        bookingsApi
          .getPatientBookings(loadedUser.phone)
          .then(async (remoteBookings) => {
            setBookings(remoteBookings);
            setLatestBooking(remoteBookings[0] ?? null);
            await LocalStorageRepository.saveBookings(remoteBookings);
          })
          .catch(() => {});

        contentApi
          .getPatientNotifications()
          .then((res) => setNotifications(res.notifications))
          .catch(() => {});

        if (loadedUser.familyId || loadedUser.patientId) {
          healthCardApi
            .getFamilyMembers({
              familyId: loadedUser.familyId,
              patientId: loadedUser.patientId,
            })
            .then((famRes) => {
              if (famRes?.members?.length) {
                const mapped: HealthCardFamilyMember[] = famRes.members.map((m) => ({
                  id: m.patientId,
                  name: m.name,
                  relation: m.relation || 'Member',
                  age: m.age ?? 30,
                  gender: m.gender || 'Other',
                  bloodGroup: m.bloodGroup || 'O+',
                }));
                setHealthCard((prev) => {
                  const updated = { ...prev, familyMembers: mapped };
                  LocalStorageRepository.saveHealthCard(updated);
                  return updated;
                });
              }
            })
            .catch(() => {});
        }
      }
    })();
  }, []);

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

  // Auth methods
  const sendOtp = useCallback(async (identifier: string) => {
    setAuthLoading(true);
    try {
      const clean = identifier.trim();
      const isEmail = clean.includes('@');
      const digits = clean.replace(/\D/g, '').slice(-10);
      const res = await healthCardApi.sendOtp(
        isEmail
          ? { email: clean, channel: 'email' }
          : { mobile: digits, channel: 'sms' }
      );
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
      const clean = identifier.trim();
      const isEmail = clean.includes('@');
      const digits = clean.replace(/\D/g, '').slice(-10);
      const res = await healthCardApi.verifyOtp({
        ...(isEmail ? { email: clean } : { mobile: digits }),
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

      if (mappedUser.patientId) {
        setHealthCard((prev) => {
          const updated: HealthCardModel = {
            ...prev,
            patientId: mappedUser.patientId || prev.patientId,
            name: mappedUser.name || prev.name,
            phone: mappedUser.phone || (isEmail ? '' : `+91 ${digits}`),
            age: mappedUser.age ?? prev.age,
            gender: mappedUser.gender || prev.gender,
            bloodGroup: mappedUser.bloodGroup || prev.bloodGroup,
            address: mappedUser.address || prev.address,
            city: mappedUser.city || prev.city,
          };
          LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
      }

      bookingsApi
        .getPatientBookings(mappedUser.phone || digits)
        .then(async (remoteBookings) => {
          setBookings(remoteBookings);
          setLatestBooking(remoteBookings[0] ?? null);
          await LocalStorageRepository.saveBookings(remoteBookings);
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
  }, [selectedCity, showToast]);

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

      if (mappedUser.patientId) {
        setHealthCard((prev) => {
          const updated: HealthCardModel = {
            ...prev,
            patientId: mappedUser.patientId || prev.patientId,
            name: mappedUser.name || prev.name,
            phone: mappedUser.phone ?? '',
            age: mappedUser.age ?? prev.age,
            gender: mappedUser.gender || prev.gender,
            bloodGroup: mappedUser.bloodGroup || prev.bloodGroup,
            address: mappedUser.address || prev.address,
            city: mappedUser.city || prev.city,
          };
          LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
      }

      bookingsApi
        .getPatientBookings(mappedUser.phone)
        .then(async (remoteBookings) => {
          setBookings(remoteBookings);
          setLatestBooking(remoteBookings[0] ?? null);
          await LocalStorageRepository.saveBookings(remoteBookings);
        })
        .catch(() => {});

      refreshNotifications();

      if (mappedUser.familyId || mappedUser.patientId) {
        healthCardApi
          .getFamilyMembers({
            familyId: mappedUser.familyId,
            patientId: mappedUser.patientId,
          })
          .then((famRes) => {
            if (famRes?.members?.length) {
              const mapped: HealthCardFamilyMember[] = famRes.members.map((m) => ({
                id: m.patientId,
                name: m.name,
                relation: m.relation || 'Member',
                age: m.age ?? 30,
                gender: m.gender || 'Other',
                bloodGroup: m.bloodGroup || 'O+',
              }));
              setHealthCard((prev) => {
                const updated = { ...prev, familyMembers: mapped };
                LocalStorageRepository.saveHealthCard(updated);
                return updated;
              });
            }
          })
          .catch(() => {});
      }

      return mappedUser;
    },
    [selectedCity]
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
    setUser({
      name: 'Patient',
      email: '',
      phone: '',
      city: selectedCity || 'Lucknow',
      address: '',
    });
    setHealthCard(createDemoHealthCard());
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

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
  }, []);

  const applyCoupon = useCallback(
    (code: string) => {
      const upper = code.trim().toUpperCase();
      if (upper === 'JHATKA20') {
        setAppliedCoupon(upper);
        setCouponDiscount(cartSubtotal * 0.2);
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
    [cartSubtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
  }, []);

  // Booking methods
  const refreshBookings = useCallback(async () => {
    try {
      const remoteBookings = await bookingsApi.getPatientBookings(user.phone);
      setBookings(remoteBookings);
      setLatestBooking(remoteBookings[0] ?? null);
      await LocalStorageRepository.saveBookings(remoteBookings);
      refreshNotifications();
    } catch {
      // Keep existing local bookings on network error
    }
  }, [refreshNotifications, user.phone]);

  const refreshFamilyMembers = useCallback(async () => {
    const familyId = user.familyId;
    const patientId = user.patientId || healthCard.patientId;
    if (!familyId && !patientId) return;
    try {
      const famRes = await healthCardApi.getFamilyMembers({ familyId, patientId });
      if (famRes?.members?.length) {
        const mapped: HealthCardFamilyMember[] = famRes.members.map((m) => ({
          id: m.patientId,
          name: m.name,
          relation: m.relation || 'Member',
          age: m.age ?? 30,
          gender: m.gender || 'Other',
          bloodGroup: m.bloodGroup || 'O+',
        }));
        setHealthCard((prev) => {
          const updated = { ...prev, familyMembers: mapped };
          LocalStorageRepository.saveHealthCard(updated);
          return updated;
        });
      }
    } catch {
      // Keep existing local members on network error
    }
  }, [healthCard.patientId, user.familyId, user.patientId]);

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
    }) => {
      setBookingLoading(true);
      try {
        let bookingId = '';
        const primaryItem = params.items[0];
        const serviceTitle = primaryItem?.service.name ?? 'Healthcare Service';
        const category = primaryItem?.service.category ?? 'General';
        const isHomeCare =
          category.toLowerCase().includes('home') || category.toLowerCase().includes('nursing');
        const isCod = params.paymentMethod.toLowerCase().includes('cash');

        const isValidObjectId = Boolean(
          primaryItem?.service.id && /^[0-9a-fA-F]{24}$/.test(primaryItem.service.id)
        );
        if (isHomeCare && isValidObjectId) {
          const cleanPhone = (params.patientPhone.trim() || user.phone || '').replace(/\D/g, '').slice(-10);
          const hcRes = await bookingsApi.createHomeCareBooking({
            category: category.toLowerCase().includes('nursing') ? 'nursing-care' : 'home-care',
            serviceId: primaryItem.service.id,
            serviceName: serviceTitle,
            existingPatientId: user.patientId,
            patientType: user.patientId ? 'existing' : 'new',
            patientName: params.patientName.trim() || user.name || 'Patient',
            patientAge: params.patientAge.trim() || undefined,
            patientGender: params.patientGender.trim() || 'Male',
            patientPhone: cleanPhone || params.patientPhone.trim() || user.phone,
            patientEmail: user.email || undefined,
            careType: primaryItem?.selectedPackage?.title || serviceTitle,
            address: params.address.trim() || user.address || 'Lucknow',
            city: params.city.trim() || 'Lucknow',
            startDate: params.scheduledDate.toISOString().split('T')[0],
            startTime: params.scheduledTime,
            duration: primaryItem?.selectedPackage?.duration || '1 Visit',
            totalAmount: params.totalAmount,
            paymentMethod: isCod ? 'Cash' : 'online',
          });
          if (!hcRes?.success || !hcRes?.data?.bookingId) {
            throw new Error(hcRes?.message || 'Failed to create home care booking.');
          }
          bookingId = hcRes.data.bookingId;
        } else {
          const apptRes = await bookingsApi.createAppointment({
            patientName: params.patientName.trim() || user.name || 'Patient',
            phone: params.patientPhone.trim() || user.phone,
            email: user.email || undefined,
            age: params.patientAge.trim() || undefined,
            gender: params.patientGender.trim() || 'Male',
            service: serviceTitle,
            category,
            package: primaryItem?.selectedPackage?.title,
            appointmentDate: params.scheduledDate.toISOString().split('T')[0],
            appointmentTime: params.scheduledTime,
            patientAddress: params.address.trim() || user.address || 'Lucknow',
            zone: params.city.trim() || 'Lucknow',
            totalAmount: params.totalAmount,
            paymentMethod: params.paymentMethod,
            paymentStatus: 'Pending',
          });
          if (typeof apptRes?.bookingId !== 'string' || !apptRes.bookingId) {
            throw new Error('Server did not return a booking ID.');
          }
          bookingId = apptRes.bookingId;
        }

        const booking: BookingModel = {
          id: bookingId,
          serviceName: serviceTitle,
          serviceImage: primaryItem?.service.imageKey ?? 'assets/images/physiotherapy.png',
          packageTitle: primaryItem?.selectedPackage?.title,
          quantity: params.items.reduce((sum, i) => sum + i.quantity, 0) || 1,
          amountPaid: 0,
          totalAmount: params.totalAmount,
          paymentStatus: 'Pending',
          bookingDate: new Date().toISOString(),
          scheduledDate: params.scheduledDate.toISOString(),
          scheduledTime: params.scheduledTime,
          patientName: params.patientName.trim() || user.name || 'Patient',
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
        setBookings((prev) => [booking, ...prev]);
        setLatestBooking(booking);
        await LocalStorageRepository.addBooking(booking);
        return booking;
      } finally {
        setBookingLoading(false);
      }
    },
    [user]
  );

  const addBooking = useCallback(async (booking: BookingModel) => {
    setBookings((prev) => [booking, ...prev]);
    setLatestBooking(booking);
    await LocalStorageRepository.addBooking(booking);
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
    (bookingId: string, amountPaid: number, paymentMethod = 'Razorpay') => {
      setBookings((prev) => {
        const next = prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                amountPaid,
                paymentStatus:
                  amountPaid >= (b.totalAmount ?? amountPaid) ? 'Paid' : 'Partial',
                paymentMethod,
              }
            : b
        );
        LocalStorageRepository.saveBookings(next);
        return next;
      });
      setLatestBooking((prev) =>
        prev?.id === bookingId
          ? {
              ...prev,
              amountPaid,
              paymentStatus:
                amountPaid >= (prev.totalAmount ?? amountPaid) ? 'Paid' : 'Partial',
              paymentMethod,
            }
          : prev
      );
    },
    []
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
    }) => {
      let resolvedPatientId = `DJM-PT-${10000 + Math.floor(Math.random() * 90000)}`;
      let resolvedFamilyId = user.familyId;
      try {
        const res = await healthCardApi.registerHealthCard({
          name: params.name,
          mobile: params.phone,
          email: user.email || undefined,
          age: params.age,
          gender: params.gender,
          bloodGroup: params.bloodGroup,
          address: params.address,
          city: params.city || selectedCity,
          familyId: user.familyId,
        });
        if (res?.patient?.patientId) {
          resolvedPatientId = res.patient.patientId;
        }
        if (res?.patient?.familyId) {
          resolvedFamilyId = res.patient.familyId;
        }
      } catch {
        // Fallback to local health card registration
      }

      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const newCard: HealthCardModel = {
        patientId: resolvedPatientId,
        name: params.name,
        phone: params.phone,
        age: params.age,
        gender: params.gender,
        bloodGroup: params.bloodGroup,
        address: params.address ?? user.address ?? 'Lucknow',
        city: params.city ?? selectedCity ?? 'Lucknow',
        issueDate: new Date(now).toISOString(),
        validUntil: new Date(now + 3650 * dayMs).toISOString(),
        isVerified: true,
        familyMembers: healthCard.familyMembers,
        healthRecords: [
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
        name: params.name,
        phone: params.phone,
        age: params.age,
        gender: params.gender,
        bloodGroup: params.bloodGroup,
        address: params.address ?? user.address,
        city: params.city ?? user.city,
        patientId: resolvedPatientId,
        familyId: resolvedFamilyId,
      };
      setUser(updatedUser);
      await LocalStorageRepository.saveUser(updatedUser);
    },
    [healthCard.familyMembers, selectedCity, user]
  );

  const addHealthCardFamilyMember = useCallback(
    async (member: Omit<HealthCardFamilyMember, 'id'>) => {
      let memberId = `fam_${Date.now()}`;
      try {
        const res = await healthCardApi.addFamilyMember({
          primaryPatientId: user.patientId || healthCard.patientId,
          familyId: user.familyId,
          name: member.name,
          relation: member.relation,
          age: member.age,
          gender: member.gender,
          bloodGroup: member.bloodGroup,
        });
        if (res?.member?.patientId) {
          memberId = res.member.patientId;
        }
      } catch {
        // Keep local member fallback if offline
      }
      const newMember: HealthCardFamilyMember = {
        ...member,
        id: memberId,
      };
      const updated: HealthCardModel = {
        ...healthCard,
        familyMembers: [...healthCard.familyMembers, newMember],
      };
      setHealthCard(updated);
      await LocalStorageRepository.saveHealthCard(updated);
    },
    [healthCard, user.familyId, user.patientId]
  );

  const removeHealthCardFamilyMember = useCallback(
    async (memberId: string) => {
      const updated: HealthCardModel = {
        ...healthCard,
        familyMembers: healthCard.familyMembers.filter((m) => m.id !== memberId),
      };
      setHealthCard(updated);
      await LocalStorageRepository.saveHealthCard(updated);
    },
    [healthCard]
  );

  const addHealthCardRecord = useCallback(
    async (record: Omit<HealthRecordItem, 'id' | 'date'>) => {
      const newRec: HealthRecordItem = {
        ...record,
        id: `rec_${Date.now()}`,
        date: new Date().toISOString(),
      };
      const updated: HealthCardModel = {
        ...healthCard,
        healthRecords: [newRec, ...healthCard.healthRecords],
      };
      setHealthCard(updated);
      await LocalStorageRepository.saveHealthCard(updated);
    },
    [healthCard]
  );

  const resetHealthCardToDemo = useCallback(async () => {
    const demo = createDemoHealthCard();
    setHealthCard(demo);
    await LocalStorageRepository.saveHealthCard(demo);
  }, []);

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
    addBooking,
    refreshBookings,
    refreshFamilyMembers,
    selectBooking,
    updateBookingStatus,
    markBookingPaid,
    healthCard,
    registerHealthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    addHealthCardRecord,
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
            {toast.actionLabel && (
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
