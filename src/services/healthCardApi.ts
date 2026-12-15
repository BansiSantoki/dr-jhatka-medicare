import { BackendPatientProfile } from '../types/models';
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
    email?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
    address?: string;
    city?: string;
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
    });
  },

  async getHealthCardDashboard(patientId: string): Promise<{
    success: boolean;
    patient?: BackendPatientProfile & {
      notifications?: Array<{ _id: string; title: string; message: string; type: string; isRead: boolean; createdAt: string }>;
      rewardCoinsBalance?: number;
    };
  }> {
    return apiRequest(`/admin/health-cards/${encodeURIComponent(patientId)}`, {
      method: 'GET',
    });
  },

  async getFamilyMembers(params: {
    familyId?: string;
    patientId?: string;
  }): Promise<{ success: boolean; familyId?: string; members: BackendFamilyMember[] }> {
    const qs = new URLSearchParams();
    if (params.familyId) qs.set('familyId', params.familyId);
    if (params.patientId) qs.set('patientId', params.patientId);
    return apiRequest(`/health-card/family?${qs.toString()}`, {
      method: 'GET',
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
  }): Promise<{ success: boolean; member?: BackendFamilyMember; message?: string }> {
    return apiRequest('/health-card/family', {
      method: 'POST',
      body: payload,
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
};
