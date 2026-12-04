import AsyncStorage from '@react-native-async-storage/async-storage';
import { BookingModel, UserModel, HealthCardModel, PhysioBookingDraft } from '../types/models';
import { AppAssets } from '../constants/assets';

const STORAGE_KEYS = {
  BOOKINGS: 'djm_saved_bookings',
  USER: 'djm_user_profile',
  CITY: 'djm_selected_city',
  ONBOARDED: 'djm_has_onboarded',
  LOGGED_IN: 'djm_is_logged_in',
  PHYSIO_DRAFT: 'djm_physio_booking_draft',
  HEALTH_CARD: 'djm_health_card_data',
};

export const defaultUser: UserModel = {
  name: 'Patient',
  email: '',
  phone: '+91 9876543210',
  city: 'Lucknow',
  address: 'Lucknow, Uttar Pradesh',
};

export const defaultBooking: BookingModel = {
  id: 'DMM12345',
  serviceName: 'Physiotherapy Session',
  serviceImage: AppAssets.physiotherapyAtHome,
  packageTitle: '1 Session Trial',
  quantity: 1,
  amountPaid: 499,
  bookingDate: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  scheduledDate: new Date().toISOString(),
  scheduledTime: '10:00 AM',
  patientName: 'Aditya Dodiya',
  patientAge: '28',
  patientGender: 'Male',
  patientPhone: '+91 98765 43210',
  address: 'B-402, Shivalik Heights, SG Highway',
  city: 'Lucknow',
  paymentMethod: 'UPI (PhonePe)',
  status: 'Partner Assigned',
  partnerName: 'Dr. Rajesh Sharma',
  partnerPhone: '+91 98765 12340',
  partnerRole: 'Senior Physiotherapist',
  partnerEta: '12 Mins away',
};

export const defaultHealthCard: HealthCardModel = {
  patientId: 'DJM-PT-000001',
  name: 'Patient',
  phone: '+91 9876543210',
  age: 28,
  gender: 'Male',
  bloodGroup: 'B+',
  dob: '1996-05-14',
  address: 'Gomti Nagar, Lucknow',
  city: 'Lucknow',
  issueDate: '2026-01-01',
  validUntil: 'Lifetime Free',
  isVerified: true,
  familyMembers: [
    {
      id: 'fam_1',
      name: 'Sunita Sharma',
      relation: 'Mother',
      age: 54,
      gender: 'Female',
      bloodGroup: 'O+',
    },
    {
      id: 'fam_2',
      name: 'Ramesh Sharma',
      relation: 'Father',
      age: 58,
      gender: 'Male',
      bloodGroup: 'B+',
    },
  ],
  healthRecords: [
    {
      id: 'rec_1',
      title: 'Knee Joint X-Ray Report',
      category: 'Lab Report',
      date: '2026-11-20',
      doctorOrLab: 'Charak Diagnostic Center, Lucknow',
      notes: 'Mild osteoarthritis in right knee joint. Physiotherapy advised.',
    },
    {
      id: 'rec_2',
      title: 'General Physician Prescription',
      category: 'Prescription',
      date: '2026-11-18',
      doctorOrLab: 'Dr. Sanjay Gupta, MD Medicine',
      notes: 'Prescribed calcium supplements and daily physical rehabilitation.',
    },
  ],
};

export const LocalStorage = {
  // Bookings
  async getBookings(): Promise<BookingModel[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (!data) {
        await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([defaultBooking]));
        return [defaultBooking];
      }
      return JSON.parse(data);
    } catch {
      return [defaultBooking];
    }
  },

  async saveBookings(bookings: BookingModel[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch (e) {
      console.error('Failed to save bookings', e);
    }
  },

  async addBooking(booking: BookingModel): Promise<void> {
    const list = await this.getBookings();
    list.unshift(booking);
    await this.saveBookings(list);
  },

  // User Profile
  async getUser(): Promise<UserModel> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (data) return JSON.parse(data);
      return defaultUser;
    } catch {
      return defaultUser;
    }
  },

  async saveUser(user: UserModel): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user', e);
    }
  },

  // City Selection
  async getSelectedCity(): Promise<string> {
    try {
      const city = await AsyncStorage.getItem(STORAGE_KEYS.CITY);
      return city || 'Lucknow';
    } catch {
      return 'Lucknow';
    }
  },

  async setSelectedCity(city: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CITY, city);
    } catch (e) {
      console.error('Failed to save city', e);
    }
  },

  // Onboarding status
  async getHasOnboarded(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setHasOnboarded(value: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, value ? 'true' : 'false');
    } catch (e) {
      console.error('Failed to set onboarded', e);
    }
  },

  // Login status
  async getIsLoggedIn(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(STORAGE_KEYS.LOGGED_IN);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setIsLoggedIn(value: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LOGGED_IN, value ? 'true' : 'false');
    } catch (e) {
      console.error('Failed to set logged in', e);
    }
  },

  // Physiotherapy Smart Resume Draft
  async getPhysioDraft(): Promise<PhysioBookingDraft | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PHYSIO_DRAFT);
      if (data) return JSON.parse(data);
      return null;
    } catch {
      return null;
    }
  },

  async savePhysioDraft(draft: PhysioBookingDraft): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PHYSIO_DRAFT, JSON.stringify(draft));
    } catch (e) {
      console.error('Failed to save physio draft', e);
    }
  },

  async clearPhysioDraft(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.PHYSIO_DRAFT);
    } catch (e) {
      console.error('Failed to clear physio draft', e);
    }
  },

  // Health Card Data
  async getHealthCard(): Promise<HealthCardModel> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.HEALTH_CARD);
      if (data) return JSON.parse(data);
      return defaultHealthCard;
    } catch {
      return defaultHealthCard;
    }
  },

  async saveHealthCard(card: HealthCardModel): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HEALTH_CARD, JSON.stringify(card));
    } catch (e) {
      console.error('Failed to save health card', e);
    }
  },
};
