import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/models/service_model.dart';
import 'package:dr_jatka_medicare/models/package_model.dart';
import 'package:dr_jatka_medicare/models/banner_model.dart';
import 'package:dr_jatka_medicare/models/city_model.dart';

class HealthcareRepository {
  static final List<CityModel> cities = [
    const CityModel(name: 'Lucknow', state: 'Uttar Pradesh (Headquarters)'),
  ];

  static final List<BannerModel> banners = [
    // 1. Doctor Visit at Home Promo (Original Promotional Image 1: img5.jpeg)
    const BannerModel(
      id: 'banner_doctor_visit_promo',
      title: 'Doctor Visit\nat Home',
      subtitle: 'Experienced Doctors | Home Consultation | Personalized Care',
      tag: 'MBBS & MD AT HOME',
      image: AppAssets.doctorVisitPromo,
      targetServiceId: 'doc_visit_promo',
      buttonText: 'Book Now',
    ),
    // 2. Physiotherapy at Home Promo (Original Promotional Image 2: img4.jpeg)
    const BannerModel(
      id: 'banner_physiotherapy_promo',
      title: 'Physiotherapy\nat Home',
      subtitle: 'Expert Physiotherapists | Convenient Visits | Pain Relief',
      tag: 'MOBILITY & REHABILITATION',
      image: AppAssets.physiotherapyPromo,
      targetServiceId: 'physio_promo',
      buttonText: 'Book Now',
    ),
    // 3. Ambulance at Home Promo
    const BannerModel(
      id: 'banner_ambulance_promo',
      title: 'Ambulance\nat Home',
      subtitle: 'Emergency | Safe Transfer | 24x7 Service',
      tag: '24x7 RAPID RESPONSE',
      image: AppAssets.ambulancePromo,
      targetServiceId: 'amb_promo',
      buttonText: 'Book Now',
    ),
    // 4. ICU at Home Promo
    const BannerModel(
      id: 'banner_icu_promo',
      title: 'ICU\nat Home',
      subtitle: 'Hospital Level Care | Expert Team | Comfort of Home',
      tag: 'CRITICAL CARE AT HOME',
      image: AppAssets.icuPromo,
      targetServiceId: 'icu_promo',
      buttonText: 'Book Now',
    ),
    // 5. Free Health Card Promo
    const BannerModel(
      id: 'banner_health_card_promo',
      title: 'FREE HEALTH CARD',
      subtitle: 'Apna Digital Health Card Free Mein Banayein',
      tag: 'LIFETIME FREE BENEFITS',
      image: AppAssets.healthCardPromo,
      targetServiceId: 'card_promo',
      buttonText: 'Create Free Health Card',
    ),
  ];

  static final List<ServiceModel> services = [
    // 1. Doctor Visit at Home (Row 1 Left)
    ServiceModel(
      id: 'doc_visit_1',
      name: 'Doctor Visit at Home',
      category: 'Doctor Visit',
      shortDescription: 'Senior general physician home consultation with thorough checkup.',
      fullDescription: 'Avoid crowded waiting rooms. Get examined at home by verified MBBS & MD doctors. Thorough health assessment, vital checks, instant digital prescription, and referral coordination right in the comfort of your home.',
      rating: 4.9,
      reviewCount: 8900,
      basePrice: 999,
      originalPrice: 1299,
      unit: 'Visit',
      image: AppAssets.serviceDoctorVisit,
      iconData: Icons.medical_services_rounded,
      duration: '60 mins',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Fever', 'Diabetes', 'Hypertension', 'Chest Congestion', 'General Weakness', 'Geriatric Health'],
      benefits: [
        'Experienced MBBS/MD certified physicians',
        'Detailed 30-45 minute unhurried consultation',
        'Digital prescription and follow-up guidance',
        'Convenient sample pickup ordering if tests needed'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_doc_1',
          title: 'General Physician Home Visit',
          duration: '1 Home Visit',
          price: 999,
          originalPrice: 1299,
          isPopular: true,
          features: ['Complete physical examination', 'Vitals check (BP, Sugar, SpO2)', 'Prescription & medical advice'],
        ),
        const ServicePackage(
          id: 'pkg_doc_spec',
          title: 'Specialist Consultation',
          duration: '1 Specialist Visit',
          price: 1499,
          originalPrice: 1899,
          features: ['Consultation with MD/Specialist', 'Disease management plan', '7 days free chat follow-up'],
        ),
      ],
      relatedServiceIds: ['lab_1', 'physio_1', 'nursing_1', 'amb_normal'],
    ),

    // 2. Physiotherapy at Home (Row 1 Right)
    ServiceModel(
      id: 'physio_1',
      name: 'Physiotherapy at Home',
      category: 'Physiotherapy',
      shortDescription: 'Professional physiotherapists for pain relief, mobility & recovery.',
      fullDescription: 'Dr Jhatka Medicare provides professional home physiotherapy delivered by certified specialists. Comprehensive clinical assessment, manual therapy, pain management modalities, exercise rehabilitation, and posture correction tailored to your recovery goals.',
      rating: 4.8,
      reviewCount: 12450,
      basePrice: 499,
      originalPrice: 699,
      unit: 'Session',
      image: AppAssets.servicePhysiotherapy,
      iconData: Icons.accessibility_new_rounded,
      duration: '60 mins',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Knee Pain', 'Back Pain', 'Arthritis', 'Sciatica', 'Post Surgery Rehab', 'Frozen Shoulder'],
      benefits: [
        'Certified & experienced physiotherapists',
        'State-of-the-art portable electrotherapy modalities',
        'Personalized rehabilitation roadmap for rapid relief',
        'Convenient scheduling with zero hospital travel',
        'Continuous recovery tracking and progress milestones'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_physio_1',
          title: '1 Session Trial',
          duration: 'Single Visit (45-60 min)',
          price: 499,
          originalPrice: 699,
          features: ['Initial physical assessment', 'Pain relief therapy', 'Home exercise plan'],
        ),
        const ServicePackage(
          id: 'pkg_physio_5',
          title: '5 Days Recovery Plan',
          duration: '5 Days Course',
          price: 2299,
          originalPrice: 2999,
          isPopular: true,
          features: ['5 dedicated sessions', 'Manual therapy & IFT/TENS', 'Progress evaluation', 'Save ₹700'],
        ),
        const ServicePackage(
          id: 'pkg_physio_10',
          title: '10 Days Intensive Rehab',
          duration: '10 Days Course',
          price: 4299,
          originalPrice: 5999,
          features: ['10 complete clinical sessions', 'Advanced mobility rehabilitation', 'Dedicated senior therapist', 'Save ₹1,700'],
        ),
      ],
      relatedServiceIds: ['doc_visit_1', 'nursing_1', 'lab_1', 'equip_1'],
    ),

    // 3. ICU at Home (Row 2 Left)
    ServiceModel(
      id: 'icu_home_1',
      name: 'ICU at Home',
      category: 'ICU at Home',
      shortDescription: 'Hospital-level ICU setup with motorized bed, ventilator & 24/7 nursing.',
      fullDescription: 'Comprehensive critical care delivered in the warmth of home. Includes 5-function motorized hospital bed, invasive/non-invasive ventilator, multipara cardiac monitor, oxygen concentrator, suction apparatus, and 24x7 ICU trained nurse backed by intensivist supervision.',
      rating: 4.9,
      reviewCount: 2600,
      basePrice: 1999,
      originalPrice: 2999,
      unit: 'Per Day',
      image: AppAssets.serviceIcu,
      iconData: Icons.monitor_heart_rounded,
      duration: '60 mins',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['ICU at Home', 'Tracheostomy Care', 'Coma Patient Care', 'Post Cardiac Surgery', 'Palliative Care'],
      benefits: [
        'Hospital standard medical equipment installed at home',
        '24x7 certified critical care ICU nurses',
        'Daily senior doctor tele-rounds and plan updates',
        'Reduces hospital-acquired infection (HAI) risks',
        'Substantially more cost-effective than hospital ICU'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_icu_basic',
          title: 'Basic ICU Care',
          duration: 'Per Day Plan',
          price: 1999,
          originalPrice: 2999,
          isPopular: true,
          features: ['Multipara monitor & oxygen setup', 'Clinical assessment & vitals logging', 'Doctor tele-ICU supervision'],
        ),
        const ServicePackage(
          id: 'pkg_icu_critical',
          title: 'Critical Care Setup',
          duration: '24 Hours Plan',
          price: 3499,
          originalPrice: 4499,
          features: ['Motorized hospital bed & cardiac monitor', '12h / 24h ICU trained nurse', 'Emergency equipment backup', 'Daily intensivist visits'],
        ),
        const ServicePackage(
          id: 'pkg_icu_ventilator',
          title: 'Advanced Ventilator ICU Setup',
          duration: '24 Hours Plan with Ventilator',
          price: 4999,
          originalPrice: 6499,
          features: ['Invasive/BiPAP Ventilator', 'Dedicated 24h Critical Care Nurse', 'Suction apparatus & Oxygen', 'Continuous vital monitoring'],
        ),
      ],
      relatedServiceIds: ['nursing_1', 'amb_icu', 'equip_1', 'doc_visit_1'],
    ),

    // 4. Ambulance Service (Row 2 Right)
    ServiceModel(
      id: 'amb_normal',
      name: 'Ambulance Service',
      category: 'Ambulance',
      shortDescription: 'Basic life support ambulance for safe hospital and inter-facility transit.',
      fullDescription: 'Equipped with foldable stretcher, first-aid essentials, emergency medicines, and experienced paramedic driver. Ideal for non-critical transfers, routine admissions, and discharge transit.',
      rating: 4.8,
      reviewCount: 5400,
      basePrice: 1199,
      originalPrice: 1499,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceAmbulance,
      iconData: Icons.airport_shuttle_rounded,
      duration: '24x7',
      isPopular: true,
      isRecommended: false,
      diseaseTags: ['Emergency Transport', 'Hospital Admission', 'Discharge Transfer', 'Routine Checkup'],
      benefits: [
        'Average response time: 15-20 minutes',
        'Certified emergency medical technician (EMT)',
        'GPS tracked live location support',
        'Sanitized & air-conditioned vehicle'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_amb_norm',
          title: 'Base City Transit',
          duration: 'Point-to-point (First 5 km)',
          price: 1199,
          originalPrice: 1499,
          isPopular: true,
          features: ['Up to 5 km included', 'Stretcher support', 'Emergency driver assistance'],
        ),
      ],
      relatedServiceIds: ['amb_oxygen', 'amb_mortuary', 'amb_icu', 'doc_visit_1', 'icu_home_1'],
    ),

    // 5. Free Health Card (Row 3 Left)
    ServiceModel(
      id: 'health_card_1',
      name: 'Free Health Card',
      category: 'Health Card',
      shortDescription: 'Apna Digital Health Card Free Mein Banayein. Lifetime unique patient ID & family card.',
      fullDescription: 'Get your official Dr Jhatka Medicare Digital Health Card completely free. Enjoy lifetime unique Patient ID, emergency medical records access, QR code quick check-in, family members coverage, and priority healthcare dispatch right on your phone.',
      rating: 4.9,
      reviewCount: 18500,
      basePrice: 0,
      originalPrice: 499,
      unit: 'Free Lifetime',
      image: AppAssets.serviceHealthCard,
      iconData: Icons.credit_card_rounded,
      duration: 'Instant',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Digital Health Card', 'Family ID', 'Free Healthcare', 'Lifetime Record', 'QR Health Pass'],
      benefits: [
        '100% Free Lifetime Digital Health Card',
        'Unique Patient ID (DJM-PT-XXXXXX) & Quick QR Code',
        'Add whole family under single health profile',
        'Quick check-in & priority emergency ambulance dispatch',
        'Digitized secure medical records and prescriptions'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_health_card_free',
          title: 'Lifetime Free Health Card',
          duration: 'Valid Lifetime',
          price: 0,
          originalPrice: 499,
          isPopular: true,
          features: ['Unique Patient ID', 'Instant QR Verification', 'Add Unlimited Family Members', 'Free Lifetime Access'],
        ),
      ],
      relatedServiceIds: ['doc_visit_1', 'physio_1', 'lab_1', 'amb_normal'],
    ),

    // 6. Nursing Services (Row 3 Right)
    ServiceModel(
      id: 'nursing_1',
      name: 'Nursing Services',
      category: 'Nursing Care',
      shortDescription: 'Qualified GNM / B.Sc nurses for post-operative, elderly & medication care.',
      fullDescription: 'Trained and registered nursing staff providing professional clinical care at home. Services include IV/IM injections, wound dressing, Foley catheterization, Ryle tube feeding, vitals documentation, and recovery assistance.',
      rating: 4.8,
      reviewCount: 6800,
      basePrice: 1499,
      originalPrice: 1899,
      unit: '12 Hours Shift',
      image: AppAssets.serviceNursing,
      iconData: Icons.person_rounded,
      duration: '45 mins',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Post-Op Recovery', 'Dressing & Injections', 'Bedridden Care', 'Catheter Care', 'Wound Management'],
      benefits: [
        'Registered B.Sc & GNM certified nursing staff',
        'Proper hygiene and sterile aseptic clinical techniques',
        'Punctual shift monitoring and supervisor oversight',
        'Compassionate care tailored to patient comfort'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_nursing_12h',
          title: '12 Hours Day/Night Shift',
          duration: '12 Hours Dedicated Shift',
          price: 1499,
          originalPrice: 1899,
          isPopular: true,
          features: ['IV/IM injections & medications', 'Vitals recording & logging', 'Wound dressing & hygiene care'],
        ),
        const ServicePackage(
          id: 'pkg_nursing_24h',
          title: '24 Hours Residential Nurse',
          duration: '24 Hours Round-the-Clock',
          price: 2499,
          originalPrice: 3199,
          features: ['24/7 dedicated caregiver nurse', 'Round-the-clock vitals monitoring', 'Full feeding & catheter care'],
        ),
      ],
      relatedServiceIds: ['icu_home_1', 'physio_1', 'doc_visit_1', 'home_care_1'],
    ),

    // 7. Oxygen Ambulance
    ServiceModel(
      id: 'amb_oxygen',
      name: 'Oxygen Ambulance',
      category: 'Ambulance',
      shortDescription: 'Emergency transport with continuous oxygen flow and paramedic support.',
      fullDescription: 'Equipped with heavy-duty oxygen cylinders, nasal cannulas, pulse oximeter, emergency trauma kit, and trained medical attendant to maintain oxygen saturation throughout transit.',
      rating: 4.9,
      reviewCount: 4200,
      basePrice: 1699,
      originalPrice: 1999,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceOxygenAmbulance,
      iconData: Icons.emergency_rounded,
      duration: '24x7',
      isPopular: false,
      isRecommended: true,
      diseaseTags: ['Respiratory Distress', 'Asthma', 'COPD', 'Hypoxia', 'Cardiac Emergency'],
      benefits: [
        'Continuous uninterrupted high-flow oxygen supply',
        'Trained paramedic onboard',
        'Vital signs monitoring during transit',
        'Priority emergency route clearance'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_amb_oxy',
          title: 'Oxygen Support Transit',
          duration: 'Point-to-point (First 5 km)',
          price: 1699,
          originalPrice: 1999,
          isPopular: true,
          features: ['Oxygen cylinder setup', 'Pulse oximeter monitoring', 'First 5 km included'],
        ),
      ],
      relatedServiceIds: ['amb_icu', 'amb_mortuary', 'icu_home_1', 'doc_visit_1'],
    ),

    // 8. First Aid at Home
    ServiceModel(
      id: 'first_aid_1',
      name: 'First Aid at Home',
      category: 'First Aid',
      shortDescription: 'Trained first-aid providers for wound dressing, burn management & emergency care.',
      fullDescription: 'Immediate professional wound dressing, minor injury treatment, antiseptic cleaning, and burn care at home.',
      rating: 4.8,
      reviewCount: 3800,
      basePrice: 499,
      originalPrice: 699,
      unit: 'Visit',
      image: AppAssets.serviceFirstAid,
      iconData: Icons.healing_rounded,
      duration: '30 mins',
      isPopular: true,
      isRecommended: false,
      diseaseTags: ['Wound Dressing', 'Minor Burns', 'Bandaging', 'First Aid', 'Injury Care'],
      benefits: [
        'Sterile aseptic dressing materials',
        'Certified first aid responders',
        'Rapid doorstep arrival within 30 minutes',
        'Guidance on wound healing and infection prevention',
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_first_aid_basic',
          title: 'Standard First Aid & Dressing',
          duration: 'Single Visit',
          price: 499,
          originalPrice: 699,
          isPopular: true,
          features: ['Antiseptic cleansing', 'Sterile dressing & bandage', 'Vitals check'],
        ),
      ],
      relatedServiceIds: ['nursing_1', 'doc_visit_1', 'physio_1'],
    ),

    // 9. Diagnostics
    ServiceModel(
      id: 'lab_1',
      name: 'Diagnostics',
      category: 'Diagnostics',
      shortDescription: 'NABL certified home blood collection with 100% digital reports in 12 hours.',
      fullDescription: 'Comprehensive diagnostic blood and urine tests conducted right at home. Trained phlebotomist uses vacuum collection tubes and cold-chain transport to ensure maximum testing accuracy at NABL accredited labs.',
      rating: 4.9,
      reviewCount: 15200,
      basePrice: 499,
      originalPrice: 799,
      unit: 'Test Package',
      image: AppAssets.serviceDiagnostics,
      iconData: Icons.biotech_rounded,
      duration: '60 mins',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Diabetes', 'Thyroid', 'Liver Function', 'Kidney Function', 'Full Body Checkup', 'Lipid Profile'],
      benefits: [
        'NABL accredited high-precision automated labs',
        'Free doorstep sample collection by trained technician',
        'Fast verified digital report delivery on mobile',
        'Doctor report consultation available'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_lab_basic',
          title: 'Essential Health Checkup (42 Tests)',
          duration: 'Report in 12 Hours',
          price: 499,
          originalPrice: 799,
          isPopular: true,
          features: ['Complete Blood Count (CBC)', 'Fasting Blood Sugar (FBS)', 'Lipid Profile', 'Kidney Screening'],
        ),
        const ServicePackage(
          id: 'pkg_lab_full',
          title: 'Comprehensive Health Package (78 Tests)',
          duration: 'Report in 12 Hours',
          price: 999,
          originalPrice: 1599,
          features: ['Thyroid (T3, T4, TSH)', 'Liver Function Tests (LFT)', 'Vitamin D & B12', 'HbA1c Diabetic Screen'],
        ),
      ],
      relatedServiceIds: ['doc_visit_1', 'physio_1', 'nursing_1', 'home_care_1'],
    ),

    // 10. Home Care
    ServiceModel(
      id: 'home_care_1',
      name: 'Home Care',
      category: 'Home Care',
      shortDescription: 'Dedicated compassionate companions for elderly assistance and daily care.',
      fullDescription: 'Loving care for your senior family members. Trained caregivers assist with daily living activities, personal hygiene, walking mobility, medication reminders, and warm emotional companionship.',
      rating: 4.9,
      reviewCount: 4500,
      basePrice: 1199,
      originalPrice: 1599,
      unit: '12 Hours Shift',
      image: AppAssets.serviceHomeCare,
      iconData: Icons.elderly_rounded,
      duration: '24x7 Care',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Elderly Care', 'Dementia Support', 'Mobility Help', 'Daily Companionship', 'Parkinsons'],
      benefits: [
        'Background-verified compassionate attendants',
        'Assistance with walking, bathing and feeding',
        'Timely medication administration reminder',
        'Regular companionship to prevent isolation'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_hc_12h',
          title: '12 Hours Attendant Care',
          duration: '12 Hours Daily',
          price: 1199,
          originalPrice: 1599,
          isPopular: true,
          features: ['Daily living support', 'Medication administration', 'Mobility & exercise assistance'],
        ),
      ],
      relatedServiceIds: ['nursing_1', 'physio_1', 'doc_visit_1', 'lab_1'],
    ),

    // 11. Mortuary Ambulance (Dead Body)
    ServiceModel(
      id: 'amb_mortuary',
      name: 'Mortuary Ambulance (Dead Body)',
      category: 'Ambulance',
      shortDescription: 'Dignified deceased body transfer with freezer box & sanitization.',
      fullDescription: 'Specialized dignified deceased transit service. Features optional stainless steel mortuary freezer box to preserve body integrity, air-conditioned cabin, clean shroud materials, and compassionate trained support staff for both intracity and intercity transfers.',
      rating: 4.8,
      reviewCount: 2100,
      basePrice: 1799,
      originalPrice: 2299,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceAmbulance,
      iconData: Icons.local_shipping_rounded,
      duration: '30 mins',
      isPopular: false,
      isRecommended: false,
      diseaseTags: ['Deceased Transit', 'Mortuary Van', 'Freezer Box Support', 'Intercity Transfer'],
      benefits: [
        'Stainless steel freezer box preservation available',
        '24x7 immediate dispatch with trained handlers',
        'Assistance with transit paperwork & death certification',
        'Clean, sanitized and AC-equipped mortuary vehicle'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_amb_mortuary_base',
          title: 'Standard Mortuary Van',
          duration: 'Trip (up to 5 km)',
          price: 1799,
          originalPrice: 2299,
          isPopular: true,
          features: ['Air-conditioned vehicle', 'Stretcher & respectful handling', 'First 5 km included'],
        ),
        const ServicePackage(
          id: 'pkg_amb_mortuary_freezer',
          title: 'Mortuary Van with Freezer Box',
          duration: 'Trip with Active Freezer Box',
          price: 3199,
          originalPrice: 3999,
          features: ['Stainless steel freezer unit', 'Extended preservation for distance travel', 'Sanitized transfer'],
        ),
      ],
      relatedServiceIds: ['amb_normal', 'amb_oxygen', 'amb_icu'],
    ),

    // 12. ICU / Ventilator Ambulance
    ServiceModel(
      id: 'amb_icu',
      name: 'ICU Ventilator Ambulance',
      category: 'Ambulance',
      shortDescription: 'Mobile ICU with transport ventilator, multipara monitor & doctor.',
      fullDescription: 'The highest standard of pre-hospital emergency care. Features German-engineered transport ventilator, defibrillator, infusion pumps, suction machine, and critical-care trained physician/nurse onboard.',
      rating: 5.0,
      reviewCount: 3100,
      basePrice: 4999,
      originalPrice: 5999,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceOxygenAmbulance,
      iconData: Icons.health_and_safety_rounded,
      duration: '15 mins',
      isPopular: false,
      isRecommended: true,
      diseaseTags: ['Critical Care', 'Ventilator Patient', 'Cardiac Arrest', 'Stroke Transfer', 'ICU Shift'],
      benefits: [
        'Hospital ICU level pre-transit stabilization',
        'Advanced transport ventilator & cardiac defibrillator',
        'Dedicated critical care doctor/nurse accompanying',
        'Emergency siren and direct hospital bed coordination'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_amb_icu',
          title: 'Full Critical Care Transport',
          duration: 'Trip (up to 5 km)',
          price: 4999,
          originalPrice: 5999,
          isPopular: true,
          features: ['Advanced ICU Ventilator', 'Multipara Cardiac Monitor', 'Doctor & Paramedic Onboard', 'Emergency Infusion Pumps'],
        ),
      ],
      relatedServiceIds: ['icu_home_1', 'nursing_1', 'equip_1', 'doc_visit_1'],
    ),

    // 13. Medical Equipment Rental
    ServiceModel(
      id: 'equip_1',
      name: 'Medical Equipment Rental',
      category: 'Medical Equipment',
      shortDescription: 'Sanitized hospital beds, oxygen concentrators & wheelchairs on flexible rent.',
      fullDescription: 'Get top-tier medical equipment at home with hassle-free doorstep delivery and installation. From 5L/10L oxygen concentrators to Fowler hospital beds, BiPAP machines, and suction pumps.',
      rating: 4.8,
      reviewCount: 3400,
      basePrice: 999,
      originalPrice: 1499,
      unit: 'Monthly Starting',
      image: AppAssets.medicalEquipment,
      iconData: Icons.wheelchair_pickup_rounded,
      duration: 'Same Day',
      isPopular: false,
      isRecommended: false,
      diseaseTags: ['Oxygen Support', 'Mobility Assistance', 'Home Rehabilitation', 'Respiratory Support'],
      benefits: [
        'Free home installation and demo by technician',
        '100% sanitized and biomedically certified units',
        '24/7 technical replacement warranty',
        'Flexible weekly and monthly rental options'
      ],
      packages: [
        const ServicePackage(
          id: 'pkg_equip_oxy',
          title: 'Oxygen Concentrator (5L/10L)',
          duration: 'Monthly Rental',
          price: 1999,
          originalPrice: 2499,
          isPopular: true,
          features: ['Continuous high purity oxygen (93%±3%)', 'Free cannula & humidifier bottle', 'Doorstep installation & test run'],
        ),
        const ServicePackage(
          id: 'pkg_equip_bed',
          title: 'Hospital Fowler Bed with Mattress',
          duration: 'Monthly Rental',
          price: 1499,
          originalPrice: 1999,
          features: ['Adjustable backrest & knee elevation', 'Medical waterproof mattress', 'Side safety railings & IV pole'],
        ),
      ],
      relatedServiceIds: ['icu_home_1', 'amb_oxygen', 'nursing_1', 'physio_1'],
    ),
  ];

  static ServiceModel? getServiceById(String id) {
    try {
      return services.firstWhere((s) => s.id == id);
    } catch (_) {
      return null;
    }
  }

  static List<ServiceModel> getRelatedServices(ServiceModel currentService) {
    final related = <ServiceModel>[];
    for (final id in currentService.relatedServiceIds) {
      final s = getServiceById(id);
      if (s != null && !related.contains(s)) {
        related.add(s);
      }
    }
    // If not enough related services, add other popular services
    if (related.length < 3) {
      for (final s in services) {
        if (s.id != currentService.id && !related.contains(s)) {
          related.add(s);
        }
      }
    }
    return related;
  }

  static List<ServiceModel> searchServices(String query) {
    if (query.trim().isEmpty) return services;
    final q = query.toLowerCase().trim();
    return services.where((s) {
      return s.name.toLowerCase().contains(q) ||
          s.category.toLowerCase().contains(q) ||
          s.shortDescription.toLowerCase().contains(q) ||
          s.diseaseTags.any((tag) => tag.toLowerCase().contains(q));
    }).toList();
  }

  // Home Page Real Data Lists
  static const List<HealthProblemItem> healthProblems = [
    HealthProblemItem(
      title: 'Knee Pain',
      image: AppAssets.problemKnee,
      targetServiceId: 'physio_1',
      icon: Icons.accessibility_new_rounded,
    ),
    HealthProblemItem(
      title: 'Back Pain',
      image: AppAssets.problemBack,
      targetServiceId: 'physio_1',
      icon: Icons.airline_seat_recline_normal_rounded,
    ),
    HealthProblemItem(
      title: 'Shoulder Pain',
      image: AppAssets.problemShoulder,
      targetServiceId: 'physio_1',
      icon: Icons.fitness_center_rounded,
    ),
    HealthProblemItem(
      title: 'Paralysis Rehab',
      image: AppAssets.problemParalysis,
      targetServiceId: 'physio_1',
      icon: Icons.psychology_rounded,
    ),
    HealthProblemItem(
      title: 'Post Surgery Care',
      image: AppAssets.problemPostSurgery,
      targetServiceId: 'nursing_1',
      icon: Icons.hotel_rounded,
    ),
    HealthProblemItem(
      title: 'Elderly Care',
      image: AppAssets.problemElderly,
      targetServiceId: 'home_care_1',
      icon: Icons.elderly_rounded,
    ),
  ];

  static const List<HealthCampItem> upcomingCamps = [
    HealthCampItem(
      id: 'camp_1',
      name: 'Free Blood Sugar & Full BP Camp',
      date: 'Sunday, 30 Nov 2026',
      time: '09:00 AM - 02:00 PM',
      location: 'Gomti Nagar Community Hall, Lucknow',
      description: 'Free random blood sugar test, blood pressure monitoring, BMI assessment, and physician tele-consultation for seniors.',
      image: AppAssets.locGomtiNagar,
    ),
    HealthCampItem(
      id: 'camp_2',
      name: 'Senior Citizen Joint & Mobility Camp',
      date: 'Wednesday, 03 Dec 2026',
      time: '10:00 AM - 04:00 PM',
      location: 'Alambagh Health Center, Lucknow',
      description: 'Free clinical joint evaluation, postural screening, and 1-on-1 session with senior physiotherapist.',
      image: AppAssets.locAlambagh,
    ),
  ];

  static const List<PatientReviewItem> patientReviews = [
    PatientReviewItem(
      patientName: 'Rajesh K.',
      review: 'Excellent physiotherapy service at home. Very professional team.',
      rating: 5.0,
      avatar: AppAssets.reviewAvatarRajesh,
      location: 'Gomti Nagar, Lucknow',
    ),
    PatientReviewItem(
      patientName: 'Neha S.',
      review: 'Nursing care at home was very helpful and hygienic. Highly recommended.',
      rating: 5.0,
      avatar: AppAssets.reviewAvatarNeha,
      location: 'Alambagh, Lucknow',
    ),
    PatientReviewItem(
      patientName: 'Rohit M.',
      review: 'Ambulance arrived fast and on-time in Lucknow. Caring team.',
      rating: 5.0,
      avatar: AppAssets.reviewAvatarRohit,
      location: 'Indira Nagar, Lucknow',
    ),
  ];

  static const List<HealthArticleItem> healthArticles = [
    HealthArticleItem(
      id: 'art_1',
      title: 'Knee Pain: Causes, Care & Physiotherapy',
      description: 'Understanding early signs of cartilage wear, knee posture, and rapid recovery exercises.',
      date: '24 Nov 2026',
      image: AppAssets.articleKnee,
    ),
    HealthArticleItem(
      id: 'art_2',
      title: 'Back Pain Relief: Simple Home Exercises',
      description: 'Ergonomic tips and gentle stretching routines to relieve lower spine stiffness.',
      date: '22 Nov 2026',
      image: AppAssets.articleBack,
    ),
    HealthArticleItem(
      id: 'art_3',
      title: 'Why Physiotherapy is Important After Surgery?',
      description: 'How early guided mobilization accelerates safe surgical recovery at home.',
      date: '20 Nov 2026',
      image: AppAssets.articleSurgery,
    ),
  ];

  static const List<ServiceSlotItem> todaySlots = [
    ServiceSlotItem(
      serviceName: 'Doctor Consultation',
      targetServiceId: 'doc_visit_1',
      doctorOrSpecialist: 'Dr. Vivek Srivastava, MD',
      date: 'Today',
      timeSlot: 'Within 45 mins',
      status: 'Available Now',
      image: AppAssets.serviceDoctorVisit,
    ),
    ServiceSlotItem(
      serviceName: 'Physiotherapy Session',
      targetServiceId: 'physio_1',
      doctorOrSpecialist: 'Dr. Rajesh Sharma, BPT',
      date: 'Today',
      timeSlot: '02:00 PM - 03:30 PM',
      status: 'Available Now',
      image: AppAssets.servicePhysiotherapy,
    ),
    ServiceSlotItem(
      serviceName: 'Emergency Ambulance',
      targetServiceId: 'amb_normal',
      doctorOrSpecialist: '24x7 EMT Dispatch Team',
      date: 'Today',
      timeSlot: '15-20 min ETA',
      status: 'Immediate',
      image: AppAssets.serviceAmbulance,
    ),
    ServiceSlotItem(
      serviceName: 'Blood Sample Collection',
      targetServiceId: 'lab_1',
      doctorOrSpecialist: 'NABL Certified Phlebotomist',
      date: 'Today',
      timeSlot: 'Within 60 mins',
      status: 'Available Now',
      image: AppAssets.serviceDiagnostics,
    ),
  ];

  static const List<LucknowLocationItem> lucknowLocations = [
    LucknowLocationItem(name: 'Gomti Nagar', image: AppAssets.locGomtiNagar),
    LucknowLocationItem(name: 'Alambagh', image: AppAssets.locAlambagh),
    LucknowLocationItem(name: 'Telibagh', image: AppAssets.locTelibagh),
    LucknowLocationItem(name: 'Balaganj', image: AppAssets.locBalaganj),
    LucknowLocationItem(name: 'Dubagga', image: AppAssets.locDubagga),
    LucknowLocationItem(name: 'Arjunganj', image: AppAssets.locArjunganj),
  ];
}

class HealthProblemItem {
  final String title;
  final String image;
  final String targetServiceId;
  final IconData icon;

  const HealthProblemItem({
    required this.title,
    required this.image,
    required this.targetServiceId,
    required this.icon,
  });
}

class HealthCampItem {
  final String id;
  final String name;
  final String date;
  final String time;
  final String location;
  final String description;
  final String image;

  const HealthCampItem({
    required this.id,
    required this.name,
    required this.date,
    required this.time,
    required this.location,
    required this.description,
    required this.image,
  });
}

class PatientReviewItem {
  final String patientName;
  final String review;
  final double rating;
  final String avatar;
  final String location;

  const PatientReviewItem({
    required this.patientName,
    required this.review,
    required this.rating,
    required this.avatar,
    required this.location,
  });
}

class HealthArticleItem {
  final String id;
  final String title;
  final String description;
  final String date;
  final String image;

  const HealthArticleItem({
    required this.id,
    required this.title,
    required this.description,
    required this.date,
    required this.image,
  });
}

class ServiceSlotItem {
  final String serviceName;
  final String targetServiceId;
  final String doctorOrSpecialist;
  final String date;
  final String timeSlot;
  final String status;
  final String image;

  const ServiceSlotItem({
    required this.serviceName,
    required this.targetServiceId,
    required this.doctorOrSpecialist,
    required this.date,
    required this.timeSlot,
    required this.status,
    required this.image,
  });
}

class LucknowLocationItem {
  final String name;
  final String image;

  const LucknowLocationItem({
    required this.name,
    required this.image,
  });
}
