import { AppAssets } from '../constants/assets';
import {
  BannerModel,
  CityModel,
  HealthArticleItem,
  HealthCampItem,
  HealthProblemItem,
  LucknowLocationItem,
  PatientReviewItem,
  ServiceModel,
  ServiceSlotItem,
} from '../types/models';

export const HealthcareRepository = {
  cities: [
    { name: 'Lucknow', state: 'Uttar Pradesh (Headquarters)', isAvailable: true, tag: 'Available Now' },
  ] as CityModel[],

  banners: [
    {
      id: 'banner_doctor_visit_promo',
      title: 'Doctor Visit\nat Home',
      subtitle: 'Experienced Doctors | Home Consultation | Personalized Care',
      tag: 'MBBS & MD AT HOME',
      image: AppAssets.doctorVisitPromo,
      targetServiceId: 'doc_visit_promo',
      buttonText: 'Book Now',
    },
    {
      id: 'banner_physiotherapy_promo',
      title: 'Physiotherapy\nat Home',
      subtitle: 'Expert Physiotherapists | Convenient Visits | Pain Relief',
      tag: 'MOBILITY & REHABILITATION',
      image: AppAssets.physiotherapyPromo,
      targetServiceId: 'physio_promo',
      buttonText: 'Book Now',
    },
    {
      id: 'banner_ambulance_promo',
      title: 'Ambulance\nat Home',
      subtitle: 'Emergency | Safe Transfer | 24x7 Service',
      tag: '24x7 RAPID RESPONSE',
      image: AppAssets.ambulancePromo,
      targetServiceId: 'amb_promo',
      buttonText: 'Book Now',
    },
    {
      id: 'banner_icu_promo',
      title: 'ICU\nat Home',
      subtitle: 'Hospital Level Care | Expert Team | Comfort of Home',
      tag: 'CRITICAL CARE AT HOME',
      image: AppAssets.icuPromo,
      targetServiceId: 'icu_promo',
      buttonText: 'Book Now',
    },
    {
      id: 'banner_health_card_promo',
      title: 'FREE HEALTH CARD',
      subtitle: 'Apna Digital Health Card Free Mein Banayein',
      tag: 'LIFETIME FREE BENEFITS',
      image: AppAssets.healthCardPromo,
      targetServiceId: 'card_promo',
      buttonText: 'Create Free Health Card',
    },
  ] as BannerModel[],

  services: [
    // 1. Doctor Visit at Home
    {
      id: 'doc_visit_1',
      name: 'Doctor Visit at Home',
      category: 'Doctor Visit',
      shortDescription: 'Senior general physician home consultation with thorough checkup.',
      fullDescription:
        'Avoid crowded waiting rooms. Get examined at home by verified MBBS & MD doctors. Thorough health assessment, vital checks, instant digital prescription, and referral coordination right in the comfort of your home.',
      rating: 4.9,
      reviewCount: 8900,
      basePrice: 999,
      originalPrice: 1299,
      unit: 'Visit',
      image: AppAssets.serviceDoctorVisit,
      imageKey: 'assets/images/services/doctor_visit_at_home.jpg',
      iconName: 'medical-services',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Fever', 'Diabetes', 'Hypertension', 'Chest Congestion', 'General Weakness', 'Geriatric Health'],
      benefits: [
        'Experienced MBBS/MD certified physicians',
        'Detailed 30-45 minute unhurried consultation',
        'Digital prescription and follow-up guidance',
        'Convenient sample pickup ordering if tests needed',
      ],
      packages: [
        {
          id: 'pkg_doc_1',
          title: 'General Physician Home Visit',
          duration: '1 Home Visit',
          price: 999,
          originalPrice: 1299,
          isPopular: true,
          features: ['Complete physical examination', 'Vitals check (BP, Sugar, SpO2)', 'Prescription & medical advice'],
        },
        {
          id: 'pkg_doc_spec',
          title: 'Specialist Consultation',
          duration: '1 Specialist Visit',
          price: 1499,
          originalPrice: 1899,
          features: ['Consultation with MD/Specialist', 'Disease management plan', '7 days free chat follow-up'],
        },
      ],
      relatedServiceIds: ['lab_1', 'physio_1', 'nursing_1', 'amb_normal'],
    },

    // 2. Physiotherapy at Home
    {
      id: 'physio_1',
      name: 'Physiotherapy at Home',
      category: 'Physiotherapy',
      shortDescription: 'Professional physiotherapists for pain relief, mobility & recovery.',
      fullDescription:
        'Dr Jhatka Medicare provides professional home physiotherapy delivered by certified specialists. Comprehensive clinical assessment, manual therapy, pain management modalities, exercise rehabilitation, and posture correction tailored to your recovery goals.',
      rating: 4.8,
      reviewCount: 12450,
      basePrice: 499,
      originalPrice: 699,
      unit: 'Session',
      image: AppAssets.servicePhysiotherapy,
      imageKey: 'assets/images/services/physiotherapy_at_home.jpg',
      iconName: 'accessibility-new',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Knee Pain', 'Back Pain', 'Arthritis', 'Sciatica', 'Post Surgery Rehab', 'Frozen Shoulder'],
      benefits: [
        'Certified & experienced physiotherapists',
        'State-of-the-art portable electrotherapy modalities',
        'Personalized rehabilitation roadmap for rapid relief',
        'Convenient scheduling with zero hospital travel',
        'Continuous recovery tracking and progress milestones',
      ],
      packages: [
        {
          id: 'pkg_physio_1',
          title: '1 Session Trial',
          duration: 'Single Visit (45-60 min)',
          price: 499,
          originalPrice: 699,
          features: ['Initial physical assessment', 'Pain relief therapy', 'Home exercise plan'],
        },
        {
          id: 'pkg_physio_5',
          title: '5 Days Recovery Plan',
          duration: '5 Days Course',
          price: 2299,
          originalPrice: 2999,
          isPopular: true,
          features: ['5 dedicated sessions', 'Manual therapy & IFT/TENS', 'Progress evaluation', 'Save ₹700'],
        },
        {
          id: 'pkg_physio_10',
          title: '10 Days Intensive Rehab',
          duration: '10 Days Course',
          price: 4299,
          originalPrice: 5999,
          features: ['10 complete clinical sessions', 'Advanced mobility rehabilitation', 'Dedicated senior therapist', 'Save ₹1,700'],
        },
      ],
      relatedServiceIds: ['doc_visit_1', 'nursing_1', 'lab_1', 'equip_1'],
    },

    // 3. ICU at Home
    {
      id: 'icu_home_1',
      name: 'ICU at Home',
      category: 'ICU at Home',
      shortDescription: 'Hospital-level ICU setup with motorized bed, ventilator & 24/7 nursing.',
      fullDescription:
        'Comprehensive critical care delivered in the warmth of home. Includes 5-function motorized hospital bed, invasive/non-invasive ventilator, multipara cardiac monitor, oxygen concentrator, suction apparatus, and 24x7 ICU trained nurse backed by intensivist supervision.',
      rating: 4.9,
      reviewCount: 2600,
      basePrice: 1999,
      originalPrice: 2999,
      unit: 'Per Day',
      image: AppAssets.serviceIcu,
      imageKey: 'assets/images/services/icu_at_home.jpg',
      iconName: 'monitor-heart',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['ICU at Home', 'Tracheostomy Care', 'Coma Patient Care', 'Post Cardiac Surgery', 'Palliative Care'],
      benefits: [
        'Hospital standard medical equipment installed at home',
        '24x7 certified critical care ICU nurses',
        'Daily senior doctor tele-rounds and plan updates',
        'Reduces hospital-acquired infection (HAI) risks',
        'Substantially more cost-effective than hospital ICU',
      ],
      packages: [
        {
          id: 'pkg_icu_basic',
          title: 'Basic ICU Care',
          duration: 'Per Day Plan',
          price: 1999,
          originalPrice: 2999,
          isPopular: true,
          features: ['Multipara monitor & oxygen setup', 'Clinical assessment & vitals logging', 'Doctor tele-ICU supervision'],
        },
        {
          id: 'pkg_icu_critical',
          title: 'Critical Care Setup',
          duration: '24 Hours Plan',
          price: 3499,
          originalPrice: 4499,
          features: ['Motorized hospital bed & cardiac monitor', '12h / 24h ICU trained nurse', 'Emergency equipment backup', 'Daily intensivist visits'],
        },
        {
          id: 'pkg_icu_ventilator',
          title: 'Advanced Ventilator ICU Setup',
          duration: '24 Hours Plan with Ventilator',
          price: 4999,
          originalPrice: 6499,
          features: ['Invasive/BiPAP Ventilator', 'Dedicated 24h Critical Care Nurse', 'Suction apparatus & Oxygen', 'Continuous vital monitoring'],
        },
      ],
      relatedServiceIds: ['nursing_1', 'amb_icu', 'equip_1', 'doc_visit_1'],
    },

    // 4. Ambulance Service
    {
      id: 'amb_normal',
      name: 'Ambulance Service',
      category: 'Ambulance',
      shortDescription: 'Basic life support ambulance for safe hospital and inter-facility transit.',
      fullDescription:
        'Equipped with foldable stretcher, first-aid essentials, emergency medicines, and experienced paramedic driver. Ideal for non-critical transfers, routine admissions, and discharge transit.',
      rating: 4.8,
      reviewCount: 5400,
      basePrice: 1199,
      originalPrice: 1499,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceAmbulance,
      imageKey: 'assets/images/services/ambulance_service.jpg',
      iconName: 'airport-shuttle',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: false,
      diseaseTags: ['Emergency Transport', 'Hospital Admission', 'Discharge Transfer', 'Routine Checkup'],
      benefits: [
        'Average response time: 15-20 minutes',
        'Certified emergency medical technician (EMT)',
        'GPS tracked live location support',
        'Sanitized & air-conditioned vehicle',
      ],
      packages: [
        {
          id: 'pkg_amb_norm',
          title: 'Base City Transit',
          duration: 'Point-to-point (First 5 km)',
          price: 1199,
          originalPrice: 1499,
          isPopular: true,
          features: ['Up to 5 km included', 'Stretcher support', 'Emergency driver assistance'],
        },
      ],
      relatedServiceIds: ['amb_oxygen', 'amb_mortuary', 'amb_icu', 'doc_visit_1', 'icu_home_1'],
    },

    // 5. Free Health Card
    {
      id: 'health_card_1',
      name: 'Free Health Card',
      category: 'Health Card',
      shortDescription: 'Apna Digital Health Card Free Mein Banayein. Lifetime unique patient ID & family card.',
      fullDescription:
        'Get your official Dr Jhatka Medicare Digital Health Card completely free. Enjoy lifetime unique Patient ID, emergency medical records access, QR code quick check-in, family members coverage, and priority healthcare dispatch right on your phone.',
      rating: 4.9,
      reviewCount: 18500,
      basePrice: 0,
      originalPrice: 499,
      unit: 'Free Lifetime',
      image: AppAssets.serviceHealthCard,
      imageKey: 'assets/images/services/free_health_card.jpg',
      iconName: 'badge',
      duration: 'Instant',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Digital Health Card', 'Family ID', 'Free Healthcare', 'Lifetime Record', 'QR Health Pass'],
      benefits: [
        '100% Free Lifetime Digital Health Card',
        'Unique Patient ID (DJM-PT-XXXXXX) & Quick QR Code',
        'Add whole family under single health profile',
        'Quick check-in & priority emergency ambulance dispatch',
        'Digitized secure medical records and prescriptions',
      ],
      packages: [
        {
          id: 'pkg_health_card_free',
          title: 'Lifetime Free Health Card',
          duration: 'Valid Lifetime',
          price: 0,
          originalPrice: 499,
          isPopular: true,
          features: ['Unique Patient ID', 'Instant QR Verification', 'Add Unlimited Family Members', 'Free Lifetime Access'],
        },
      ],
      relatedServiceIds: ['doc_visit_1', 'physio_1', 'lab_1', 'amb_normal'],
    },

    // 6. Nursing Services
    {
      id: 'nursing_1',
      name: 'Nursing Services',
      category: 'Nursing Care',
      shortDescription: 'Qualified GNM / B.Sc nurses for post-operative, elderly & medication care.',
      fullDescription:
        'Trained and registered nursing staff providing professional clinical care at home. Services include IV/IM injections, wound dressing, Foley catheterization, Ryle tube feeding, vitals documentation, and recovery assistance.',
      rating: 4.8,
      reviewCount: 6800,
      basePrice: 1499,
      originalPrice: 1899,
      unit: '12 Hours Shift',
      image: AppAssets.serviceNursing,
      imageKey: 'assets/images/services/nursing_services.jpg',
      iconName: 'health-and-safety',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Post-Op Recovery', 'Dressing & Injections', 'Bedridden Care', 'Catheter Care', 'Wound Management'],
      benefits: [
        'Registered B.Sc & GNM certified nursing staff',
        'Proper hygiene and sterile aseptic clinical techniques',
        'Punctual shift monitoring and supervisor oversight',
        'Compassionate care tailored to patient comfort',
      ],
      packages: [
        {
          id: 'pkg_nursing_12h',
          title: '12 Hours Day/Night Shift',
          duration: '12 Hours Dedicated Shift',
          price: 1499,
          originalPrice: 1899,
          isPopular: true,
          features: ['IV/IM injections & medications', 'Vitals recording & logging', 'Wound dressing & hygiene care'],
        },
        {
          id: 'pkg_nursing_24h',
          title: '24 Hours Residential Nurse',
          duration: '24 Hours Round-the-Clock',
          price: 2499,
          originalPrice: 3199,
          features: ['24/7 dedicated caregiver nurse', 'Round-the-clock vitals monitoring', 'Full feeding & catheter care'],
        },
      ],
      relatedServiceIds: ['icu_home_1', 'physio_1', 'doc_visit_1', 'home_care_1'],
    },

    // 7. Oxygen Ambulance
    {
      id: 'amb_oxygen',
      name: 'Oxygen Ambulance',
      category: 'Ambulance',
      shortDescription: 'Emergency transport with continuous oxygen flow and paramedic support.',
      fullDescription:
        'Equipped with heavy-duty oxygen cylinders, nasal cannulas, pulse oximeter, emergency trauma kit, and trained medical attendant to maintain oxygen saturation throughout transit.',
      rating: 4.9,
      reviewCount: 4200,
      basePrice: 1699,
      originalPrice: 1999,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceOxygenAmbulance,
      imageKey: 'assets/images/services/oxygen_ambulance.jpg',
      iconName: 'emergency',
      duration: '24 Hours',
      isPopular: false,
      isRecommended: true,
      diseaseTags: ['Respiratory Distress', 'Asthma', 'COPD', 'Hypoxia', 'Cardiac Emergency'],
      benefits: [
        'Continuous uninterrupted high-flow oxygen supply',
        'Trained paramedic onboard',
        'Vital signs monitoring during transit',
        'Priority emergency route clearance',
      ],
      packages: [
        {
          id: 'pkg_amb_oxy',
          title: 'Oxygen Support Transit',
          duration: 'Point-to-point (First 5 km)',
          price: 1699,
          originalPrice: 1999,
          isPopular: true,
          features: ['Oxygen cylinder setup', 'Pulse oximeter monitoring', 'First 5 km included'],
        },
      ],
      relatedServiceIds: ['amb_icu', 'amb_mortuary', 'icu_home_1', 'doc_visit_1'],
    },

    // 8. First Aid at Home
    {
      id: 'first_aid_1',
      name: 'First Aid at Home',
      category: 'First Aid',
      shortDescription: 'Trained first-aid providers for wound dressing, burn management & emergency care.',
      fullDescription:
        'Immediate professional wound dressing, minor injury treatment, antiseptic cleaning, and burn care at home.',
      rating: 4.8,
      reviewCount: 3800,
      basePrice: 499,
      originalPrice: 699,
      unit: 'Visit',
      image: AppAssets.serviceFirstAid,
      imageKey: 'assets/images/services/first_aid_at_home.jpg',
      iconName: 'healing',
      duration: '24 Hours',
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
        {
          id: 'pkg_first_aid_basic',
          title: 'Standard First Aid & Dressing',
          duration: 'Single Visit',
          price: 499,
          originalPrice: 699,
          isPopular: true,
          features: ['Antiseptic cleansing', 'Sterile dressing & bandage', 'Vitals check'],
        },
      ],
      relatedServiceIds: ['nursing_1', 'doc_visit_1', 'physio_1'],
    },

    // 9. Diagnostics
    {
      id: 'lab_1',
      name: 'Diagnostics',
      category: 'Diagnostics',
      shortDescription: 'NABL certified home blood collection with 100% digital reports in 12 hours.',
      fullDescription:
        'Comprehensive diagnostic blood and urine tests conducted right at home. Trained phlebotomist uses vacuum collection tubes and cold-chain transport to ensure maximum testing accuracy at NABL accredited labs.',
      rating: 4.9,
      reviewCount: 15200,
      basePrice: 499,
      originalPrice: 799,
      unit: 'Test Package',
      image: AppAssets.serviceDiagnostics,
      imageKey: 'assets/images/services/diagnostics.jpg',
      iconName: 'biotech',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Diabetes', 'Thyroid', 'Liver Function', 'Kidney Function', 'Full Body Checkup', 'Lipid Profile'],
      benefits: [
        'NABL accredited high-precision automated labs',
        'Free doorstep sample collection by trained technician',
        'Fast verified digital report delivery on mobile',
        'Doctor report consultation available',
      ],
      packages: [
        {
          id: 'pkg_lab_basic',
          title: 'Essential Health Checkup (42 Tests)',
          duration: 'Report in 12 Hours',
          price: 499,
          originalPrice: 799,
          isPopular: true,
          features: ['Complete Blood Count (CBC)', 'Fasting Blood Sugar (FBS)', 'Lipid Profile', 'Kidney Screening'],
        },
        {
          id: 'pkg_lab_full',
          title: 'Comprehensive Health Package (78 Tests)',
          duration: 'Report in 12 Hours',
          price: 999,
          originalPrice: 1599,
          features: ['Thyroid (T3, T4, TSH)', 'Liver Function Tests (LFT)', 'Vitamin D & B12', 'HbA1c Diabetic Screen'],
        },
      ],
      relatedServiceIds: ['doc_visit_1', 'physio_1', 'nursing_1', 'home_care_1'],
    },

    // 10. Home Care
    {
      id: 'home_care_1',
      name: 'Home Care',
      category: 'Home Care',
      shortDescription: 'Dedicated compassionate companions for elderly assistance and daily care.',
      fullDescription:
        'Loving care for your senior family members. Trained caregivers assist with daily living activities, personal hygiene, walking mobility, medication reminders, and warm emotional companionship.',
      rating: 4.9,
      reviewCount: 4500,
      basePrice: 1199,
      originalPrice: 1599,
      unit: '12 Hours Shift',
      image: AppAssets.serviceHomeCare,
      imageKey: 'assets/images/services/home_care.jpg',
      iconName: 'elderly',
      duration: '24 Hours',
      isPopular: true,
      isRecommended: true,
      diseaseTags: ['Elderly Care', 'Dementia Support', 'Mobility Help', 'Daily Companionship', 'Parkinsons'],
      benefits: [
        'Background-verified compassionate attendants',
        'Assistance with walking, bathing and feeding',
        'Timely medication administration reminder',
        'Regular companionship to prevent isolation',
      ],
      packages: [
        {
          id: 'pkg_hc_12h',
          title: '12 Hours Attendant Care',
          duration: '12 Hours Daily',
          price: 1199,
          originalPrice: 1599,
          isPopular: true,
          features: ['Daily living support', 'Medication administration', 'Mobility & exercise assistance'],
        },
      ],
      relatedServiceIds: ['nursing_1', 'physio_1', 'doc_visit_1', 'lab_1'],
    },

    // 11. Mortuary Ambulance (Dead Body)
    {
      id: 'amb_mortuary',
      name: 'Mortuary Ambulance (Dead Body)',
      category: 'Ambulance',
      shortDescription: 'Dignified deceased body transfer with freezer box & sanitization.',
      fullDescription:
        'Specialized dignified deceased transit service. Features optional stainless steel mortuary freezer box to preserve body integrity, air-conditioned cabin, clean shroud materials, and compassionate trained support staff for both intracity and intercity transfers.',
      rating: 4.8,
      reviewCount: 2100,
      basePrice: 1799,
      originalPrice: 2299,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceAmbulance,
      imageKey: 'assets/images/services/ambulance_service.jpg',
      iconName: 'local-shipping',
      duration: '24 Hours',
      isPopular: false,
      isRecommended: false,
      diseaseTags: ['Deceased Transit', 'Mortuary Van', 'Freezer Box Support', 'Intercity Transfer'],
      benefits: [
        'Stainless steel freezer box preservation available',
        '24x7 immediate dispatch with trained handlers',
        'Assistance with transit paperwork & death certification',
        'Clean, sanitized and AC-equipped mortuary vehicle',
      ],
      packages: [
        {
          id: 'pkg_amb_mortuary_base',
          title: 'Standard Mortuary Van',
          duration: 'Trip (up to 5 km)',
          price: 1799,
          originalPrice: 2299,
          isPopular: true,
          features: ['Air-conditioned vehicle', 'Stretcher & respectful handling', 'First 5 km included'],
        },
        {
          id: 'pkg_amb_mortuary_freezer',
          title: 'Mortuary Van with Freezer Box',
          duration: 'Trip with Active Freezer Box',
          price: 3199,
          originalPrice: 3999,
          features: ['Stainless steel freezer unit', 'Extended preservation for distance travel', 'Sanitized transfer'],
        },
      ],
      relatedServiceIds: ['amb_normal', 'amb_oxygen', 'amb_icu'],
    },

    // 12. ICU / Ventilator Ambulance
    {
      id: 'amb_icu',
      name: 'ICU Ventilator Ambulance',
      category: 'Ambulance',
      shortDescription: 'Mobile ICU with transport ventilator, multipara monitor & doctor.',
      fullDescription:
        'The highest standard of pre-hospital emergency care. Features German-engineered transport ventilator, defibrillator, infusion pumps, suction machine, and critical-care trained physician/nurse onboard.',
      rating: 5.0,
      reviewCount: 3100,
      basePrice: 4999,
      originalPrice: 5999,
      unit: 'Trip (up to 5 km)',
      image: AppAssets.serviceOxygenAmbulance,
      imageKey: 'assets/images/services/oxygen_ambulance.jpg',
      iconName: 'health-and-safety',
      duration: '24 Hours',
      isPopular: false,
      isRecommended: true,
      diseaseTags: ['Critical Care', 'Ventilator Patient', 'Cardiac Arrest', 'Stroke Transfer', 'ICU Shift'],
      benefits: [
        'Hospital ICU level pre-transit stabilization',
        'Advanced transport ventilator & cardiac defibrillator',
        'Dedicated critical care doctor/nurse accompanying',
        'Emergency siren and direct hospital bed coordination',
      ],
      packages: [
        {
          id: 'pkg_amb_icu',
          title: 'Full Critical Care Transport',
          duration: 'Trip (up to 5 km)',
          price: 4999,
          originalPrice: 5999,
          isPopular: true,
          features: ['Advanced ICU Ventilator', 'Multipara Cardiac Monitor', 'Doctor & Paramedic Onboard', 'Emergency Infusion Pumps'],
        },
      ],
      relatedServiceIds: ['icu_home_1', 'nursing_1', 'equip_1', 'doc_visit_1'],
    },

    // 13. Medical Equipment Rental
    {
      id: 'equip_1',
      name: 'Medical Equipment Rental',
      category: 'Medical Equipment',
      shortDescription: 'Sanitized hospital beds, oxygen concentrators & wheelchairs on flexible rent.',
      fullDescription:
        'Get top-tier medical equipment at home with hassle-free doorstep delivery and installation. From 5L/10L oxygen concentrators to Fowler hospital beds, BiPAP machines, and suction pumps.',
      rating: 4.8,
      reviewCount: 3400,
      basePrice: 999,
      originalPrice: 1499,
      unit: 'Monthly Starting',
      image: AppAssets.medicalEquipment,
      imageKey: 'assets/images/medical_equipment.png',
      iconName: 'wheelchair-pickup',
      duration: '24 Hours',
      isPopular: false,
      isRecommended: false,
      diseaseTags: ['Oxygen Support', 'Mobility Assistance', 'Home Rehabilitation', 'Respiratory Support'],
      benefits: [
        'Free home installation and demo by technician',
        '100% sanitized and biomedically certified units',
        '24/7 technical replacement warranty',
        'Flexible weekly and monthly rental options',
      ],
      packages: [
        {
          id: 'pkg_equip_oxy',
          title: 'Oxygen Concentrator (5L/10L)',
          duration: 'Monthly Rental',
          price: 1999,
          originalPrice: 2499,
          isPopular: true,
          features: ['Continuous high purity oxygen (93%±3%)', 'Free cannula & humidifier bottle', 'Doorstep installation & test run'],
        },
        {
          id: 'pkg_equip_bed',
          title: 'Hospital Fowler Bed with Mattress',
          duration: 'Monthly Rental',
          price: 1499,
          originalPrice: 1999,
          features: ['Adjustable backrest & knee elevation', 'Medical waterproof mattress', 'Side safety railings & IV pole'],
        },
      ],
      relatedServiceIds: ['icu_home_1', 'amb_oxygen', 'nursing_1', 'physio_1'],
    },
  ] as ServiceModel[],

  getServiceById(id: string): ServiceModel | undefined {
    return this.services.find((s) => s.id === id);
  },

  getRelatedServices(currentService: ServiceModel): ServiceModel[] {
    const related: ServiceModel[] = [];
    for (const id of currentService.relatedServiceIds) {
      const s = this.getServiceById(id);
      if (s && !related.some((r) => r.id === s.id)) {
        related.push(s);
      }
    }
    if (related.length < 3) {
      for (const s of this.services) {
        if (s.id !== currentService.id && !related.some((r) => r.id === s.id)) {
          related.push(s);
        }
      }
    }
    return related;
  },

  searchServices(query: string): ServiceModel[] {
    if (!query.trim()) return this.services;
    const q = query.toLowerCase().trim();
    return this.services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.diseaseTags.some((tag) => tag.toLowerCase().includes(q))
    );
  },

  healthProblems: [
    { title: 'Knee Pain', image: AppAssets.problemKnee, targetServiceId: 'physio_1', iconName: 'accessibility-new' },
    { title: 'Back Pain', image: AppAssets.problemBack, targetServiceId: 'physio_1', iconName: 'airline-seat-recline-normal' },
    { title: 'Shoulder Pain', image: AppAssets.problemShoulder, targetServiceId: 'physio_1', iconName: 'fitness-center' },
    { title: 'Paralysis Rehab', image: AppAssets.problemParalysis, targetServiceId: 'physio_1', iconName: 'psychology' },
    { title: 'Post Surgery Care', image: AppAssets.problemPostSurgery, targetServiceId: 'nursing_1', iconName: 'hotel' },
    { title: 'Elderly Care', image: AppAssets.problemElderly, targetServiceId: 'home_care_1', iconName: 'elderly' },
  ] as HealthProblemItem[],

  upcomingCamps: [
    {
      id: 'camp_1',
      name: 'Free Blood Sugar & Full BP Camp',
      date: 'Sunday, 30 Nov 2026',
      time: '09:00 AM - 02:00 PM',
      location: 'Gomti Nagar Community Hall, Lucknow',
      description: 'Free random blood sugar test, blood pressure monitoring, BMI assessment, and physician tele-consultation for seniors.',
      image: AppAssets.locGomtiNagar,
    },
    {
      id: 'camp_2',
      name: 'Senior Citizen Joint & Mobility Camp',
      date: 'Wednesday, 03 Dec 2026',
      time: '10:00 AM - 04:00 PM',
      location: 'Alambagh Health Center, Lucknow',
      description: 'Free clinical joint evaluation, postural screening, and 1-on-1 session with senior physiotherapist.',
      image: AppAssets.locAlambagh,
    },
  ] as HealthCampItem[],

  patientReviews: [
    {
      id: 'website-ambulance-rajesh',
      patientName: 'Rajesh Kumar',
      review: 'Very fast service! Ambulance arrived within 15 minutes. The staff was very professional and handled the emergency perfectly. Thanks to the team for the quick response.',
      service: 'Ambulance Service',
      location: 'Gomti Nagar, Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-physio-rahul',
      patientName: 'Rahul S.',
      review: "Very professional. My father's knee pain improved significantly.",
      service: 'Physiotherapy',
      location: 'Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-physio-meera',
      patientName: 'Meera K.',
      review: 'Excellent post-surgery rehab at home. Guided me perfectly.',
      service: 'Physiotherapy',
      location: 'Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-physio-vikas',
      patientName: 'Vikas T.',
      review: 'Highly recommended for frozen shoulder. Transparent pricing.',
      service: 'Physiotherapy',
      location: 'Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-doctor-pooja',
      patientName: 'Pooja M.',
      review: 'The doctor arrived within 40 minutes. Very professional.',
      service: 'Doctor Visit at Home',
      location: 'Gomti Nagar, Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-doctor-ravi',
      patientName: 'Ravi K.',
      review: 'Excellent service! Booked a priority visit for my father.',
      service: 'Doctor Visit at Home',
      location: 'Aliganj, Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-doctor-suman',
      patientName: 'Suman S.',
      review: 'I was too sick to get out of bed. The home visit was a lifesaver.',
      service: 'Doctor Visit at Home',
      location: 'Indira Nagar, Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-lab-neha',
      patientName: 'Neha Singh',
      review: 'Excellent service! Sample collected on time and reports received quickly on WhatsApp.',
      service: 'Lab Tests',
      location: 'Gomti Nagar, Lucknow',
      source: 'google',
      verified: true,
    },
    {
      id: 'website-equipment-rajesh',
      patientName: 'Rajesh Kumar',
      review: 'Rented an oxygen concentrator. The machine was new and the setup was very professional.',
      service: 'Medical Equipment Rental',
      location: 'Indira Nagar, Lucknow',
      source: 'google',
      verified: true,
    },
  ] as PatientReviewItem[],

  healthArticles: [
    {
      id: 'art_1',
      title: 'Knee Pain: Causes, Care & Physiotherapy',
      description: 'Understanding early signs of cartilage wear, knee posture, and rapid recovery exercises.',
      date: '24 Nov 2026',
      image: AppAssets.articleKnee,
    },
    {
      id: 'art_2',
      title: 'Back Pain Relief: Simple Home Exercises',
      description: 'Ergonomic tips and gentle stretching routines to relieve lower spine stiffness.',
      date: '22 Nov 2026',
      image: AppAssets.articleBack,
    },
    {
      id: 'art_3',
      title: 'Why Physiotherapy is Important After Surgery?',
      description: 'How early guided mobilization accelerates safe surgical recovery at home.',
      date: '20 Nov 2026',
      image: AppAssets.articleSurgery,
    },
  ] as HealthArticleItem[],

  todaySlots: [
    {
      serviceName: 'Doctor Consultation',
      targetServiceId: 'doc_visit_1',
      doctorOrSpecialist: 'Dr. Vivek Srivastava, MD',
      date: 'Today',
      timeSlot: 'Within 45 mins',
      status: 'Available Now',
      image: AppAssets.serviceDoctorVisit,
    },
    {
      serviceName: 'Physiotherapy Session',
      targetServiceId: 'physio_1',
      doctorOrSpecialist: 'Dr. Rajesh Sharma, BPT',
      date: 'Today',
      timeSlot: '02:00 PM - 03:30 PM',
      status: 'Available Now',
      image: AppAssets.servicePhysiotherapy,
    },
    {
      serviceName: 'Emergency Ambulance',
      targetServiceId: 'amb_normal',
      doctorOrSpecialist: '24x7 EMT Dispatch Team',
      date: 'Today',
      timeSlot: '15-20 min ETA',
      status: 'Immediate',
      image: AppAssets.serviceAmbulance,
    },
    {
      serviceName: 'Blood Sample Collection',
      targetServiceId: 'lab_1',
      doctorOrSpecialist: 'NABL Certified Phlebotomist',
      date: 'Today',
      timeSlot: 'Within 60 mins',
      status: 'Available Now',
      image: AppAssets.serviceDiagnostics,
    },
  ] as ServiceSlotItem[],

  lucknowLocations: [
    { name: 'Gomti Nagar', image: AppAssets.locGomtiNagar },
    { name: 'Alambagh', image: AppAssets.locAlambagh },
    { name: 'Telibagh', image: AppAssets.locTelibagh },
    { name: 'Balaganj', image: AppAssets.locBalaganj },
    { name: 'Dubagga', image: AppAssets.locDubagga },
    { name: 'Arjunganj', image: AppAssets.locArjunganj },
  ] as LucknowLocationItem[],
};
