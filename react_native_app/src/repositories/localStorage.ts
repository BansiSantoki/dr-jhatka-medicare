import AsyncStorage from '@react-native-async-storage/async-storage';
import { BookingModel, HealthCardModel, UserModel } from '../types/models';

const KEYS = {
  bookings: 'djm_saved_bookings',
  user: 'djm_user_profile',
  authToken: 'djm_auth_token',
  city: 'djm_selected_city',
  onboarded: 'djm_has_onboarded',
  isLoggedIn: 'djm_is_logged_in',
  physioDraft: 'djm_physio_booking_draft',
  healthCard: 'djm_health_card_data',
};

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
      phone: '+91 9876543210',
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
};
