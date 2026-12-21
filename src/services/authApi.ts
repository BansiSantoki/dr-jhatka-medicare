import { AppEnv } from '../config/env';
import { BackendPatientProfile, UserModel } from '../types/models';
import { apiRequest } from './apiClient';

export interface GoogleAuthPayload {
  idToken?: string;
  accessToken?: string;
  code?: string;
  redirectUri?: string;
  userInfo?: {
    id?: string;
    sub?: string;
    email?: string;
    name?: string;
    picture?: string;
  };
}

export interface GoogleAuthResponse {
  success: boolean;
  token: string;
  patient: BackendPatientProfile;
  message?: string;
}

export interface PatientSessionResponse {
  loggedIn: boolean;
  patient: BackendPatientProfile | null;
}

export interface MobileSessionPollResponse {
  ready: boolean;
  success?: boolean;
  token?: string;
  patient?: BackendPatientProfile;
  error?: string;
}

function normalizePhone(rawPhone?: string): string {
  if (!rawPhone || rawPhone.startsWith('google_') || rawPhone.startsWith('dev_')) {
    return '';
  }
  const trimmed = rawPhone.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+91 ${digits.slice(2)}`;
  return trimmed;
}

export function mapBackendPatientToUser(
  patient: BackendPatientProfile,
  fallbackCity = 'Lucknow'
): UserModel {
  const email = patient.email?.trim() || '';
  const fallbackName = email ? email.split('@')[0] : 'Patient';
  const city = patient.city?.trim() || fallbackCity;
  const isMongoId = (v?: string) => Boolean(v && /^[a-f0-9]{24}$/i.test(v));
  const mongoId =
    (isMongoId(patient._id) && patient._id) ||
    (isMongoId(patient.patientId) && patient.patientId) ||
    undefined;
  const patientCode =
    patient.patientDbId ||
    (patient.patientId && !isMongoId(patient.patientId) ? patient.patientId : undefined);

  return {
    name: patient.name?.trim() || fallbackName,
    email,
    phone: normalizePhone(patient.mobile),
    city,
    address: patient.address?.trim() || `${city}, Uttar Pradesh`,
    mongoId,
    patientId: patientCode,
    familyId: patient.familyId,
    photo: (() => {
      const raw = (patient.photo || patient.avatar || '').trim();
      if (!raw) return undefined;
      if (/^(https?:\/\/|data:)/i.test(raw)) return raw;
      return `${AppEnv.webBaseUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
    })(),
    cardStatus: patient.cardStatus,
    qrToken: patient.qrToken,
    cardVersion: patient.cardVersion,
    cardDeactivatedAt: patient.cardDeactivatedAt,
    cardDeactivationReason: patient.cardDeactivationReason,
    bloodGroup: patient.bloodGroup,
    age: patient.age,
    gender: patient.gender,
    pincode: patient.pincode,
    whatsappNumber: normalizePhone(patient.whatsappNumber),
    notificationPreferences: patient.notificationPreferences,
  };
}

export interface UpdatePatientProfilePayload {
  mobile: string;
  email?: string;
  name?: string;
  age: number;
  gender: string;
  bloodGroup?: string;
  address?: string;
  pincode?: string;
  whatsappNumber?: string;
}

export interface UpdatePatientProfileResponse {
  success: boolean;
  message?: string;
  patient?: BackendPatientProfile;
}

export const authApi = {
  async loginWithGoogle(payload: GoogleAuthPayload): Promise<GoogleAuthResponse> {
    return apiRequest<GoogleAuthResponse>('/auth/google', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async getPatientSession(): Promise<PatientSessionResponse> {
    return apiRequest<PatientSessionResponse>('/auth/patient-session', {
      method: 'GET',
      skipSessionResetOn401: true,
    });
  },

  async logoutSession(): Promise<void> {
    await apiRequest<{ success?: boolean }>('/auth/patient-session', {
      method: 'DELETE',
    });
  },

  async pollMobileSession(sessionId: string): Promise<MobileSessionPollResponse> {
    return apiRequest<MobileSessionPollResponse>(
      `/auth/mobile-session?sessionId=${encodeURIComponent(sessionId)}`,
      {
        method: 'GET',
        skipAuth: true,
      }
    );
  },

  async deleteMobileSession(sessionId: string): Promise<void> {
    await apiRequest<{ success?: boolean }>(
      `/auth/mobile-session?sessionId=${encodeURIComponent(sessionId)}`,
      {
        method: 'DELETE',
        skipAuth: true,
      }
    );
  },

  async updatePatientProfile(
    payload: UpdatePatientProfilePayload
  ): Promise<UpdatePatientProfileResponse> {
    return apiRequest<UpdatePatientProfileResponse>('/patient/profile', {
      method: 'PATCH',
      body: payload,
      skipSessionResetOn401: true,
    });
  },
};
