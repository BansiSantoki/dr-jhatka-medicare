import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BookingModel,
  CartItemModel,
  HealthCardModel,
  NotificationPreferences,
  UserModel,
} from '../types/models';

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  whatsapp: true,
  email: true,
  sms: true,
  reminders: true,
  offers: true,
};

const KEYS = {
  bookings: 'djm_saved_bookings',
  user: 'djm_user_profile',
  authToken: 'djm_auth_token',
  city: 'djm_selected_city',
  onboarded: 'djm_has_onboarded',
  isLoggedIn: 'djm_is_logged_in',
  physioDraft: 'djm_physio_booking_draft',
  healthCard: 'djm_health_card_data',
  registeredCamps: 'djm_registered_camp_ids',
  cart: 'djm_saved_cart',
  hiddenFamilyMembers: 'djm_hidden_family_member_ids',
  notificationPrefs: 'djm_notification_preferences',
};

export interface PersistedCartState {
  items: CartItemModel[];
  appliedCoupon: string | null;
}

export interface PhysioDraft {
  stepIndex: number;
  departmentId: string;
  problemId: string;
  packageId: string;
  isCustomPackage: boolean;
  customSessions: number;
  patientName: string;
  patientPhone: string;
  address: string;
  timestamp: number;
}

export const LocalStorageRepository = {
  async getBookings(): Promise<BookingModel[]> {
    try {
      const jsonString = await AsyncStorage.getItem(KEYS.bookings);
      if (!jsonString) {
        return [];
      }
      return JSON.parse(jsonString) as BookingModel[];
    } catch {
      return [];
    }
  },

  async saveBookings(bookings: BookingModel[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  },

  async addBooking(newBooking: BookingModel): Promise<void> {
    const list = await this.getBookings();
    list.unshift(newBooking);
    await this.saveBookings(list);
  },

  async getUser(): Promise<UserModel> {
    try {
      const jsonString = await AsyncStorage.getItem(KEYS.user);
      if (jsonString) {
        return JSON.parse(jsonString) as UserModel;
      }
    } catch {
      // fallback
    }
    return {
      name: 'Patient',
      email: '',
      phone: '',
      city: 'Lucknow',
      address: 'Lucknow, Uttar Pradesh',
    };
  },

  async saveUser(user: UserModel): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.user, JSON.stringify(user));
    } catch {
      // ignore
    }
  },

  async getSelectedCity(): Promise<string> {
    try {
      return (await AsyncStorage.getItem(KEYS.city)) ?? 'Lucknow';
    } catch {
      return 'Lucknow';
    }
  },

  async saveSelectedCity(city: string): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.city, city);
    } catch {
      // ignore
    }
  },

  async hasOnboarded(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(KEYS.onboarded);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setOnboarded(value: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.onboarded, String(value));
    } catch {
      // ignore
    }
  },

  async isLoggedIn(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(KEYS.isLoggedIn);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setLoggedIn(value: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.isLoggedIn, String(value));
    } catch {
      // ignore
    }
  },

  async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.authToken);
    } catch {
      return null;
    }
  },

  async saveAuthToken(token: string | null): Promise<void> {
    try {
      if (token) {
        await AsyncStorage.setItem(KEYS.authToken, token);
      } else {
        await AsyncStorage.removeItem(KEYS.authToken);
      }
    } catch {
      // ignore
    }
  },

  async clearAuthSession(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        KEYS.authToken,
        KEYS.isLoggedIn,
        KEYS.user,
        KEYS.bookings,
        KEYS.healthCard,
        KEYS.registeredCamps,
        KEYS.cart,
        KEYS.hiddenFamilyMembers,
        KEYS.notificationPrefs,
      ]);
    } catch {
      // ignore
    }
  },

  async savePhysioDraft(draft: Omit<PhysioDraft, 'timestamp'>): Promise<void> {
    try {
      const payload: PhysioDraft = { ...draft, timestamp: Date.now() };
      await AsyncStorage.setItem(KEYS.physioDraft, JSON.stringify(payload));
    } catch {
      // ignore
    }
  },

  async getPhysioDraft(): Promise<PhysioDraft | null> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.physioDraft);
      if (!jsonStr) return null;
      const draft = JSON.parse(jsonStr) as PhysioDraft;
      if (Date.now() - (draft.timestamp || 0) > 24 * 60 * 60 * 1000) {
        await this.clearPhysioDraft();
        return null;
      }
      return draft;
    } catch {
      return null;
    }
  },

  async clearPhysioDraft(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.physioDraft);
    } catch {
      // ignore
    }
  },

  async getHealthCard(): Promise<HealthCardModel | null> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.healthCard);
      if (!jsonStr) return null;
      return JSON.parse(jsonStr) as HealthCardModel;
    } catch {
      return null;
    }
  },

  async saveHealthCard(card: HealthCardModel): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.healthCard, JSON.stringify(card));
    } catch {
      // ignore
    }
  },

  async getRegisteredCampIds(): Promise<string[]> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.registeredCamps);
      if (!jsonStr) return [];
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  async addRegisteredCampId(campId: string): Promise<string[]> {
    const existing = await this.getRegisteredCampIds();
    if (existing.includes(campId)) return existing;
    const next = [...existing, campId];
    try {
      await AsyncStorage.setItem(KEYS.registeredCamps, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  },

  async getCart(): Promise<PersistedCartState> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.cart);
      if (!jsonStr) return { items: [], appliedCoupon: null };
      const parsed = JSON.parse(jsonStr) as Partial<PersistedCartState>;
      return {
        items: Array.isArray(parsed?.items) ? parsed.items : [],
        appliedCoupon: typeof parsed?.appliedCoupon === 'string' ? parsed.appliedCoupon : null,
      };
    } catch {
      return { items: [], appliedCoupon: null };
    }
  },

  async saveCart(state: PersistedCartState): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.cart, JSON.stringify(state));
    } catch {
      // ignore
    }
  },

  async clearCart(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.cart);
    } catch {
      // ignore
    }
  },

  async getHiddenFamilyMemberIds(): Promise<string[]> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.hiddenFamilyMembers);
      if (!jsonStr) return [];
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        : [];
    } catch {
      return [];
    }
  },

  async hideFamilyMemberId(memberId: string): Promise<string[]> {
    const clean = memberId.trim();
    const existing = await this.getHiddenFamilyMemberIds();
    if (!clean || existing.includes(clean)) return existing;
    const next = [...existing, clean];
    try {
      await AsyncStorage.setItem(KEYS.hiddenFamilyMembers, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  },

  async clearHiddenFamilyMemberIds(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.hiddenFamilyMembers);
    } catch {
      // ignore
    }
  },

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    try {
      const jsonStr = await AsyncStorage.getItem(KEYS.notificationPrefs);
      if (!jsonStr) return { ...DEFAULT_NOTIFICATION_PREFERENCES };
      const parsed = JSON.parse(jsonStr) as Partial<NotificationPreferences>;
      return {
        whatsapp: parsed.whatsapp ?? DEFAULT_NOTIFICATION_PREFERENCES.whatsapp,
        email: parsed.email ?? DEFAULT_NOTIFICATION_PREFERENCES.email,
        sms: parsed.sms ?? DEFAULT_NOTIFICATION_PREFERENCES.sms,
        reminders: parsed.reminders ?? DEFAULT_NOTIFICATION_PREFERENCES.reminders,
        offers: parsed.offers ?? DEFAULT_NOTIFICATION_PREFERENCES.offers,
      };
    } catch {
      return { ...DEFAULT_NOTIFICATION_PREFERENCES };
    }
  },

  async saveNotificationPreferences(prefs: NotificationPreferences): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.notificationPrefs, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  },
};
