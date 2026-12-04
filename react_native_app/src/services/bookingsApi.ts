import {
  BookingActivityLog,
  BookingModel,
  TherapySessionItem,
  TreatmentPlanSummary,
} from '../types/models';
import { apiRequest } from './apiClient';

export interface AppointmentPayload {
  patientName: string;
  phone: string;
  email?: string;
  age?: number | string;
  gender?: string;
  service: string;
  category?: string;
  package?: string;
  doctor?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  patientAddress?: string;
  pickupLocation?: string;
  destinationHospital?: string;
  ambulanceType?: string;
  zone?: string;
  notes?: string;
  patientCondition?: string;
  totalAmount?: number;
  paymentMethod?: string;
  paymentStatus?: 'Pending' | 'Paid' | 'Free';
  leadSource?: string;
}

export interface HomeCareBookPayload {
  category?: 'home-care' | 'nursing-care' | string;
  serviceId?: string;
  serviceName: string;
  existingPatientId?: string;
  patientType?: 'new' | 'existing';
  patientName: string;
  patientAge?: number | string;
  patientGender?: string;
  patientPhone: string;
  patientEmail?: string;
  careType?: string;
  selectedRequirements?: string[];
  specialInstructions?: string;
  address: string;
  area?: string;
  city?: string;
  startDate: string;
  startTime?: string;
  duration?: string;
  totalAmount?: number;
  paymentMethod?: string;
}

export interface IcuRequestPayload {
  patientId?: string;
  patientName: string;
  phone: string;
  email?: string;
  age?: number | string;
  gender?: string;
  careType:
    | 'Basic ICU Care at Home'
    | 'Critical Care at Home'
    | 'Ventilator Support at Home'
    | 'Post-ICU / Step-Down Care'
    | 'Palliative / Comfort Care'
    | 'Assessment / Custom Plan';
  condition: string;
  additionalNotes?: string;
  duration?: string;
  startDate: string;
  timeToStart?: 'As soon as possible' | 'Within 24 hours' | 'Within 2-3 days' | 'Flexible';
  location: string;
  requirements?: {
    nursingCare?: string;
    icuBed?: boolean;
    patientMonitor?: boolean;
    oxygenSupport?: boolean;
    ventilator?: boolean;
    suctionMachine?: boolean;
    doctorVisit?: boolean;
    physiotherapySupport?: boolean;
    otherRequirements?: string;
  };
  estimatedAmount?: number;
  source?: string;
}

export interface BackendPaymentItem {
  _id: string;
  paymentId: string;
  transactionId?: string;
  bookingId: string;
  amount: number;
  currency?: string;
  method?: string;
  status: string;
  createdAt: string;
  appointment?: {
    service?: string;
    category?: string;
    package?: string;
    patientName?: string;
    phone?: string;
  } | null;
}

function mapStatusToMobile(rawStatus?: string): string {
  const s = (rawStatus || '').toLowerCase();
  if (s === 'completed') return 'Completed';
  if (s === 'in progress' || s === 'on the way' || s === 'service started') return 'On the Way';
  if (s === 'assigned' || s === 'staff assigned' || s === 'partner assigned' || s === 'confirmed') {
    return 'Partner Assigned';
  }
  if (s === 'cancelled') return 'Cancelled';
  return 'Booking Confirmed';
}

function inferImageByService(serviceName: string): string {
  const s = serviceName.toLowerCase();
  if (s.includes('ambulance')) return 'assets/images/ambulance_at_home.jpg';
  if (s.includes('doctor')) return 'assets/images/doctor_visit_at_home.jpg';
  if (s.includes('icu')) return 'assets/images/icu_at_home.jpg';
  return 'assets/images/physiotherapy.png';
}

function normalizePhone10(phone?: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export const bookingsApi = {
  async createAppointment(payload: AppointmentPayload): Promise<Record<string, unknown>> {
    const cleanPhone = normalizePhone10(payload.phone) || payload.phone.trim();
    return apiRequest<Record<string, unknown>>('/appointments', {
      method: 'POST',
      body: {
        ...payload,
        phone: cleanPhone,
        recaptchaToken: 'emergency-bypass',
        leadSource: payload.leadSource || 'Direct',
      },
    });
  },

  async createHomeCareBooking(payload: HomeCareBookPayload): Promise<{
    success: boolean;
    message?: string;
    data?: { bookingId: string; totalAmount?: number; bookingStatus?: string };
  }> {
    return apiRequest('/home-care/book', {
      method: 'POST',
      body: payload,
    });
  },

  async createIcuRequest(payload: IcuRequestPayload): Promise<{
    success: boolean;
    message?: string;
    data?: { requestId?: string; _id?: string; status?: string };
  }> {
    return apiRequest('/icu-requests', {
      method: 'POST',
      body: {
        ...payload,
        source: payload.source || 'Mobile App',
      },
    });
  },

  async trackBooking(bookingId: string): Promise<{
    bookingId: string;
    patientName?: string;
    phone?: string;
    status: string;
    rawStatus?: string;
    service?: string;
    category?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    address?: string;
    totalAmount?: number;
    paidAmount?: number;
    balanceDue?: number;
    paymentStatus?: string;
    assignedStaff?: string;
    assignedStaffPhone?: string;
    createdAt?: string;
    treatmentPlan?: TreatmentPlanSummary | null;
    sessions?: TherapySessionItem[];
    activityLogs?: BookingActivityLog[];
  } | null> {
    try {
      const res = await apiRequest<{ appointment?: Record<string, unknown> }>(
        `/track?bookingId=${encodeURIComponent(bookingId)}`,
        { method: 'GET' }
      );
      if (!res?.appointment) return null;
      const a = res.appointment;
      const rawStatus = String(a.bookingStatus || a.status || '');
      return {
        bookingId: String(a.bookingId || bookingId),
        patientName: typeof a.patientName === 'string' ? a.patientName : undefined,
        phone: typeof a.phone === 'string' ? a.phone : undefined,
        status: mapStatusToMobile(rawStatus),
        rawStatus,
        service: typeof a.service === 'string' ? a.service : undefined,
        category: typeof a.category === 'string' ? a.category : undefined,
        appointmentDate: typeof a.appointmentDate === 'string' ? a.appointmentDate : undefined,
        appointmentTime: typeof a.appointmentTime === 'string' ? a.appointmentTime : undefined,
        address: typeof a.address === 'string' ? a.address : undefined,
        totalAmount: typeof a.totalAmount === 'number' ? a.totalAmount : undefined,
        paidAmount: typeof a.paidAmount === 'number' ? a.paidAmount : undefined,
        balanceDue: typeof a.balanceDue === 'number' ? a.balanceDue : undefined,
        paymentStatus: typeof a.paymentStatus === 'string' ? a.paymentStatus : undefined,
        assignedStaff: typeof a.assignedStaff === 'string' ? a.assignedStaff : undefined,
        assignedStaffPhone: typeof a.assignedStaffPhone === 'string' ? a.assignedStaffPhone : undefined,
        createdAt: typeof a.createdAt === 'string' ? a.createdAt : undefined,
        treatmentPlan: (a.treatmentPlan as TreatmentPlanSummary | null) ?? null,
        sessions: Array.isArray(a.sessions) ? (a.sessions as TherapySessionItem[]) : undefined,
        activityLogs: Array.isArray(a.activityLogs) ? (a.activityLogs as BookingActivityLog[]) : undefined,
      };
    } catch {
      return null;
    }
  },

  async cancelBooking(payload: {
    bookingId: string;
    reason: string;
    refundMethod?: string;
    refundDetails?: string;
  }): Promise<{ success: boolean; message?: string }> {
    const formData = new FormData();
    formData.append('bookingId', payload.bookingId);
    formData.append('reason', payload.reason);
    if (payload.refundMethod) formData.append('refundMethod', payload.refundMethod);
    if (payload.refundDetails) formData.append('refundDetails', payload.refundDetails);
    return apiRequest('/cancel', {
      method: 'POST',
      body: formData,
    });
  },

  async getPatientBookings(fallbackPhone?: string): Promise<BookingModel[]> {
    const collected: BookingModel[] = [];
    const seenIds = new Set<string>();

    const pushUnique = (item: BookingModel) => {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        collected.push(item);
      }
    };

    try {
      const res = await apiRequest<{
        success: boolean;
        data?: Array<{
          booking?: Record<string, unknown>;
          plan?: TreatmentPlanSummary | null;
          sessions?: TherapySessionItem[];
        }>;
        appointments?: Array<Record<string, unknown>>;
        homeCareBookings?: Array<Record<string, unknown>>;
        icuRequests?: Array<Record<string, unknown>>;
        patient?: { name?: string; mobile?: string };
      }>('/patient/bookings', { method: 'GET' });

      for (const item of res?.data ?? []) {
        const b = item.booking;
        if (!b) continue;
        const pkg = b.packageId as Record<string, unknown> | undefined;
        const dept = b.departmentId as Record<string, unknown> | undefined;
        const therapist = b.assignedTherapistId as Record<string, unknown> | undefined;
        const serviceName = dept?.name
          ? `Physiotherapy (${String(dept.name)})`
          : 'Physiotherapy Session';
        const totalAmt = Number(b.totalAmount || 0);
        const paidAmt = Number(b.paidAmount || 0);
        pushUnique({
          id: String(b.bookingId || b._id),
          serviceName,
          serviceImage: 'assets/images/physiotherapy.png',
          packageTitle: pkg?.title ? String(pkg.title) : undefined,
          quantity: 1,
          amountPaid: paidAmt > 0 ? paidAmt : totalAmt,
          totalAmount: totalAmt,
          paymentStatus: String(b.paymentStatus || 'Pending'),
          bookingDate: String(b.createdAt || new Date().toISOString()),
          scheduledDate: String(b.preferredDate || b.createdAt || new Date().toISOString()),
          scheduledTime: String(b.preferredTime || '10:00 AM'),
          patientName: res?.patient?.name ? String(res.patient.name) : 'Patient',
          patientAge: '',
          patientGender: '',
          patientPhone: res?.patient?.mobile ? String(res.patient.mobile) : (fallbackPhone || ''),
          address: String(b.address || 'Lucknow'),
          city: 'Lucknow',
          paymentMethod: String(b.paymentStatus || 'Pending'),
          status: mapStatusToMobile(String(b.status || '')),
          partnerName: therapist?.name ? String(therapist.name) : 'Physiotherapy Team (Assigning)',
          partnerPhone: '+91 87077 90677',
          partnerRole: 'Physiotherapist',
          partnerEta: String(b.status || 'Scheduled Visit'),
          treatmentPlan: item.plan ?? null,
          sessions: Array.isArray(item.sessions) ? item.sessions : undefined,
        });
      }

      for (const a of res?.appointments ?? []) {
        const svc = String(a.service || a.category || 'Healthcare Service');
        pushUnique({
          id: String(a.bookingId || a._id),
          serviceName: svc,
          serviceImage: inferImageByService(svc),
          packageTitle: a.package ? String(a.package) : a.category ? String(a.category) : undefined,
          quantity: 1,
          amountPaid: Number(a.totalAmount || 0),
          bookingDate: String(a.createdAt || new Date().toISOString()),
          scheduledDate: String(a.appointmentDate || a.createdAt || new Date().toISOString()),
          scheduledTime: String(a.appointmentTime || '10:00 AM'),
          patientName: String(a.patientName || 'Patient'),
          patientAge: a.age ? String(a.age) : '',
          patientGender: a.gender ? String(a.gender) : '',
          patientPhone: String(a.phone || ''),
          address: String(a.patientAddress || a.pickupLocation || a.zone || 'Lucknow'),
          city: String(a.zone || 'Lucknow'),
          paymentMethod: String(a.paymentMethod || a.paymentStatus || 'Online'),
          status: mapStatusToMobile(String(a.bookingStatus || a.status || '')),
          partnerName: String(a.assignedStaff || a.doctor || 'Dr Jhatka Care Team'),
          partnerPhone: '+91 87077 90677',
          partnerRole: 'Healthcare Specialist',
          partnerEta: String(a.bookingStatus || 'Confirmed'),
        });
      }

      for (const hc of res?.homeCareBookings ?? []) {
        const svc = String(hc.serviceName || 'Home Care Service');
        pushUnique({
          id: String(hc.bookingId || hc._id),
          serviceName: svc,
          serviceImage: 'assets/images/physiotherapy.png',
          packageTitle: hc.duration ? String(hc.duration) : hc.careType ? String(hc.careType) : undefined,
          quantity: 1,
          amountPaid: Number(hc.totalAmount || 0),
          bookingDate: String(hc.createdAt || new Date().toISOString()),
          scheduledDate: String(hc.startDate || hc.createdAt || new Date().toISOString()),
          scheduledTime: String(hc.startTime || '09:00 AM'),
          patientName: String(hc.patientName || 'Patient'),
          patientAge: hc.patientAge ? String(hc.patientAge) : '',
          patientGender: hc.patientGender ? String(hc.patientGender) : '',
          patientPhone: String(hc.patientPhone || ''),
          address: String(hc.address || 'Lucknow'),
          city: String(hc.city || 'Lucknow'),
          paymentMethod: String(hc.paymentMethod || 'Online'),
          status: mapStatusToMobile(String(hc.bookingStatus || '')),
          partnerName: 'Dr Jhatka Nursing & Care Team',
          partnerPhone: '+91 87077 90677',
          partnerRole: 'Home Care Specialist',
          partnerEta: String(hc.bookingStatus || 'Confirmed'),
        });
      }

      for (const icu of res?.icuRequests ?? []) {
        const svc = `ICU at Home - ${String(icu.careType || 'Critical Care')}`;
        pushUnique({
          id: String(icu.requestId || icu._id),
          serviceName: svc,
          serviceImage: 'assets/images/icu_at_home.jpg',
          packageTitle: icu.duration ? String(icu.duration) : 'ICU Assessment',
          quantity: 1,
          amountPaid: Number(icu.estimatedAmount || 0),
          bookingDate: String(icu.createdAt || new Date().toISOString()),
          scheduledDate: String(icu.startDate || icu.createdAt || new Date().toISOString()),
          scheduledTime: String(icu.timeToStart || '11:00 AM'),
          patientName: String(icu.patientName || 'Patient'),
          patientAge: icu.age ? String(icu.age) : '',
          patientGender: icu.gender ? String(icu.gender) : '',
          patientPhone: String(icu.phone || ''),
          address: String(icu.address || icu.location || 'Lucknow'),
          city: 'Lucknow',
          paymentMethod: String(icu.paymentStatus || 'Pending'),
          status: mapStatusToMobile(String(icu.status || '')),
          partnerName: 'Critical Care Team',
          partnerPhone: '+91 87077 90677',
          partnerRole: 'Intensivist & Biomedical Team',
          partnerEta: String(icu.status || 'In Review'),
        });
      }
    } catch {
      const clean = normalizePhone10(fallbackPhone);
      if (clean.length === 10) {
        try {
          const appts = await apiRequest<Array<Record<string, unknown>>>(
            `/appointments?search=${encodeURIComponent(clean)}`,
            { method: 'GET', skipAuth: true }
          );
          for (const a of appts ?? []) {
            const svc = String(a.service || a.category || 'Healthcare Service');
            pushUnique({
              id: String(a.bookingId || a._id),
              serviceName: svc,
              serviceImage: inferImageByService(svc),
              packageTitle: a.package ? String(a.package) : undefined,
              quantity: 1,
              amountPaid: Number(a.totalAmount || 0),
              bookingDate: String(a.createdAt || new Date().toISOString()),
              scheduledDate: String(a.appointmentDate || a.createdAt || new Date().toISOString()),
              scheduledTime: String(a.appointmentTime || '10:00 AM'),
              patientName: String(a.patientName || 'Patient'),
              patientAge: a.age ? String(a.age) : '',
              patientGender: a.gender ? String(a.gender) : '',
              patientPhone: String(a.phone || ''),
              address: String(a.patientAddress || a.pickupLocation || 'Lucknow'),
              city: String(a.zone || 'Lucknow'),
              paymentMethod: String(a.paymentMethod || a.paymentStatus || 'Online'),
              status: mapStatusToMobile(String(a.bookingStatus || a.status || '')),
              partnerName: String(a.assignedStaff || a.doctor || 'Dr Jhatka Care Team'),
              partnerPhone: '+91 87077 90677',
              partnerRole: 'Healthcare Specialist',
              partnerEta: String(a.bookingStatus || 'Confirmed'),
            });
          }
        } catch {
          // ignore network failure
        }
      }
    }

    return collected.sort(
      (a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
    );
  },

  async createPaymentRecord(payload: {
    bookingId: string;
    amount: number;
    method: string;
    status: string;
  }): Promise<void> {
    await apiRequest('/payments', {
      method: 'POST',
      body: payload,
    });
  },

  async getPaymentHistory(search?: string): Promise<BackendPaymentItem[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiRequest<BackendPaymentItem[]>(`/payments${query}`, {
      method: 'GET',
    });
    return Array.isArray(res) ? res : [];
  },

  async createRazorpayOrder(payload: { bookingId: string; amount: number }) {
    return apiRequest<{ id: string; amount: number; currency: string; keyId: string }>(
      '/payments/razorpay-order',
      { method: 'POST', body: payload }
    );
  },

  async verifyRazorpayPayment(payload: {
    bookingId: string;
    amount: number;
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) {
    return apiRequest<{ success: boolean; message?: string }>('/payments/razorpay-verify', {
      method: 'POST',
      body: payload,
    });
  },

  async logRazorpayFailure(payload: {
    bookingId: string;
    amount: number;
    error: unknown;
  }) {
    return apiRequest('/payments/razorpay-fail', {
      method: 'POST',
      body: payload,
    });
  },

  async pollMobilePaymentStatus(sessionId: string): Promise<{
    ready: boolean;
    status?: 'pending' | 'paid' | 'failed' | 'cancelled';
    bookingId?: string;
    orderId?: string;
    paymentId?: string;
    amount?: number;
    error?: string;
  }> {
    return apiRequest(
      `/payments/mobile-checkout?action=status&sessionId=${encodeURIComponent(sessionId)}`,
      { method: 'GET', skipAuth: true }
    );
  },

  async ensurePhysioPatient(payload: {
    name: string;
    mobile: string;
    email?: string;
    address?: string;
  }): Promise<{ _id: string; patientId: string }> {
    const cleanPhone = normalizePhone10(payload.mobile) || payload.mobile.trim();
    const res = await apiRequest<{
      success: boolean;
      data?: { _id: string; patientId: string };
      message?: string;
    }>('/admin/physio-patients', {
      method: 'POST',
      body: {
        name: payload.name.trim(),
        mobile: cleanPhone,
        email: payload.email?.trim() || '',
        address: payload.address?.trim() || '',
      },
    });
    if (!res?.success || !res?.data?._id) {
      throw new Error(res?.message || 'Failed to register patient for physiotherapy');
    }
    return res.data;
  },

  async createPhysioBooking(payload: {
    patientId: string;
    patientName: string;
    mobile: string;
    departmentId?: string;
    groupId?: string;
    conditionId?: string;
    packageId?: string;
    totalAmount: number;
    preferredDate: string;
    preferredTime: string;
    address: string;
    notes?: string;
    paymentMethod?: string;
    overrideDuplicate?: boolean;
  }): Promise<{ bookingId: string; _id?: string; totalAmount?: number }> {
    const res = await apiRequest<{
      success: boolean;
      data?: { bookingId: string; _id?: string; totalAmount?: number };
      message?: string;
    }>('/admin/physio-bookings', {
      method: 'POST',
      body: payload,
    });
    if (!res?.success || !res?.data?.bookingId) {
      throw new Error(res?.message || 'Failed to create physiotherapy booking');
    }
    return res.data;
  },
};
