import { ImageSourcePropType } from 'react-native';

export interface ServicePackage {
  id: string;
  serviceType?: string;
  title: string;
  duration: string;
  price: number;
  originalPrice: number;
  features: string[];
  isPopular?: boolean;
}

export interface ServiceModel {
  id: string;
  slug?: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  rating: number;
  reviewCount: number;
  actualBookingCount?: number;
  basePrice: number;
  originalPrice: number;
  discountBadge?: string;
  unit: string;
  image: ImageSourcePropType;
  imageKey: string;
  iconName: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  benefits: string[];
  packages: ServicePackage[];
  relatedServiceIds: string[];
  diseaseTags: string[];
  duration?: string;
}

export interface BannerModel {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: ImageSourcePropType;
  targetServiceId: string;
  buttonText: string;
}

export interface CityModel {
  name: string;
  state: string;
  isAvailable?: boolean;
  tag?: string;
}

export interface CartItemModel {
  id: string;
  service: ServiceModel;
  selectedPackage?: ServicePackage | null;
  quantity: number;
  appointmentDate?: string;
  appointmentTime?: string;
  patientName?: string;
}

export interface TherapySessionItem {
  _id?: string;
  sessionNumber: number;
  scheduledDate?: string;
  scheduledTime?: string;
  status: string;
  attendanceStatus?: string;
  notes?: string;
  therapistNotes?: string;
  patientFeedback?: string;
  rating?: number;
}

export interface TreatmentPlanSummary {
  _id?: string;
  totalSessions: number;
  completedSessions: number;
  remainingSessions: number;
  status: string;
}

export interface BookingActivityLog {
  action: string;
  performedBy?: string;
  details?: string;
  notes?: string;
  timestamp?: string;
}

export interface PatientNotificationItem {
  _id: string;
  patientId: string;
  title: string;
  message: string;
  type: 'Card' | 'Booking' | 'Offer' | 'Reward' | 'Reminder' | 'System' | 'Camp' | string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface BookingModel {
  id: string;
  serviceName: string;
  serviceImage: string;
  packageTitle?: string;
  quantity: number;
  amountPaid: number;
  totalAmount?: number;
  balanceDue?: number;
  paymentStatus?: string;
  patientCondition?: string;
  notes?: string;
  bookingDate: string; // ISO string
  scheduledDate: string; // ISO string
  scheduledTime: string;
  patientName: string;
  patientAge: string;
  patientGender: string;
  patientPhone: string;
  address: string;
  city: string;
  paymentMethod: string;
  status: string;
  partnerName: string;
  partnerPhone: string;
  partnerRole: string;
  partnerEta: string;
  treatmentPlan?: TreatmentPlanSummary | null;
  sessions?: TherapySessionItem[];
  activityLogs?: BookingActivityLog[];
}

export interface NotificationPreferences {
  whatsapp: boolean;
  email: boolean;
  sms: boolean;
  reminders: boolean;
  offers: boolean;
}

export interface UserModel {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  mongoId?: string;
  patientId?: string;
  familyId?: string;
  photo?: string;
  cardStatus?: string;
  qrToken?: string;
  cardVersion?: number;
  cardDeactivatedAt?: string;
  cardDeactivationReason?: string;
  bloodGroup?: string;
  age?: number;
  gender?: string;
  pincode?: string;
  whatsappNumber?: string;
  notificationPreferences?: Partial<NotificationPreferences>;
}

export interface BackendPatientProfile {
  _id?: string;
  patientId?: string;
  patientDbId?: string;
  familyId?: string;
  name?: string;
  email?: string;
  mobile?: string;
  whatsappNumber?: string;
  pincode?: string;
  photo?: string;
  avatar?: string;
  cardStatus?: 'ACTIVE' | 'INACTIVE' | string;
  qrToken?: string;
  cardVersion?: number;
  cardDeactivatedAt?: string;
  cardDeactivationReason?: string;
  bloodGroup?: string;
  age?: number;
  gender?: string;
  city?: string;
  address?: string;
  profileComplete?: boolean;
  notificationPreferences?: Partial<NotificationPreferences>;
}

export interface HealthCardFamilyMember {
  id: string;
  name: string;
  relation: string;
  age: number;
  gender: string;
  bloodGroup: string;
  mobile?: string;
}

export interface HealthRecordItem {
  id: string;
  title: string;
  category: string;
  date: string; // ISO string
  doctorOrLab: string;
  notes: string;
  fileUrl?: string;
  downloadUrl?: string;
  prescriptionId?: string;
  fileType?: string;
  fileName?: string;
  status?: string;
}

export interface HealthCardModel {
  patientId: string;
  name: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup: string;
  dob?: string;
  address: string;
  city: string;
  issueDate: string;
  validUntil: string;
  isVerified: boolean;
  cardStatus?: string;
  qrToken?: string;
  cardDeactivationReason?: string;
  familyMembers: HealthCardFamilyMember[];
  healthRecords: HealthRecordItem[];
}

export interface HealthProblemItem {
  title: string;
  image: ImageSourcePropType;
  targetServiceId: string;
  iconName: string;
}

export interface HealthCampItem {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image: ImageSourcePropType;
}

export interface PatientReviewItem {
  id: string;
  patientName: string;
  review: string;
  service: string;
  location: string;
  source: 'google' | 'drjhatka.com';
  verified: boolean;
}

export interface HealthArticleItem {
  id: string;
  title: string;
  description: string;
  fullContent?: string;
  date: string;
  readTime?: string;
  faqs?: { question: string; answer: string }[];
  views?: number;
  image: ImageSourcePropType;
  imageUrl?: string;
  authorName?: string;
  category?: string;
}

export interface ServiceSlotItem {
  serviceName: string;
  targetServiceId: string;
  doctorOrSpecialist: string;
  date: string;
  timeSlot: string;
  status: string;
  image: ImageSourcePropType;
}

export interface LucknowLocationItem {
  name: string;
  image: ImageSourcePropType;
}

export interface PhysioPackage {
  id: string;
  title: string;
  sessionsCount: number;
  price: number;
  originalPrice?: number;
  badge?: string | null;
  description: string;
}

export interface PhysioFaq {
  question: string;
  answer: string;
}

export interface PhysioProblem {
  id: string;
  departmentId: string;
  name: string;
  hindiName: string;
  image: ImageSourcePropType;
  imageKey: string;
  rating: number;
  reviewsCount: number;
  bookingsCount: string;
  shortDescription: string;
  overview: string;
  details: string[];
  included: string[];
  faqs: PhysioFaq[];
  relatedProblemIds: string[];
}

export interface PhysioDepartment {
  id: string;
  name: string;
  hindiName: string;
  iconName: string;
  description: string;
  problems: PhysioProblem[];
}
