export interface UserModel {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  duration: string;
  price: number;
  originalPrice: number;
  features: string[];
  isPopular?: boolean;
}

export interface ServiceModel {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  rating: number;
  reviewCount: number;
  basePrice: number;
  originalPrice: number;
  unit: string; // "Session", "Visit", "Day", "Trip"
  image: any;
  iconName?: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  benefits: string[];
  packages: ServicePackage[];
  relatedServiceIds: string[];
  diseaseTags: string[];
  duration?: string;
}

export interface CartItemModel {
  id: string;
  service: ServiceModel;
  selectedPackage?: ServicePackage;
  quantity: number;
  appointmentDate?: string;
  appointmentTime?: string;
  patientName?: string;
  unitPrice: number;
  totalPrice: number;
}

export interface BookingModel {
  id: string;
  serviceName: string;
  serviceImage: any;
  packageTitle?: string;
  quantity: number;
  amountPaid: number;
  bookingDate: string;
  scheduledDate: string;
  scheduledTime: string;
  patientName: string;
  patientAge: string;
  patientGender: string;
  patientPhone: string;
  address: string;
  city: string;
  paymentMethod: string;
  status: 'Confirmed' | 'Partner Assigned' | 'On the Way' | 'Completed' | 'Cancelled';
  partnerName: string;
  partnerPhone: string;
  partnerRole: string;
  partnerEta: string;
}

export interface HealthCardFamilyMember {
  id: string;
  name: string;
  relation: string;
  age: number;
  gender: string;
  bloodGroup: string;
}

export interface HealthRecordItem {
  id: string;
  title: string;
  category: string;
  date: string;
  doctorOrLab: string;
  notes: string;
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
  familyMembers: HealthCardFamilyMember[];
  healthRecords: HealthRecordItem[];
}

export interface CityModel {
  name: string;
  state: string;
  isAvailable: boolean;
  tag: string;
}

export interface BannerModel {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: any;
  targetServiceId: string;
  buttonText: string;
}

export interface PhysioPackage {
  id: string;
  title: string;
  sessionsCount: number;
  price: number;
  originalPrice?: number;
  badge?: string;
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
  image: any;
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

export interface PhysioBookingDraft {
  stepIndex: number;
  departmentId?: string;
  problemId?: string;
  packageId?: string;
  isCustomPackage?: boolean;
  customSessions?: number;
  customPrice?: number;
  paymentOption?: string;
  timestamp: string;
}

export interface PatientReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  service: string;
  avatar: any;
  verified: boolean;
}

export interface HealthArticle {
  id: string;
  title: string;
  date: string;
  image: any;
  readTime: string;
  summary: string;
}
