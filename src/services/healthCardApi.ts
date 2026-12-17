import { AppEnv } from '../config/env';
import { BackendPatientProfile, HealthCardFamilyMember } from '../types/models';
import { apiRequest } from './apiClient';

export interface BackendFamilyMember {
  patientId: string;
  familyId?: string;
  name: string;
  relation: string;
  mobile?: string;
  gender?: string;
  age?: number;
  bloodGroup?: string;
  cardStatus?: string;
  isMinor?: boolean;
}

export interface BackendCampVisit {
  _id?: string;
  campId?: string;
  campName?: string;
  location?: string;
  visitDate?: string;
  createdAt?: string;
  checkStatus?: string;
  bpSystolic?: number | string;
  bpDiastolic?: number | string;
  sugarRBS?: number | string;
  bmi?: number | string;
  weight?: number | string;
  doctorNotes?: string;
}

export interface BackendHealthCardPrescription {
  _id?: string;
  prescriptionId?: string;
  status?: string;
  notes?: string;
  uploadSource?: string;
  fileUrl?: string;
  downloadUrl?: string;
  createdAt?: string;
}

export interface BackendHealthCardNotification {
  _id: string;
  patientId?: string;
  bookingId?: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface BackendHealthCardDashboardResponse {
  success: boolean;
  patient?: BackendPatientProfile & {
    cardIssuedAt?: string;
    rewardCoinsBalance?: number;
    createdAt?: string;
  };
  family?: { familyId?: string } | null;
  familyMembers?: BackendFamilyMember[];
  campVisits?: BackendCampVisit[];
  prescriptions?: BackendHealthCardPrescription[];
  notifications?: BackendHealthCardNotification[];
  appointments?: Record<string, unknown>[];
  physioBookings?: Record<string, unknown>[];
  homeCareBookings?: Record<string, unknown>[];
  icuRequests?: Record<string, unknown>[];
  payments?: Record<string, unknown>[];
}

export interface BackendCardVerificationResponse {
  success: boolean;
  verified: boolean;
  cardStatus: 'ACTIVE' | 'INACTIVE' | string;
  cardType?: string;
  cardVersion?: number;
  patientId: string;
  familyId?: string | null;
  patientName: string;
  gender?: string | null;
  age?: number | null;
  issuedAt?: string;
  verifiedAt?: string;
  organization?: string;
  helpline?: string;
  website?: string;
  note?: string;
  message?: string;
}

export interface HealthCardResendResponse {
  success: boolean;
  message?: string;
  results?: {
    whatsapp?: string;
    email?: string;
  };
  deliveryStatus?: unknown;
}

export interface HealthCardStatusResponse {
  success: boolean;
  message?: string;
  cardStatus?: 'ACTIVE' | 'INACTIVE' | string;
  patient?: BackendPatientProfile;
}

export function getVerifyCardPageUrl(tokenOrPatientId: string): string {
  return `${AppEnv.webBaseUrl}/verify-card/${encodeURIComponent(tokenOrPatientId)}`;
}

export function getViewCardPageUrl(patientId: string): string {
  return `${AppEnv.webBaseUrl}/health-card/view/${encodeURIComponent(patientId)}`;
}

/**
 * Normalizes backend family members, deduplicates by ID, excludes the primary
 * account holder (rendered separately as Self), filters out user-hidden device IDs,
 * and preserves unsynced local-only (`fam_...`) members when offline.
 */
export function mergeBackendFamilyMembers(
  remoteMembers: BackendFamilyMember[],
  options: {
    primaryPatientId?: string;
    existingLocal?: HealthCardFamilyMember[];
    hiddenIds?: string[];
  } = {}
): HealthCardFamilyMember[] {
  const hiddenSet = new Set((options.hiddenIds ?? []).map((id) => id.trim()).filter(Boolean));
  const primaryId = options.primaryPatientId?.trim();
  const seen = new Set<string>();
  const result: HealthCardFamilyMember[] = [];

  for (const m of remoteMembers) {
    const id = (m.patientId || '').trim();
    if (!id || seen.has(id)) continue;
    if (primaryId && id === primaryId) continue;
    if ((m.relation || '').trim().toLowerCase() === 'self') continue;
    if (hiddenSet.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      name: m.name || 'Family Member',
      relation: m.relation || 'Member',
      age: typeof m.age === 'number' ? m.age : 30,
      gender: m.gender || 'Other',
      bloodGroup: m.bloodGroup || 'O+',
      mobile: m.mobile,
    });
  }

  for (const localItem of options.existingLocal ?? []) {
    if (!localItem.id.startsWith('fam_')) continue;
    if (seen.has(localItem.id) || hiddenSet.has(localItem.id)) continue;
    seen.add(localItem.id);
    result.push(localItem);
  }

  return result;
}

export const healthCardApi = {
  async registerHealthCard(payload: {
    name: string;
    mobile: string;
    email?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
    address?: string;
    city?: string;
    familyId?: string;
    photo?: string;
    source?: string;
  }): Promise<{
    success: boolean;
    exists?: boolean;
    message?: string;
    patient: BackendPatientProfile;
  }> {
    return apiRequest('/health-card/register', {
      method: 'POST',
      body: {
        ...payload,
        source: payload.source || 'Website',
      },
    });
  },

  async updateHealthCardProfile(payload: {
    patientId: string;
    name?: string;
    mobile?: string;
    whatsappNumber?: string;
    email?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
    address?: string;
    city?: string;
    pincode?: string;
    photo?: string;
    notificationPreferences?: {
      whatsapp?: boolean;
      email?: boolean;
      sms?: boolean;
      reminders?: boolean;
      offers?: boolean;
    };
  }): Promise<{ success: boolean; patient?: BackendPatientProfile; message?: string }> {
    return apiRequest('/health-card/update-profile', {
      method: 'PATCH',
      body: payload,
      skipSessionResetOn401: true,
    });
  },

  async getHealthCardDashboard(patientId: string): Promise<BackendHealthCardDashboardResponse> {
    return apiRequest<BackendHealthCardDashboardResponse>(
      `/admin/health-cards/${encodeURIComponent(patientId)}`,
      {
        method: 'GET',
      }
    );
  },

  async getFamilyMembers(params: {
    familyId?: string;
    patientId?: string;
  }): Promise<{
    success: boolean;
    familyId?: string;
    family?: { familyId?: string; primaryPatientId?: string; members?: BackendFamilyMember[] } | null;
    members: BackendFamilyMember[];
  }> {
    const qs = new URLSearchParams();
    if (params.familyId) qs.set('familyId', params.familyId);
    if (params.patientId) qs.set('patientId', params.patientId);
    return apiRequest(`/health-card/family?${qs.toString()}`, {
      method: 'GET',
      skipSessionResetOn401: true,
    });
  },

  async addFamilyMember(payload: {
    primaryPatientId?: string;
    familyId?: string;
    name: string;
    relation: string;
    mobile?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
  }): Promise<{
    success: boolean;
    familyId?: string;
    family?: { familyId?: string } | null;
    member?: BackendFamilyMember;
    message?: string;
  }> {
    return apiRequest('/health-card/family', {
      method: 'POST',
      body: payload,
      skipSessionResetOn401: true,
    });
  },

  async sendOtp(payload: {
    email?: string;
    mobile?: string;
    channel?: 'sms' | 'email';
  }): Promise<{ success: boolean; message?: string; isNewUser?: boolean; otp?: string }> {
    return apiRequest('/health-card/otp', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async verifyOtp(payload: {
    email?: string;
    mobile?: string;
    otp: string;
  }): Promise<{
    success: boolean;
    verified?: boolean;
    token?: string;
    patient?: BackendPatientProfile;
    message?: string;
  }> {
    return apiRequest('/health-card/verify-otp', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async verifyHealthCard(tokenOrPatientId: string): Promise<BackendCardVerificationResponse> {
    return apiRequest<BackendCardVerificationResponse>(
      `/health-card/verify/${encodeURIComponent(tokenOrPatientId.trim())}`,
      {
        method: 'GET',
        skipAuth: true,
        skipSessionResetOn401: true,
      }
    );
  },

  async resendHealthCard(payload: {
    patientId: string;
    channel: 'whatsapp' | 'email' | 'all';
  }): Promise<HealthCardResendResponse> {
    return apiRequest<HealthCardResendResponse>('/health-card/resend', {
      method: 'POST',
      body: payload,
    });
  },

  async toggleHealthCardStatus(payload: {
    patientId: string;
    action: 'deactivate' | 'reactivate';
    reason?: string;
    performedBy?: string;
  }): Promise<HealthCardStatusResponse> {
    return apiRequest<HealthCardStatusResponse>('/health-card/deactivate', {
      method: 'POST',
      body: payload,
    });
  },
};
