import { AppAssets } from '../constants/assets';
import { AppEnv } from '../config/env';
import { HealthArticleItem, PatientNotificationItem } from '../types/models';
import { apiRequest } from './apiClient';

export interface BackendBlogItem {
  _id: string;
  title: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  publishDate?: string;
  createdAt?: string;
  category?: string;
  author?: { name?: string } | null;
}

export interface BackendCampItem {
  campId: string;
  name: string;
  location: string;
  city?: string;
  address?: string;
  date: string;
  time: string;
  description?: string;
  status?: string;
  isActive?: boolean;
  image?: string;
  imageUrl?: string;
  imageFileId?: string;
}

export interface BackendPrescriptionItem {
  _id: string;
  prescriptionId: string;
  patientName: string;
  patientPhone: string;
  patientId?: string;
  notes?: string;
  status?: string;
  uploadSource?: string;
  fileUrl?: string;
  downloadUrl?: string;
  createdAt: string;
}

function resolveMediaUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (/^https?:\/\//i.test(raw)) return raw;
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return `${AppEnv.webBaseUrl}${path}`;
}

function stripHtml(text?: string): string {
  if (!text) return '';
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const contentApi = {
  async getBlogs(): Promise<HealthArticleItem[]> {
    const items = await apiRequest<BackendBlogItem[]>('/blogs', {
      method: 'GET',
      skipAuth: true,
    });

    if (!Array.isArray(items)) return [];

    return items.map((blog) => {
      const rawDate = blog.publishDate || blog.createdAt;
      const formattedDate = rawDate
        ? new Date(rawDate).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'Recent';
      const desc = stripHtml(blog.excerpt || blog.content) || blog.title;
      return {
        id: blog._id,
        title: blog.title,
        description: desc,
        fullContent: stripHtml(blog.content) || desc,
        date: formattedDate,
        image: AppAssets.articleKnee,
        imageUrl: resolveMediaUrl(blog.coverImage),
        authorName: blog.author?.name,
        category: blog.category,
      };
    });
  },

  async getHomeCareServices(category?: 'home-care' | 'nursing-care'): Promise<Array<Record<string, unknown>>> {
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await apiRequest<{ success: boolean; data?: Array<Record<string, unknown>> }>(
      `/home-care/services${q}`,
      { method: 'GET', skipAuth: true }
    );
    return res?.data ?? [];
  },

  async getPopularServices(): Promise<Array<Record<string, unknown>>> {
    const res = await apiRequest<{ success: boolean; data?: Array<Record<string, unknown>> }>(
      '/services/popular',
      { method: 'GET', skipAuth: true }
    );
    return res?.data ?? [];
  },

  async getCamps(patientId?: string): Promise<{
    camps: BackendCampItem[];
    registeredCampIds: string[];
  }> {
    const q = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    const res = await apiRequest<{
      success: boolean;
      camps?: BackendCampItem[];
      registeredCampIds?: string[];
    }>(`/camps${q}`, { method: 'GET', skipAuth: true });
    return {
      camps: (res?.camps ?? []).map((camp) => ({
        ...camp,
        imageUrl: camp.imageFileId
          ? `${AppEnv.apiBaseUrl}/images/${encodeURIComponent(camp.imageFileId)}`
          : resolveMediaUrl(camp.imageUrl || camp.image),
      })),
      registeredCampIds: res?.registeredCampIds ?? [],
    };
  },

  async registerForCamp(payload: {
    campId: string;
    patientId?: string;
    name?: string;
    mobile?: string;
    notes?: string;
  }): Promise<{ success: boolean; alreadyRegistered?: boolean; message?: string }> {
    return apiRequest('/camps/register', {
      method: 'POST',
      body: payload,
    });
  },

  async getPrescriptions(patientIdOrPhone: string): Promise<BackendPrescriptionItem[]> {
    if (!patientIdOrPhone.trim()) return [];
    const res = await apiRequest<{
      success: boolean;
      prescriptions?: BackendPrescriptionItem[];
    }>(`/admin/prescriptions?patientId=${encodeURIComponent(patientIdOrPhone.trim())}`, {
      method: 'GET',
    });
    return res?.prescriptions ?? [];
  },

  async uploadPrescription(params: {
    fileUri: string;
    fileName: string;
    mimeType: string;
    patientName: string;
    patientPhone: string;
    patientId?: string;
    notes?: string;
    uploadSource?: string;
  }): Promise<{ success: boolean; prescription?: BackendPrescriptionItem; message?: string }> {
    const formData = new FormData();
    formData.append('file', {
      uri: params.fileUri,
      name: params.fileName,
      type: params.mimeType,
    } as unknown as Blob);
    formData.append('patientName', params.patientName);
    formData.append('patientPhone', params.patientPhone);
    if (params.patientId) formData.append('patientId', params.patientId);
    if (params.notes) formData.append('notes', params.notes);
    formData.append('uploadSource', params.uploadSource || 'Mobile App');

    return apiRequest('/prescriptions/upload', {
      method: 'POST',
      body: formData,
    });
  },

  async getPatientNotifications(): Promise<{
    notifications: PatientNotificationItem[];
    unreadCount: number;
  }> {
    const res = await apiRequest<{
      success: boolean;
      notifications?: PatientNotificationItem[];
      unreadCount?: number;
    }>('/patient/notifications', { method: 'GET' });
    const list = Array.isArray(res?.notifications) ? res.notifications : [];
    const unread =
      typeof res?.unreadCount === 'number'
        ? res.unreadCount
        : list.filter((n) => !n.isRead).length;
    return { notifications: list, unreadCount: unread };
  },

  async markNotificationsRead(options?: {
    markAll?: boolean;
    notificationId?: string;
  }): Promise<{ success: boolean; unreadCount?: number }> {
    return apiRequest('/patient/notifications', {
      method: 'PATCH',
      body: options?.markAll
        ? { markAll: true }
        : { notificationId: options?.notificationId },
    });
  },
};
