import { ImageSourcePropType } from 'react-native';

export const AppAssets = {
  // Logo
  dmLogo: require('../../assets/images/dm_logo.png'),
  logoTransparent: require('../../assets/images/logo_transparent.png'),
  logoVertical: require('../../assets/images/logo_vertical.png'),
  logoEmblem: require('../../assets/images/logo_emblem.png'),
  logoText: require('../../assets/images/logo_text.png'),
  logoWhite: require('../../assets/images/logo_white.png'),

  // Splash & Onboarding
  doctorSplash: require('../../assets/images/doctor_splash.png'),
  doctorOnboarding: require('../../assets/images/doctor_onboarding_art.png'),
  onboardingDoctor: require('../../assets/images/onboarding_doctor.jpg'),
  onboardingPhysiotherapy: require('../../assets/images/onboarding_physiotherapy.jpg'),
  onboardingFamily: require('../../assets/images/onboarding_family.jpg'),
  onboardingStep1Hero: require('../../assets/images/onboarding_step1_hero.jpg'),
  onboardingStep2Hero: require('../../assets/images/onboarding_step2_hero.jpg'),
  onboardingStep3Hero: require('../../assets/images/onboarding_step3_hero.jpg'),
  onboardingReference1: require('../../assets/images/onboarding_reference_1.jpg'),
  onboardingReference2: require('../../assets/images/onboarding_reference_2.jpg'),
  onboardingReference3: require('../../assets/images/onboarding_reference_3.jpg'),

  // Banners
  bannerDoctorVisit: require('../../assets/images/doctor_visit_at_home.jpg'),
  bannerPhysiotherapy: require('../../assets/images/physiotherapy_at_home.jpg'),
  bannerExpertCare: require('../../assets/images/banner_expert_care.png'),
  bannerAmbulance: require('../../assets/images/ambulance_at_home.jpg'),
  bannerLabTest: require('../../assets/images/banner_lab_test.png'),
  bannerIcu: require('../../assets/images/icu_at_home.jpg'),
  bannerHealthCard: require('../../assets/images/free_health_card.jpg'),

  // Original User Promo Images
  doctorVisitPromo: require('../../assets/images/doctor_visit_at_home.jpg'),
  physiotherapyPromo: require('../../assets/images/physiotherapy_at_home.jpg'),
  ambulancePromo: require('../../assets/images/ambulance_at_home.jpg'),
  icuPromo: require('../../assets/images/icu_at_home.jpg'),
  healthCardPromo: require('../../assets/images/free_health_card.jpg'),

  // Services Specific Individual Photographs
  serviceDoctorVisit: require('../../assets/images/services/doctor_visit_at_home.jpg'),
  servicePhysiotherapy: require('../../assets/images/services/physiotherapy_at_home.jpg'),
  serviceIcu: require('../../assets/images/services/icu_at_home.jpg'),
  serviceAmbulance: require('../../assets/images/services/ambulance_service.jpg'),
  serviceOxygenAmbulance: require('../../assets/images/services/oxygen_ambulance.jpg'),
  serviceNursing: require('../../assets/images/services/nursing_services.jpg'),
  serviceHealthCard: require('../../assets/images/services/free_health_card.jpg'),
  serviceFirstAid: require('../../assets/images/services/first_aid_at_home.jpg'),
  serviceDiagnostics: require('../../assets/images/services/diagnostics.jpg'),
  serviceHomeCare: require('../../assets/images/services/home_care.jpg'),
  medicalEquipment: require('../../assets/images/medical_equipment.png'),
  physiotherapy: require('../../assets/images/physiotherapy.png'),

  // Tracking & Avatars
  mapTracking: require('../../assets/images/map_tracking.png'),
  userAvatar: require('../../assets/images/user_avatar.png'),
  partnerAvatar: require('../../assets/images/partner_avatar.png'),

  // Home Page Specific Assets
  homeBannerAmbulance: require('../../assets/images/home/banner_ambulance_24x7.jpg'),
  homeBannerCare: require('../../assets/images/home/banner_complete_healthcare.jpg'),
  homeBannerPhysio: require('../../assets/images/home/banner_physiotherapy_home.jpg'),
  homeCarouselPhysio: require('../../assets/images/home/banner_physiotherapy_home_new.jpg'),
  homeCarouselAmbulance: require('../../assets/images/home/banner_ambulance_emergency.jpg'),
  homeCarouselNursing: require('../../assets/images/home/banner_nursing_home_new.jpg'),
  homeCarouselHealthcare: require('../../assets/images/home/banner_complete_healthcare_new.jpg'),
  homeLucknowSkyline: require('../../assets/images/home/lucknow_skyline_footer.png'),

  // Popular Health Problems
  problemKnee: require('../../assets/images/home/problem_knee_pain.jpg'),
  problemBack: require('../../assets/images/home/problem_back_pain.jpg'),
  problemShoulder: require('../../assets/images/home/problem_shoulder_pain.jpg'),
  problemParalysis: require('../../assets/images/home/problem_paralysis.jpg'),
  problemPostSurgery: require('../../assets/images/home/problem_post_surgery.jpg'),
  problemElderly: require('../../assets/images/home/problem_elderly_care.jpg'),
  problemHip: require('../../assets/images/physio/problem_hip_pain.jpg'),
  problemAnkle: require('../../assets/images/physio/problem_ankle_pain.jpg'),
  problemElbow: require('../../assets/images/physio/problem_elbow_pain.jpg'),

  // Patient Reviews Avatars
  reviewAvatarRajesh: require('../../assets/images/home/review_avatar_rajesh.jpg'),
  reviewAvatarNeha: require('../../assets/images/home/review_avatar_neha.jpg'),
  reviewAvatarRohit: require('../../assets/images/home/review_avatar_rohit.jpg'),

  // Articles
  articleKnee: require('../../assets/images/home/article_knee.jpg'),
  articleBack: require('../../assets/images/home/article_back.jpg'),
  articleSurgery: require('../../assets/images/home/article_surgery.jpg'),

  // Locations
  locGomtiNagar: require('../../assets/images/home/loc_gomti_nagar.jpg'),
  locAlambagh: require('../../assets/images/home/loc_alambagh.jpg'),
  locTelibagh: require('../../assets/images/home/loc_telibagh.jpg'),
  locBalaganj: require('../../assets/images/home/loc_balaganj.jpg'),
  locDubagga: require('../../assets/images/home/loc_dubagga.jpg'),
  locArjunganj: require('../../assets/images/home/loc_arjunganj.jpg'),
} as const;

export type AppAssetKey = keyof typeof AppAssets;

export function resolveImageSource(img: ImageSourcePropType | string): ImageSourcePropType {
  if (typeof img === 'string') {
    const map: Record<string, ImageSourcePropType> = {
      'assets/images/physiotherapy.png': AppAssets.physiotherapy,
      'assets/images/services/doctor_visit_at_home.jpg': AppAssets.serviceDoctorVisit,
      'assets/images/services/physiotherapy_at_home.jpg': AppAssets.servicePhysiotherapy,
      'assets/images/services/icu_at_home.jpg': AppAssets.serviceIcu,
      'assets/images/services/ambulance_service.jpg': AppAssets.serviceAmbulance,
      'assets/images/services/oxygen_ambulance.jpg': AppAssets.serviceOxygenAmbulance,
      'assets/images/services/nursing_services.jpg': AppAssets.serviceNursing,
      'assets/images/services/free_health_card.jpg': AppAssets.serviceHealthCard,
      'assets/images/services/first_aid_at_home.jpg': AppAssets.serviceFirstAid,
      'assets/images/services/diagnostics.jpg': AppAssets.serviceDiagnostics,
      'assets/images/services/home_care.jpg': AppAssets.serviceHomeCare,
      'assets/images/medical_equipment.png': AppAssets.medicalEquipment,
      'assets/images/doctor_visit_at_home.jpg': AppAssets.doctorVisitPromo,
      'assets/images/physiotherapy_at_home.jpg': AppAssets.physiotherapyPromo,
      'assets/images/ambulance_at_home.jpg': AppAssets.ambulancePromo,
      'assets/images/icu_at_home.jpg': AppAssets.icuPromo,
      'assets/images/free_health_card.jpg': AppAssets.healthCardPromo,
      'assets/images/home/problem_knee_pain.jpg': AppAssets.problemKnee,
      'assets/images/home/problem_back_pain.jpg': AppAssets.problemBack,
      'assets/images/home/problem_shoulder_pain.jpg': AppAssets.problemShoulder,
      'assets/images/home/problem_paralysis.jpg': AppAssets.problemParalysis,
      'assets/images/home/problem_post_surgery.jpg': AppAssets.problemPostSurgery,
      'assets/images/home/problem_elderly_care.jpg': AppAssets.problemElderly,
      'assets/images/physio/problem_hip_pain.jpg': AppAssets.problemHip,
      'assets/images/physio/problem_ankle_pain.jpg': AppAssets.problemAnkle,
      'assets/images/physio/problem_elbow_pain.jpg': AppAssets.problemElbow,
    };
    return map[img] ?? AppAssets.serviceDoctorVisit;
  }
  return img;
}
