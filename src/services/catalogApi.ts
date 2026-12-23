import { ImageSourcePropType } from 'react-native';
import { AppAssets } from '../constants/assets';
import { AppEnv } from '../config/env';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import { PhysiotherapyData } from '../repositories/physiotherapyData';
import {
  PhysioDepartment,
  PhysioPackage,
  PhysioProblem,
  ServiceModel,
  ServicePackage,
} from '../types/models';
import { apiRequest } from './apiClient';

export interface BackendCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface BackendDoctor {
  _id: string;
  name: string;
  slug?: string;
  category?: BackendCategory | string | null;
  role?: string;
  degree?: string;
  experience?: string;
  image?: string;
  imageFileId?: string;
  description?: string;
  specialization?: string[];
  availability?: string;
  rating?: string;
  area?: string;
  isVerified?: boolean;
}

export interface BackendServicePackage {
  _id: string;
  serviceType: string;
  title: string;
  description?: string;
  icon?: string;
  image?: string;
  imageFileId?: string;
  price: number;
  originalPrice?: number | null;
  discount?: string;
  baseKm?: number | null;
  pricePerKm?: number | null;
  period?: string;
  badge?: string;
  isPopular?: boolean;
  isActive?: boolean;
  features?: string[];
}

export interface BackendAmbulance {
  _id: string;
  name: string;
  city?: string;
  status?: string;
  eta?: string;
  badge?: string;
  verified?: boolean;
  ambulanceNumber?: string;
  ambulanceType?: 'Normal' | 'Oxygen' | 'ICU' | string;
  driverName?: string;
  driverMobile?: string;
  availabilityStatus?: string;
}

export interface BackendHomeCareService {
  _id: string;
  name: string;
  slug: string;
  category: 'home-care' | 'nursing-care' | string;
  shortDescription: string;
  fullDescription?: string;
  mainImage?: string;
  duration?: string;
  pricingType?: string;
  price: number;
  effectivePrice?: number;
  isActive?: boolean;
  priceUnit?: string;
  hasOffer?: boolean;
  discountType?: string;
  discountValue?: number;
  includedServices?: string[];
  targetPatients?: string[];
  rating?: number;
  reviewCount?: number;
  verifiedBookingsCount?: number;
  badge?: string;
  isPopular?: boolean;
}

export interface BackendPopularService {
  id: string;
  title: string;
  serviceName?: string;
  serviceType?: string;
  serviceCategory?: string;
  type?: string;
  category?: string;
  shortDescription?: string;
  description?: string;
  image?: string;
  imageFileId?: string;
  features?: string[];
  price: number;
  originalPrice?: number;
  priceUnit?: string;
  responseTime?: string;
  estimatedResponseTime?: string;
  estimatedTime?: string;
  visitTime?: string;
  duration?: string;
  rating?: number;
  reviewCount?: number | string;
  isAdminSelected?: boolean;
  isActive?: boolean;
}

export interface BackendPhysioDepartment {
  _id: string;
  name: string;
  description?: string;
  shortDescription?: string;
  icon?: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

export interface BackendPhysioGroup {
  _id: string;
  departmentId: string | { _id: string; name?: string };
  name: string;
  description?: string;
  shortDescription?: string;
  icon?: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

export interface BackendPhysioCondition {
  _id: string;
  groupId: string | { _id: string; name?: string };
  name: string;
  shortDescription?: string;
  image?: string;
  icon?: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  order?: number;
  isActive?: boolean;
}

export interface BackendPhysioPackage {
  _id: string;
  conditionId?: string;
  title: string;
  description?: string;
  sessionsCount: number;
  validityDays?: number;
  basePrice: number;
  perSessionPrice?: number;
  offerPrice?: number;
  isRecommended?: boolean;
  order?: number;
  isActive?: boolean;
}

export function resolveBackendImage(
  rawUrl?: string,
  fileId?: string,
  fallback: ImageSourcePropType = AppAssets.serviceDoctorVisit
): ImageSourcePropType {
  if (fileId) {
    return { uri: `${AppEnv.apiBaseUrl}/images/${fileId}` };
  }
  if (rawUrl && typeof rawUrl === 'string' && rawUrl.trim().length > 0) {
    const trimmed = rawUrl.trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
      return { uri: trimmed };
    }
    if (trimmed.startsWith('/')) {
      return { uri: `${AppEnv.webBaseUrl}${trimmed}` };
    }
  }
  return fallback;
}

function fallbackImageForCategory(catOrName: string): {
  image: ImageSourcePropType;
  imageKey: string;
  iconName: string;
} {
  const s = catOrName.toLowerCase();
  if (s.includes('oxygen')) {
    return {
      image: AppAssets.serviceOxygenAmbulance,
      imageKey: 'assets/images/services/oxygen_ambulance.jpg',
      iconName: 'emergency',
    };
  }
  if (s.includes('ambulance')) {
    return {
      image: AppAssets.serviceAmbulance,
      imageKey: 'assets/images/services/ambulance_service.jpg',
      iconName: 'airport-shuttle',
    };
  }
  if (s.includes('physio')) {
    return {
      image: AppAssets.servicePhysiotherapy,
      imageKey: 'assets/images/services/physiotherapy_at_home.jpg',
      iconName: 'accessibility-new',
    };
  }
  if (s.includes('icu')) {
    return {
      image: AppAssets.serviceIcu,
      imageKey: 'assets/images/services/icu_at_home.jpg',
      iconName: 'monitor-heart',
    };
  }
  if (s.includes('nurs')) {
    return {
      image: AppAssets.serviceNursing,
      imageKey: 'assets/images/services/nursing_services.jpg',
      iconName: 'health-and-safety',
    };
  }
  if (
    s.includes('lab') ||
    s.includes('diag') ||
    s.includes('x-ray') ||
    s.includes('xray') ||
    s.includes('ecg') ||
    s.includes('pft') ||
    s.includes('radiology') ||
    s.includes('ultrasound') ||
    s.includes('sonography')
  ) {
    return {
      image: AppAssets.serviceDiagnostics,
      imageKey: 'assets/images/services/diagnostics.jpg',
      iconName: 'biotech',
    };
  }
  if (s.includes('equip')) {
    return {
      image: AppAssets.medicalEquipment,
      imageKey: 'assets/images/medical_equipment.png',
      iconName: 'wheelchair-pickup',
    };
  }
  if (s.includes('first aid')) {
    return {
      image: AppAssets.serviceFirstAid,
      imageKey: 'assets/images/services/first_aid_at_home.jpg',
      iconName: 'healing',
    };
  }
  if (s.includes('home care') || s.includes('home-care') || s.includes('attendant')) {
    return {
      image: AppAssets.serviceHomeCare,
      imageKey: 'assets/images/services/home_care.jpg',
      iconName: 'elderly',
    };
  }
  if (s.includes('health card') || s.includes('card')) {
    return {
      image: AppAssets.serviceHealthCard,
      imageKey: 'assets/images/services/free_health_card.jpg',
      iconName: 'badge',
    };
  }
  return {
    image: AppAssets.serviceDoctorVisit,
    imageKey: 'assets/images/services/doctor_visit_at_home.jpg',
    iconName: 'medical-services',
  };
}

function mapCategoryLabel(rawType: string): string {
  const s = rawType.toLowerCase();
  if (s.includes('ambulance')) return 'Ambulance';
  if (s.includes('icu')) return 'ICU at Home';
  if (s.includes('physio')) return 'Physiotherapy';
  if (s.includes('doctor')) return 'Doctor Visit';
  if (s.includes('nurs')) return 'Nursing Care';
  if (s.includes('lab') || s.includes('diag')) return 'Diagnostics';
  if (s.includes('home-care') || s.includes('home care')) return 'Home Care';
  if (s.includes('first')) return 'First Aid';
  if (s.includes('card')) return 'Health Card';
  return 'Healthcare';
}

export interface BackendSearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  type: 'service' | 'condition' | 'department' | 'category' | 'package' | string;
  url: string;
  isRelated?: boolean;
}

export interface SmartSearchResponse {
  query: string;
  isFallback: boolean;
  results: BackendSearchResult[];
}

export interface BackendCenterItem {
  _id: string;
  name: string;
  subtitle?: string;
  location: string;
  googleMapPin?: string;
  mobileNumber?: string;
  whatsappNumber?: string;
  numbers?: string[];
  openTime?: string;
  closeTime?: string;
  closedDays?: string[];
  rating?: number;
  experience?: string;
  features?: string[];
  treatments?: string[];
  equipment?: string[];
  homeVisitAvailable?: boolean;
  serviceRadius?: number;
  homeVisitCharges?: number;
  sessionDuration?: number;
  isActive?: boolean;
  isArchived?: boolean;
  imageFileId?: string;
  coverBanner?: string;
  logo?: string;
  gallery?: string[];
  createdAt?: string;
}

export interface BackendHomeCareServiceDetail extends BackendHomeCareService {
  actualBookingCount?: number;
}

export interface BackendStaffMember {
  _id: string;
  name: string;
  role: string;
  image?: string;
  imageFileId?: string;
  description?: string;
  mobile?: string;
  whatsapp?: string;
  zone?: string;
  experience?: string;
  qualification?: string;
  rating?: string;
  status?: 'Active' | 'Busy' | 'Offline' | string;
}

export function getStaffImageSource(member: BackendStaffMember): ImageSourcePropType {
  return resolveBackendImage(member.image, member.imageFileId, AppAssets.partnerAvatar);
}

export function getCenterImageSource(center: BackendCenterItem): ImageSourcePropType {
  return resolveBackendImage(
    center.coverBanner || center.logo || center.gallery?.[0],
    center.imageFileId,
    AppAssets.locGomtiNagar
  );
}

export const catalogApi = {
  async smartSearch(query: string): Promise<SmartSearchResponse> {
    const trimmed = query.trim();
    if (!trimmed) {
      return { query: '', isFallback: false, results: [] };
    }
    const res = await apiRequest<{
      success: boolean;
      query?: string;
      isFallback?: boolean;
      results?: BackendSearchResult[];
    }>(`/search?q=${encodeURIComponent(trimmed)}`, {
      method: 'GET',
      skipAuth: true,
      skipSessionResetOn401: true,
    });
    return {
      query: res?.query ?? trimmed,
      isFallback: Boolean(res?.isFallback),
      results: Array.isArray(res?.results) ? res.results : [],
    };
  },

  async getCategories(): Promise<BackendCategory[]> {
    const res = await apiRequest<BackendCategory[]>('/categories', { method: 'GET', skipAuth: true });
    return Array.isArray(res) ? res : [];
  },

  async getCenters(): Promise<BackendCenterItem[]> {
    const res = await apiRequest<
      BackendCenterItem[] | { centers?: BackendCenterItem[]; data?: BackendCenterItem[] }
    >('/centers', {
      method: 'GET',
      skipAuth: true,
      skipSessionResetOn401: true,
    });
    const list = Array.isArray(res)
      ? res
      : Array.isArray(res?.centers)
        ? res.centers
        : Array.isArray(res?.data)
          ? res.data
          : [];
    return list.filter((c) => c && c.isActive !== false && c.isArchived !== true);
  },

  async getCenterById(id: string): Promise<BackendCenterItem | null> {
    const trimmed = id.trim();
    if (!trimmed) return null;
    try {
      const res = await apiRequest<BackendCenterItem | { center?: BackendCenterItem }>(
        `/centers/${encodeURIComponent(trimmed)}`,
        {
          method: 'GET',
          skipAuth: true,
          skipSessionResetOn401: true,
        }
      );
      if (res && typeof res === 'object') {
        if ('center' in res && res.center?._id) return res.center;
        if ('_id' in res && res._id) return res;
      }
    } catch {
      // Fallback to list lookup if single-item GET is unsupported
    }
    const all = await catalogApi.getCenters().catch(() => []);
    return all.find((c) => c._id === trimmed) ?? null;
  },

  async getDoctors(categoryId?: string): Promise<BackendDoctor[]> {
    const q = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
    const res = await apiRequest<BackendDoctor[]>(`/doctors${q}`, { method: 'GET', skipAuth: true });
    return Array.isArray(res) ? res : [];
  },

  async getServicePackages(type?: string): Promise<BackendServicePackage[]> {
    const q = type ? `?type=${encodeURIComponent(type)}` : '';
    const res = await apiRequest<BackendServicePackage[]>(`/service-packages${q}`, {
      method: 'GET',
      skipAuth: true,
    });
    return Array.isArray(res) ? res.filter((pkg) => pkg.isActive !== false) : [];
  },

  async getAmbulancePackages(): Promise<BackendServicePackage[]> {
    const res = await apiRequest<BackendServicePackage[]>('/ambulance-packages', {
      method: 'GET',
      skipAuth: true,
    });
    return Array.isArray(res) ? res.filter((pkg) => pkg.isActive !== false) : [];
  },

  async getAmbulances(): Promise<BackendAmbulance[]> {
    const res = await apiRequest<BackendAmbulance[]>('/ambulances', { method: 'GET', skipAuth: true });
    return Array.isArray(res) ? res : [];
  },

  async getHomeCareServices(category?: 'home-care' | 'nursing-care'): Promise<BackendHomeCareService[]> {
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await apiRequest<{ success: boolean; data?: BackendHomeCareService[] }>(
      `/home-care/services${q}`,
      { method: 'GET', skipAuth: true }
    );
    return Array.isArray(res?.data) ? res.data.filter((service) => service.isActive !== false) : [];
  },

  async getPopularServices(): Promise<BackendPopularService[]> {
    const res = await apiRequest<{ success: boolean; data?: BackendPopularService[] }>(
      '/services/popular',
      { method: 'GET', skipAuth: true }
    );
    return Array.isArray(res?.data)
      ? res.data.filter((service) => service.isActive !== false)
      : [];
  },

  async getPhysioDepartments(): Promise<PhysioDepartment[]> {
    const res = await apiRequest<{ success: boolean; data?: BackendPhysioDepartment[] }>(
      '/admin/physio-departments',
      { method: 'GET', skipAuth: true }
    );
    const list = res?.data ?? [];
    if (!Array.isArray(list) || list.length === 0) {
      return PhysiotherapyData.departments;
    }

    return list
      .filter((d) => d.isActive !== false)
      .map((dept, idx) => {
        const lower = dept.name.toLowerCase();
        const fallbackDept =
          PhysiotherapyData.departments.find((fd) =>
            lower.includes(fd.name.toLowerCase().slice(0, 5))
          ) || PhysiotherapyData.departments[idx % PhysiotherapyData.departments.length];

        let iconName = fallbackDept?.iconName || 'accessibility-new';
        if (lower.includes('neuro') || lower.includes('stroke')) iconName = 'psychology';
        else if (lower.includes('sport')) iconName = 'fitness-center';
        else if (lower.includes('women') || lower.includes('pediatric')) iconName = 'pregnant-woman';
        else if (lower.includes('geriatric') || lower.includes('elder')) iconName = 'elderly';
        else if (lower.includes('surg') || lower.includes('cardio')) iconName = 'healing';

        return {
          id: dept._id,
          name: dept.name,
          hindiName: dept.shortDescription || fallbackDept?.hindiName || 'विशेष फिजियोथेरेपी',
          iconName,
          description: dept.description || dept.shortDescription || fallbackDept?.description || '',
          problems: fallbackDept?.problems || PhysiotherapyData.departments[0].problems,
        };
      });
  },

  async getPhysioGroups(departmentId: string): Promise<BackendPhysioGroup[]> {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(departmentId);
    const q = isObjectId ? `?departmentId=${encodeURIComponent(departmentId)}` : '';
    const res = await apiRequest<{ success: boolean; data?: BackendPhysioGroup[] }>(
      `/admin/physio-problem-groups${q}`,
      { method: 'GET', skipAuth: true }
    );
    return Array.isArray(res?.data) ? res.data.filter((g) => g.isActive !== false) : [];
  },

  async getPhysioConditions(groupId?: string): Promise<BackendPhysioCondition[]> {
    const isObjectId = Boolean(groupId && /^[0-9a-fA-F]{24}$/.test(groupId));
    const q = isObjectId ? `?groupId=${encodeURIComponent(groupId as string)}` : '';
    const res = await apiRequest<{ success: boolean; data?: BackendPhysioCondition[] }>(
      `/admin/physio-conditions${q}`,
      { method: 'GET', skipAuth: true }
    );
    return Array.isArray(res?.data) ? res.data.filter((c) => c.isActive !== false) : [];
  },

  async getPhysioConditionsForDepartment(departmentId: string): Promise<{
    groups: BackendPhysioGroup[];
    problems: PhysioProblem[];
  }> {
    const groups = await this.getPhysioGroups(departmentId);
    const conditionBatches = await Promise.all(
      groups.slice(0, 6).map(async (g) => {
        const conds = await this.getPhysioConditions(g._id);
        return conds.map((c) => ({ group: g, condition: c }));
      })
    );

    const flat = conditionBatches.flat();
    if (flat.length === 0) {
      const fallback = PhysiotherapyData.departments.find((d) => d.id === departmentId);
      return { groups, problems: fallback?.problems ?? [] };
    }

    const problems: PhysioProblem[] = flat.map(({ group, condition }, idx) => {
      const fb =
        PhysiotherapyData.departments
          .flatMap((d) => d.problems)
          .find((p) => condition.name.toLowerCase().includes(p.name.toLowerCase().slice(0, 5))) ||
        PhysiotherapyData.departments[0].problems[idx % PhysiotherapyData.departments[0].problems.length];

      const resolvedImg = resolveBackendImage(condition.image || condition.icon, undefined, fb.image);

      return {
        id: condition._id,
        departmentId,
        name: condition.name,
        hindiName: group.name || fb.hindiName,
        image: resolvedImg,
        imageKey: fb.imageKey,
        rating: 4.9,
        reviewsCount: fb.reviewsCount,
        bookingsCount: condition.isPopular ? '1,200+ Bookings' : '500+ Bookings',
        shortDescription: condition.shortDescription || fb.shortDescription,
        overview: condition.shortDescription || fb.overview,
        details: fb.details,
        included: fb.included,
        faqs: fb.faqs,
        relatedProblemIds: fb.relatedProblemIds,
      };
    });

    return { groups, problems };
  },

  async getPhysioPackages(conditionId?: string): Promise<PhysioPackage[]> {
    const isObjectId = Boolean(conditionId && /^[0-9a-fA-F]{24}$/.test(conditionId));
    const q = isObjectId ? `?conditionId=${encodeURIComponent(conditionId as string)}` : '';
    const res = await apiRequest<{ success: boolean; data?: BackendPhysioPackage[] }>(
      `/admin/physio-packages${q}`,
      { method: 'GET', skipAuth: true }
    );
    const list = res?.data ?? [];
    if (!Array.isArray(list) || list.length === 0) {
      return PhysiotherapyData.standardPackages;
    }

    return list
      .filter((p) => p.isActive !== false)
      .map((p) => {
        const price =
          p.offerPrice && p.basePrice && p.offerPrice < p.basePrice
            ? p.offerPrice
            : p.offerPrice || p.basePrice || 499;
        return {
          id: p._id,
          title: p.title,
          sessionsCount: p.sessionsCount || 1,
          price,
          originalPrice: p.basePrice > price ? p.basePrice : undefined,
          badge: p.isRecommended ? 'Most Popular' : null,
          description: p.description || '',
        };
      });
  },

  async getUnifiedServicesCatalog(): Promise<ServiceModel[]> {
    const [hcServices, servicePackages, popular] = await Promise.all([
      this.getHomeCareServices().catch(() => [] as BackendHomeCareService[]),
      this.getServicePackages().catch(() => [] as BackendServicePackage[]),
      this.getPopularServices().catch(() => [] as BackendPopularService[]),
    ]);

    const groupedPackages = new Map<string, ServicePackage[]>();
    for (const pkg of servicePackages) {
      const cat = mapCategoryLabel(`${pkg.serviceType} ${pkg.title} ${pkg.description || ''}`);
      const existing = groupedPackages.get(cat) ?? [];
      existing.push({
        id: pkg._id,
        serviceType: pkg.serviceType,
        title: pkg.title,
        duration: pkg.period || '1 Visit',
        price: Number(pkg.price || 499),
        originalPrice: Number(pkg.originalPrice || Math.round((pkg.price || 499) * 1.25)),
        features: Array.isArray(pkg.features) && pkg.features.length > 0 ? pkg.features : ['Verified Medical Support'],
        isPopular: Boolean(pkg.isPopular),
      });
      groupedPackages.set(cat, existing);
    }

    const dynamicHomeCareServices: ServiceModel[] = hcServices.map((hc) => {
      const price = Number(hc.effectivePrice ?? hc.price ?? 699);
      const originalPrice = hc.price > price ? hc.price : Math.round(price * 1.25);
      const mappedCategory = mapCategoryLabel(hc.category);
      const category = mappedCategory !== 'Healthcare' ? mappedCategory : 'Home Care';
      const meta = fallbackImageForCategory(`${category} ${hc.name}`);
      const discountBadge =
        hc.hasOffer && hc.discountValue && hc.discountValue > 0
          ? hc.discountType === 'Percentage'
            ? `${hc.discountValue}% OFF`
            : `Save ₹${hc.discountValue}`
          : undefined;
      return {
        id: hc._id,
        slug: hc.slug,
        name: hc.name,
        category,
        shortDescription: hc.shortDescription || hc.name,
        fullDescription: hc.fullDescription || hc.shortDescription || hc.name,
        rating: hc.rating || 4.8,
        reviewCount: hc.reviewCount || 120,
        actualBookingCount: hc.verifiedBookingsCount,
        basePrice: price,
        originalPrice,
        discountBadge,
        unit: hc.priceUnit || 'day',
        image: resolveBackendImage(hc.mainImage, undefined, meta.image),
        imageKey: meta.imageKey,
        iconName: meta.iconName,
        duration: hc.duration || '24 Hours',
        isPopular: Boolean(hc.isPopular),
        isRecommended: true,
        benefits:
          Array.isArray(hc.includedServices) && hc.includedServices.length > 0
            ? hc.includedServices
            : ['Background-verified care team', 'Clinically supervised protocols'],
        packages: [
          {
            id: `hc_pkg_${hc._id}`,
            title: `${hc.name} Standard`,
            duration: hc.duration || `Per ${hc.priceUnit || 'day'}`,
            price,
            originalPrice,
            features:
              Array.isArray(hc.includedServices) && hc.includedServices.length > 0
                ? hc.includedServices
                : ['Doorstep healthcare service', 'Verified medical professional'],
            isPopular: Boolean(hc.isPopular),
          },
        ],
        relatedServiceIds: ['doc_visit_1', 'physio_1', 'nursing_1'],
        diseaseTags: Array.isArray(hc.targetPatients) ? hc.targetPatients : [],
      };
    });

    // Core platform services enriched with live prices & packages from DB
    const baseCore: ServiceModel[] = HealthcareRepository.services.map((core) => {
      const dbPackages = groupedPackages.get(core.category);
      const popMatch = popular.find(
        (p) =>
          String(p.title || '').toLowerCase().includes(core.name.toLowerCase()) ||
          mapCategoryLabel(String(p.serviceType || '')) === core.category
      );
      const hcCategoryMatch =
        core.id === 'nursing_1'
          ? hcServices.find((h) => h.category === 'nursing-care')
          : core.id === 'home_care_1'
          ? hcServices.find((h) => h.category === 'home-care')
          : undefined;

      return {
        ...core,
        id: hcCategoryMatch?._id || core.id,
        slug: hcCategoryMatch?.slug,
        actualBookingCount: hcCategoryMatch?.verifiedBookingsCount,
        basePrice:
          hcCategoryMatch?.effectivePrice ??
          hcCategoryMatch?.price ??
          (typeof popMatch?.price === 'number' && popMatch.price > 0
            ? popMatch.price
            : dbPackages?.[0]?.price ?? core.basePrice),
        originalPrice:
          typeof popMatch?.originalPrice === 'number' && popMatch.originalPrice > 0
            ? popMatch.originalPrice
            : dbPackages?.[0]?.originalPrice ?? core.originalPrice,
        packages: dbPackages && dbPackages.length > 0 ? dbPackages : core.packages,
      };
    });

    // Combine core routed services + dynamic HomeCareService documents without duplicate names
    const seenNames = new Set(baseCore.map((s) => s.name.toLowerCase()));
    const merged: ServiceModel[] = [...baseCore];
    for (const item of dynamicHomeCareServices) {
      if (!seenNames.has(item.name.toLowerCase())) {
        seenNames.add(item.name.toLowerCase());
        merged.push(item);
      }
    }

    return merged;
  },

  async getHomeCareServiceBySlug(slug: string): Promise<BackendHomeCareServiceDetail | null> {
    const trimmed = slug.trim();
    if (!trimmed) return null;
    const res = await apiRequest<{ success: boolean; data?: BackendHomeCareServiceDetail }>(
      `/home-care/services/${encodeURIComponent(trimmed)}`,
      {
        method: 'GET',
        skipAuth: true,
        skipSessionResetOn401: true,
      }
    );
    return res?.success && res.data ? res.data : null;
  },

  async getStaff(): Promise<BackendStaffMember[]> {
    const res = await apiRequest<
      BackendStaffMember[] | { staff?: BackendStaffMember[]; data?: BackendStaffMember[] }
    >('/staff', {
      method: 'GET',
      skipAuth: true,
      skipSessionResetOn401: true,
    });
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.staff)) return res.staff;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  },
};
