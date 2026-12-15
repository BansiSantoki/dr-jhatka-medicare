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
    photo: patient.photo || patient.avatar || undefined,
    cardStatus: patient.cardStatus,
    bloodGroup: patient.bloodGroup,
    age: patient.age,
    gender: patient.gender,
  };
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
};
