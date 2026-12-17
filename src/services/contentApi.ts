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
  image?: string;
  imageFileId?: string;
  publishDate?: string;
  date?: string;
  readTime?: string;
  createdAt?: string;
  category?: string;
  faqs?: { question: string; answer: string }[];
  views?: number;
  author?: { name?: string } | string | null;
}

function mapBackendBlogToArticle(blog: BackendBlogItem): HealthArticleItem {
  const rawDate = blog.publishDate || blog.date || blog.createdAt;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Recent';
  const desc = stripHtml(blog.excerpt || blog.content) || blog.title;
  const resolvedImage = blog.imageFileId
    ? `${AppEnv.apiBaseUrl}/images/${encodeURIComponent(blog.imageFileId)}`
    : resolveMediaUrl(blog.coverImage || blog.image);
  const authorName =
    typeof blog.author === 'string'
      ? blog.author
      : blog.author?.name || undefined;

  return {
    id: blog._id,
    title: blog.title,
    description: desc,
    fullContent: stripHtml(blog.content) || desc,
    date: formattedDate,
    readTime: blog.readTime,
    faqs: Array.isArray(blog.faqs) ? blog.faqs.filter((f) => f.question && f.answer) : undefined,
    views: blog.views,
    image: AppAssets.articleKnee,
    imageUrl: resolvedImage,
    authorName,
    category: blog.category,
  };
}

export interface BackendCampStaffItem {
  name?: string;
  role?: string;
}

export interface BackendCampItem {
  campId: string;
  name: string;
  location: string;
  city?: string;
  address?: string;
  date: string;
  time: string;
  campType?: string;
  description?: string;
  status?: string;
  isActive?: boolean;
  assignedStaff?: BackendCampStaffItem[];
  totalRegistered?: number;
  totalChecksCompleted?: number;
  targetPatients?: number;
  image?: string;
  imageUrl?: string;
  imageFileId?: string;
  createdAt?: string;
}

export function isActiveOrUpcomingCamp(camp: BackendCampItem): boolean {
  if (camp.isActive === false) return false;
  const status = camp.status?.trim().toLowerCase();
  if (
    status &&
    ['inactive', 'draft', 'cancelled', 'canceled', 'expired', 'completed'].includes(status)
  ) {
    return false;
  }
  return true;
}

export function sortCampsForDisplay(camps: BackendCampItem[], now = new Date()): BackendCampItem[] {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const parseDateMs = (raw?: string): number | null => {
    if (!raw) return null;
    const ms = Date.parse(raw);
    return Number.isNaN(ms) ? null : ms;
  };

  return [...camps].sort((a, b) => {
    const aMs = parseDateMs(a.date);
    const bMs = parseDateMs(b.date);
    const aUpcoming = aMs === null || aMs >= todayMs;
    const bUpcoming = bMs === null || bMs >= todayMs;

    if (aUpcoming !== bUpcoming) {
      return aUpcoming ? -1 : 1;
    }
    if (aUpcoming && bUpcoming && aMs !== null && bMs !== null && aMs !== bMs) {
      return aMs - bMs;
    }
    if (!aUpcoming && !bUpcoming && aMs !== null && bMs !== null && aMs !== bMs) {
      return bMs - aMs;
    }
    const aCreated = parseDateMs(a.createdAt) ?? 0;
    const bCreated = parseDateMs(b.createdAt) ?? 0;
    return bCreated - aCreated;
  });
}

export interface BackendGalleryItem {
  _id: string;
  type: 'photo' | 'video' | string;
  url: string;
  resolvedUrl: string;
  title?: string;
  createdAt: string;
}

export interface BackendPartnerRegistration {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  location: string;
  experience?: string;
  type: string;
  bio?: string;
  idFileId?: string;
  status: 'Pending' | 'Reviewed' | 'Approved' | 'Rejected' | string;
  createdAt: string;
}

export interface CampRegistrationResponse {
  success: boolean;
  alreadyRegistered?: boolean;
  message?: string;
  campName?: string;
  campDate?: string;
  campTime?: string;
  location?: string;
}

export interface BackendPrescriptionItem {
  _id: string;
  prescriptionId: string;
  patientName: string;
  patientPhone: string;
  patientId?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  notes?: string;
  bookingId?: string;
  status?: string;
  uploadSource?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  fileUrl?: string;
  downloadUrl?: string;
  createdAt: string;
}

export function getPrescriptionFileUrl(
  prescription: {
    prescriptionId?: string;
    _id?: string;
    fileUrl?: string;
    downloadUrl?: string;
  },
  download = false
): string | undefined {
  const raw = download ? prescription.downloadUrl || prescription.fileUrl : prescription.fileUrl;
  if (raw) {
    const resolved = resolveMediaUrl(raw);
    if (!resolved) return undefined;
    if (download && !/[?&]download=1\b/.test(resolved)) {
      return `${resolved}${resolved.includes('?') ? '&' : '?'}download=1`;
    }
    return resolved;
  }
  const id = prescription.prescriptionId || prescription._id;
  if (!id) return undefined;
  const base = `${AppEnv.apiBaseUrl}/prescriptions/${encodeURIComponent(id)}/file`;
  return download ? `${base}?download=1` : base;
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
    return items.map(mapBackendBlogToArticle);
  },

  async getBlogById(id: string): Promise<HealthArticleItem | null> {
    const trimmed = id.trim();
    if (!trimmed || !/^[a-f0-9]{24}$/i.test(trimmed)) return null;
    const res = await apiRequest<BackendBlogItem | { blog?: BackendBlogItem; data?: BackendBlogItem }>(
      `/blogs/${encodeURIComponent(trimmed)}`,
      {
        method: 'GET',
        skipAuth: true,
        skipSessionResetOn401: true,
      }
    );
    const raw =
      res && typeof res === 'object'
        ? '_id' in res && res._id
          ? res
          : 'blog' in res && res.blog?._id
            ? res.blog
            : 'data' in res && res.data?._id
              ? res.data
              : null
        : null;
    return raw ? mapBackendBlogToArticle(raw) : null;
  },

  async getHomeCareServices(category?: 'home-care' | 'nursing-care'): Promise<Record<string, unknown>[]> {
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await apiRequest<{ success: boolean; data?: Record<string, unknown>[] }>(
      `/home-care/services${q}`,
      { method: 'GET', skipAuth: true }
    );
    return res?.data ?? [];
  },

  async getPopularServices(): Promise<Record<string, unknown>[]> {
    const res = await apiRequest<{ success: boolean; data?: Record<string, unknown>[] }>(
      '/services/popular',
      { method: 'GET', skipAuth: true }
    );
    return res?.data ?? [];
  },

  async getCamps(
    patientId?: string,
    options?: { status?: string; all?: boolean }
  ): Promise<{
    camps: BackendCampItem[];
    registeredCampIds: string[];
  }> {
    const params: string[] = [];
    if (patientId) params.push(`patientId=${encodeURIComponent(patientId)}`);
    if (options?.status) params.push(`status=${encodeURIComponent(options.status)}`);
    if (options?.all) params.push('all=1');
    const q = params.length > 0 ? `?${params.join('&')}` : '';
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
  }): Promise<CampRegistrationResponse> {
    return apiRequest<CampRegistrationResponse>('/camps/register', {
      method: 'POST',
      body: payload,
    });
  },

  async getPrescriptions(
    patientIdOrPhone: string | string[]
  ): Promise<BackendPrescriptionItem[]> {
    const rawKeys = Array.isArray(patientIdOrPhone) ? patientIdOrPhone : [patientIdOrPhone];
    const keys = Array.from(new Set(rawKeys.map((k) => k.trim()).filter(Boolean)));
    if (keys.length === 0) return [];

    const results = await Promise.all(
      keys.map((key) =>
        apiRequest<{
          success: boolean;
          prescriptions?: BackendPrescriptionItem[];
        }>(`/admin/prescriptions?patientId=${encodeURIComponent(key)}`, {
          method: 'GET',
          skipSessionResetOn401: true,
        }).catch(() => ({ success: false, prescriptions: [] as BackendPrescriptionItem[] }))
      )
    );

    const byKey = new Map<string, BackendPrescriptionItem>();
    for (const res of results) {
      for (const item of res?.prescriptions ?? []) {
        const dedupeKey = item.prescriptionId || item._id;
        if (dedupeKey && !byKey.has(dedupeKey)) {
          byKey.set(dedupeKey, item);
        }
      }
    }

    return Array.from(byKey.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async uploadPrescription(params: {
    fileUri: string;
    fileName: string;
    mimeType: string;
    patientName: string;
    patientPhone: string;
    patientId?: string;
    notes?: string;
    uploadSource?: 'Take Photo' | 'Gallery' | 'Upload PDF' | 'Web Upload';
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
    formData.append('uploadSource', params.uploadSource || 'Web Upload');

    return apiRequest('/prescriptions/upload', {
      method: 'POST',
      body: formData,
      timeoutMs: 60000,
      skipSessionResetOn401: true,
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
    }>('/patient/notifications', {
      method: 'GET',
      skipSessionResetOn401: true,
    });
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
      skipSessionResetOn401: true,
    });
  },

  async getGallery(): Promise<BackendGalleryItem[]> {
    const res = await apiRequest<
      Omit<BackendGalleryItem, 'resolvedUrl'>[] | { items?: Omit<BackendGalleryItem, 'resolvedUrl'>[] }
    >('/gallery', {
      method: 'GET',
      skipAuth: true,
      skipSessionResetOn401: true,
    });
    const rawList = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
    return rawList
      .filter((item) => item && item.url)
      .map((item) => ({
        ...item,
        resolvedUrl: resolveMediaUrl(item.url) || item.url,
      }));
  },

  async getGalleryItem(id: string): Promise<BackendGalleryItem | null> {
    const trimmed = id.trim();
    if (!trimmed) return null;
    try {
      const res = await apiRequest<Omit<BackendGalleryItem, 'resolvedUrl'>>(
        `/gallery/${encodeURIComponent(trimmed)}`,
        {
          method: 'GET',
          skipAuth: true,
          skipSessionResetOn401: true,
        }
      );
      if (res && res._id && res.url) {
        return {
          ...res,
          resolvedUrl: resolveMediaUrl(res.url) || res.url,
        };
      }
    } catch {
      // Fallback to list lookup if GET /api/gallery/[id] is unsupported
    }
    const items = await contentApi.getGallery().catch(() => []);
    return items.find((item) => item._id === trimmed) ?? null;
  },

  async getPartners(): Promise<BackendPartnerRegistration[]> {
    const res = await apiRequest<
      BackendPartnerRegistration[] | { partners?: BackendPartnerRegistration[] }
    >('/partners', {
      method: 'GET',
      skipAuth: true,
      skipSessionResetOn401: true,
    });
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.partners)) return res.partners;
    return [];
  },

  async registerPartner(params: {
    name: string;
    phone: string;
    email?: string;
    location: string;
    experience?: string;
    bio?: string;
    type: string;
    recaptchaToken: string;
    idFile?: { uri: string; name: string; mimeType: string };
  }): Promise<BackendPartnerRegistration> {
    const formData = new FormData();
    formData.append('name', params.name);
    formData.append('phone', params.phone);
    if (params.email) formData.append('email', params.email);
    formData.append('location', params.location);
    if (params.experience) formData.append('experience', params.experience);
    if (params.bio) formData.append('bio', params.bio);
    formData.append('type', params.type);
    formData.append('recaptchaToken', params.recaptchaToken);

    if (params.idFile) {
      formData.append('idFile', {
        uri: params.idFile.uri,
        name: params.idFile.name,
        type: params.idFile.mimeType,
      } as unknown as Blob);
    }

    return apiRequest<BackendPartnerRegistration>('/partners', {
      method: 'POST',
      body: formData,
      timeoutMs: 60000,
      skipAuth: true,
      skipSessionResetOn401: true,
    });
  },
};
