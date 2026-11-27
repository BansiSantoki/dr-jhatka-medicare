import 'package:flutter/material.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';

class PhysioPackage {
  final String id;
  final String title;
  final int sessionsCount;
  final double price;
  final double? originalPrice;
  final String? badge;
  final String description;

  const PhysioPackage({
    required this.id,
    required this.title,
    required this.sessionsCount,
    required this.price,
    this.originalPrice,
    this.badge,
    required this.description,
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'sessionsCount': sessionsCount,
    'price': price,
    'originalPrice': originalPrice,
    'badge': badge,
    'description': description,
  };

  factory PhysioPackage.fromJson(Map<String, dynamic> json) => PhysioPackage(
    id: json['id'] as String,
    title: json['title'] as String,
    sessionsCount: json['sessionsCount'] as int,
    price: (json['price'] as num).toDouble(),
    originalPrice: (json['originalPrice'] as num?)?.toDouble(),
    badge: json['badge'] as String?,
    description: json['description'] as String,
  );
}

class PhysioProblem {
  final String id;
  final String departmentId;
  final String name;
  final String hindiName;
  final String image;
  final double rating;
  final int reviewsCount;
  final String bookingsCount;
  final String shortDescription;
  final String overview;
  final List<String> details;
  final List<String> included;
  final List<Map<String, String>> faqs;
  final List<String> relatedProblemIds;

  const PhysioProblem({
    required this.id,
    required this.departmentId,
    required this.name,
    required this.hindiName,
    required this.image,
    this.rating = 4.9,
    this.reviewsCount = 482,
    this.bookingsCount = '1,280+ Bookings',
    required this.shortDescription,
    required this.overview,
    required this.details,
    required this.included,
    required this.faqs,
    this.relatedProblemIds = const [],
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'departmentId': departmentId,
    'name': name,
    'hindiName': hindiName,
    'image': image,
    'rating': rating,
    'reviewsCount': reviewsCount,
    'bookingsCount': bookingsCount,
    'shortDescription': shortDescription,
    'overview': overview,
    'details': details,
    'included': included,
    'faqs': faqs,
    'relatedProblemIds': relatedProblemIds,
  };
}

class PhysioDepartment {
  final String id;
  final String name;
  final String hindiName;
  final IconData icon;
  final String description;
  final List<PhysioProblem> problems;

  const PhysioDepartment({
    required this.id,
    required this.name,
    required this.hindiName,
    required this.icon,
    required this.description,
    required this.problems,
  });
}

class PhysiotherapyData {
  static const List<PhysioPackage> standardPackages = [
    PhysioPackage(
      id: 'pkg_1_session',
      title: '1 Session',
      sessionsCount: 1,
      price: 499,
      originalPrice: 699,
      badge: null,
      description: 'Comprehensive physical assessment, acute pain relief modality, and customized home exercise program.',
    ),
    PhysioPackage(
      id: 'pkg_7_days',
      title: '7 Days (7 Sessions)',
      sessionsCount: 7,
      price: 2999,
      originalPrice: 3499,
      badge: 'Save 14%',
      description: 'Daily structured therapy to reduce inflammation, relieve muscle spasms, and restore fundamental joint range.',
    ),
    PhysioPackage(
      id: 'pkg_15_days',
      title: '15 Days (15 Sessions)',
      sessionsCount: 15,
      price: 5499,
      originalPrice: 7499,
      badge: 'Most Popular',
      description: 'Complete intensive rehabilitation plan for chronic stiffness, post-operative recovery, and strength building.',
    ),
    PhysioPackage(
      id: 'pkg_30_days',
      title: '30 Days (30 Sessions)',
      sessionsCount: 30,
      price: 9999,
      originalPrice: 14999,
      badge: 'Best Value',
      description: 'Comprehensive functional recovery, neuro-muscular re-education, gait balance, and lifelong mobility maintenance.',
    ),
  ];

  static double calculateCustomPrice(int sessions) {
    if (sessions <= 1) return 499;
    if (sessions <= 6) return sessions * 450.0;
    if (sessions <= 14) return sessions * 410.0;
    if (sessions <= 29) return sessions * 366.0;
    return sessions * 333.0; // 30+ sessions
  }

  static final List<PhysioDepartment> departments = [
    PhysioDepartment(
      id: 'orthopedic',
      name: 'Orthopedic',
      hindiName: 'हड्डी व जोड़',
      icon: Icons.accessibility_new_rounded,
      description: 'Joint pain, spine disorders, arthritis, and musculoskeletal stiffness.',
      problems: [
        PhysioProblem(
          id: 'knee_pain',
          departmentId: 'orthopedic',
          name: 'Knee Pain',
          hindiName: 'घुटने का दर्द',
          image: AppAssets.problemKnee,
          rating: 4.9,
          reviewsCount: 482,
          bookingsCount: '1,280+ Bookings',
          shortDescription: 'घुटने के दर्द, जकड़न और चलने में कठिनाई को कम करने के लिए विशेष फिजियोथेरेपी सेवा।',
          overview: 'Specialized home rehabilitation for knee osteoarthritis, cartilage wear, meniscus strain, and patellofemoral pain syndrome. Our certified physical therapists deliver targeted mobilization, quad strengthening, and electrotherapy modalities.',
          details: [
            'Assessment of knee joint range of motion (ROM) and ligament integrity.',
            'Application of IFT / TENS electrotherapy for rapid pain relief.',
            'Quadriceps and hamstring progressive isometric and isotonic exercises.',
            'Gait correction, patellar glide mobilization, and joint decompression.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'How soon can I expect relief from knee pain?',
              'answer': 'Most patients experience noticeable pain relief and reduced morning stiffness within the first 3 to 5 sessions with consistent daily exercises.',
            },
            {
              'question': 'Do I need a doctor prescription before starting?',
              'answer': 'While a doctor prescription or X-ray is helpful, our certified physiotherapists perform an initial physical assessment at your home before beginning.',
            },
            {
              'question': 'What equipment does the physiotherapist bring?',
              'answer': 'Our therapist brings portable certified medical modalities including digital IFT/TENS machines, resistance bands, hot/cold therapy, and measuring tools.',
            },
          ],
          relatedProblemIds: ['hip_pain', 'ankle_pain', 'elbow_pain', 'shoulder_pain'],
        ),
        PhysioProblem(
          id: 'shoulder_pain',
          departmentId: 'orthopedic',
          name: 'Shoulder Pain',
          hindiName: 'कंधे का दर्द',
          image: AppAssets.problemShoulder,
          rating: 4.8,
          reviewsCount: 310,
          bookingsCount: '920+ Bookings',
          shortDescription: 'कंधे की जकड़न, फ्रोजन शोल्डर और हाथ उठाने में दर्द का प्रभावी उपचार।',
          overview: 'Advanced therapy for Frozen Shoulder (Adhesive Capsulitis), Rotator Cuff Tendonitis, and Impingement. Focused on restoring overhead reach and eliminating night pain.',
          details: [
            'Capsular stretching and gentle glenohumeral joint mobilization.',
            'Scapular stabilization exercises and rotator cuff strengthening.',
            'Deep tissue ultrasound or heat therapy for muscle relaxation.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Can physiotherapy cure frozen shoulder?',
              'answer': 'Yes! Guided stretching and mobilization significantly accelerate recovery and restore full range of motion without surgery in over 90% of cases.',
            },
          ],
          relatedProblemIds: ['neck_pain', 'elbow_pain', 'back_pain', 'knee_pain'],
        ),
        PhysioProblem(
          id: 'back_pain',
          departmentId: 'orthopedic',
          name: 'Back Pain',
          hindiName: 'कमर का दर्द',
          image: AppAssets.problemBack,
          rating: 4.8,
          reviewsCount: 540,
          bookingsCount: '1,650+ Bookings',
          shortDescription: 'कमर के गंभीर दर्द, डिस्क और नसों के दबाव से राहत के लिए विशेष व्यायाम।',
          overview: 'Comprehensive lumbar spine therapy for disc bulge, sciatica, postural strain, and facet joint arthritis. Restores spine flexibility and core stability.',
          details: [
            'McKenzie mechanical spine assessment and direction preference testing.',
            'Core musculature strengthening and lumbar stabilization.',
            'Nerve flossing and lumbar traction modalities.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Is bed rest recommended for back pain?',
              'answer': 'Medical guidelines advise against prolonged bed rest. Gentle, guided physical therapy and active movement promote faster healing and prevent chronic weakness.',
            },
          ],
          relatedProblemIds: ['hip_pain', 'knee_pain', 'neck_pain', 'ankle_pain'],
        ),
        PhysioProblem(
          id: 'hip_pain',
          departmentId: 'orthopedic',
          name: 'Hip Pain',
          hindiName: 'कूल्हे का दर्द',
          image: AppAssets.problemHip,
          rating: 4.7,
          reviewsCount: 190,
          bookingsCount: '540+ Bookings',
          shortDescription: 'कूल्हे के जोड़ में दर्द, उठने-बैठने में परेशानी और जकड़न का समाधान।',
          overview: 'Targeted therapy for hip bursitis, labral irritation, osteoarthritis, and pelvic girdle stiffness to restore pain-free walking.',
          details: [
            'Gluteal strengthening and pelvic alignment.',
            'Hip joint distraction and soft tissue release.',
            'Weight-bearing and balance restoration.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Can hip exercises prevent surgery?',
              'answer': 'Early conservative physiotherapy strengthens surrounding stabilizing muscles, easing joint compression and delaying or preventing surgery.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'back_pain', 'ankle_pain', 'shoulder_pain'],
        ),
        PhysioProblem(
          id: 'ankle_pain',
          departmentId: 'orthopedic',
          name: 'Ankle Pain',
          hindiName: 'टखने का दर्द',
          image: AppAssets.problemAnkle,
          rating: 4.8,
          reviewsCount: 160,
          bookingsCount: '410+ Bookings',
          shortDescription: 'टखने में मोच, सूजन और चलने पर चुभने वाले दर्द की फिजियोथेरेपी।',
          overview: 'Rehabilitation for recurrent ankle sprains, Achilles tendinitis, plantar fasciitis, and post-cast mobility restoration.',
          details: [
            'Proprioception and wobble board balance training.',
            'Calf and Achilles tendon eccentric loading protocols.',
            'Therapeutic ultrasound for swelling and inflammation.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'When can I resume normal walking after an ankle sprain?',
              'answer': 'With progressive loading under physiotherapist guidance, most patients walk comfortably within 7 to 10 days.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'hip_pain', 'elbow_pain', 'back_pain'],
        ),
        PhysioProblem(
          id: 'elbow_pain',
          departmentId: 'orthopedic',
          name: 'Elbow Pain',
          hindiName: 'कोहनी का दर्द',
          image: AppAssets.problemElbow,
          rating: 4.7,
          reviewsCount: 145,
          bookingsCount: '380+ Bookings',
          shortDescription: 'टेनिस एल्बो, गोल्फर एल्बो और वजन उठाने में कोहनी के दर्द का इलाज।',
          overview: 'Effective treatment for lateral and medial epicondylitis, repetitive strain injury, and forearm muscle tightness.',
          details: [
            'Deep cross-friction massage and trigger point therapy.',
            'Forearm extensor and flexor isometric strengthening.',
            'Ergonomic wrist brace and work posture guidance.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'What causes tennis elbow?',
              'answer': 'Repetitive wrist and forearm motions strain the extensor tendons. Physiotherapy relieves tendon tension and accelerates natural regeneration.',
            },
          ],
          relatedProblemIds: ['shoulder_pain', 'neck_pain', 'knee_pain', 'ankle_pain'],
        ),
        PhysioProblem(
          id: 'neck_pain',
          departmentId: 'orthopedic',
          name: 'Neck Pain & Cervical',
          hindiName: 'गर्दन का दर्द (सर्वाइकल)',
          image: AppAssets.problemBack,
          rating: 4.9,
          reviewsCount: 420,
          bookingsCount: '1,120+ Bookings',
          shortDescription: 'सर्वाइकल स्पोंडिलाइटिस, गर्दन में अकड़न और सिरदर्द से तुरंत आराम।',
          overview: 'Specialized cervical spine care for tech neck, cervical spondylosis, radiating arm numbness, and trapezius spasms.',
          details: [
            'Cervical traction and gentle facet joint mobilization.',
            'Deep neck flexor and postural scapular retractor training.',
            'Ergonomic pillow and screen height guidance.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Can cervical physiotherapy relieve dizziness and headaches?',
              'answer': 'Yes, relieving upper cervical muscle spasms and improving blood circulation significantly reduces cervicogenic headaches and lightheadedness.',
            },
          ],
          relatedProblemIds: ['shoulder_pain', 'back_pain', 'elbow_pain', 'knee_pain'],
        ),
      ],
    ),
    PhysioDepartment(
      id: 'neurological',
      name: 'Neurological',
      hindiName: 'नर्व संबंधी',
      icon: Icons.psychology_rounded,
      description: 'Stroke, paralysis, sciatica, Parkinson’s, and neuropathy rehabilitation.',
      problems: [
        PhysioProblem(
          id: 'stroke_paralysis',
          departmentId: 'neurological',
          name: 'Stroke / Paralysis Rehab',
          hindiName: 'लकवा व स्ट्रोक पुनर्वास',
          image: AppAssets.problemParalysis,
          rating: 4.9,
          reviewsCount: 380,
          bookingsCount: '890+ Bookings',
          shortDescription: 'लकवा के बाद हाथ-पैर में गतिशीलता और स्वावलंबन वापस लाने की न्यूरो थेरेपी।',
          overview: 'Intensive neuro-developmental therapy (NDT) and Bobath technique to retrain the brain, regain limb movement, and restore independent mobility after stroke.',
          details: [
            'Neuro-muscular facilitation and spasticity management.',
            'Bed mobility, rolling, sitting balance, and standing transfer training.',
            'Gait training with therapist safety harness and assistive devices.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'When should physiotherapy begin after a stroke?',
              'answer': 'Therapy should begin as early as the patient is medically stable (typically within 48-72 hours) for maximum neuroplastic brain recovery.',
            },
          ],
          relatedProblemIds: ['back_pain', 'knee_pain', 'hip_pain', 'shoulder_pain'],
        ),
        PhysioProblem(
          id: 'sciatica_nerve',
          departmentId: 'neurological',
          name: 'Sciatica & Nerve Compression',
          hindiName: 'साइटिका (नसों का खिंचाव)',
          image: AppAssets.problemBack,
          rating: 4.8,
          reviewsCount: 410,
          bookingsCount: '1,340+ Bookings',
          shortDescription: 'कमर से पैर तक जाने वाले तेज दर्द, झनझनाहट और सुन्नपन का इलाज।',
          overview: 'Decompressive nerve mobilization and mechanical spine therapy to relieve sciatica pain radiating from lower back down the thigh and leg.',
          details: [
            'Nerve glide neurodynamic exercises.',
            'Lumbar facet joint decompression and directional movement.',
            'Pelvic leveling and piriformis stretch release.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'How does nerve flossing help sciatica?',
              'answer': 'Nerve flossing gently mobilizes the trapped sciatic nerve through its soft tissue tunnel, reducing friction and soothing shooting pain.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'back_pain', 'hip_pain', 'ankle_pain'],
        ),
      ],
    ),
    PhysioDepartment(
      id: 'sports_injury',
      name: 'Sports Injury',
      hindiName: 'खेल चोट',
      icon: Icons.fitness_center_rounded,
      description: 'Ligament sprain, muscle tear, tendonitis, and athletic conditioning.',
      problems: [
        PhysioProblem(
          id: 'ligament_acl',
          departmentId: 'sports_injury',
          name: 'Ligament Tear / ACL Rehab',
          hindiName: 'लिगामेंट चोट व एसीएल केयर',
          image: AppAssets.problemKnee,
          rating: 4.9,
          reviewsCount: 220,
          bookingsCount: '520+ Bookings',
          shortDescription: 'घुटने के लिगामेंट (ACL/PCL/MCL) खिंचाव और रिकवरी के लिए विशेष प्रोटोकॉल।',
          overview: 'Structured sports medicine rehabilitation for cruciate ligament sprains, post-arthroscopy conditioning, and safe return to active sports.',
          details: [
            'Swelling control with cryotherapy and lymphatic drainage.',
            'Quadriceps reactivation and hamstring isometric-to-eccentric progression.',
            'Agility drills, plyometrics, and return-to-sport testing.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Can partial ACL tears heal without surgery?',
              'answer': 'Many Grade 1 and 2 partial tears stabilize and heal effectively with dedicated muscle strengthening and neuromuscular balance training.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'ankle_pain', 'hip_pain', 'shoulder_pain'],
        ),
        PhysioProblem(
          id: 'muscle_sprain',
          departmentId: 'sports_injury',
          name: 'Muscle Sprain & Strain',
          hindiName: 'मांसपेशियों का खिंचाव व मोच',
          image: AppAssets.problemBack,
          rating: 4.8,
          reviewsCount: 290,
          bookingsCount: '680+ Bookings',
          shortDescription: 'अचानक खिंचाव, खेलकूद या जिम में लगी मांसपेशियों की चोट का तुरंत इलाज।',
          overview: 'Rapid recovery therapy using modern modalities and myofascial release to restore elastic muscle fibers and eliminate spasms.',
          details: [
            'Targeted ultrasound and therapeutic heat modality.',
            'Dynamic functional stretching and progressive loading.',
            'Injury prevention education and warm-up routine design.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'When should I apply ice vs heat?',
              'answer': 'Ice is ideal in the first 48 hours for acute swelling. Heat is beneficial afterward to relax tight muscles and promote nutrient blood flow.',
            },
          ],
          relatedProblemIds: ['shoulder_pain', 'knee_pain', 'elbow_pain', 'ankle_pain'],
        ),
      ],
    ),
    PhysioDepartment(
      id: 'womens_health',
      name: "Women's Health",
      hindiName: 'महिला स्वास्थ्य',
      icon: Icons.pregnant_woman_rounded,
      description: 'Postnatal recovery, pelvic floor wellness, osteoporosis, and back care.',
      problems: [
        PhysioProblem(
          id: 'postnatal_rehab',
          departmentId: 'womens_health',
          name: 'Postnatal Rehab & Core',
          hindiName: 'प्रसवोत्तर देखभाल व रिकवरी',
          image: AppAssets.problemBack,
          rating: 4.9,
          reviewsCount: 180,
          bookingsCount: '450+ Bookings',
          shortDescription: 'डिलीवरी के बाद कमर दर्द, पेट की मांसपेशियों की मजबूती और रिकवरी।',
          overview: 'Safe, compassionate home care for post-pregnancy backache, Diastasis Recti (abdominal muscle separation), and maternal posture restoration.',
          details: [
            'Gentle transverse abdominis activation and pelvic alignment.',
            'Safe ergonomic baby-holding and nursing posture coaching.',
            'Pelvic floor re-education and core revitalization.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'When can I start postnatal exercises after C-section or normal delivery?',
              'answer': 'Gentle breathing and pelvic floor activation can start within 2-3 weeks, with progressive core strengthening after doctor clearance at 6 weeks.',
            },
          ],
          relatedProblemIds: ['back_pain', 'knee_pain', 'hip_pain', 'shoulder_pain'],
        ),
      ],
    ),
    PhysioDepartment(
      id: 'geriatric',
      name: 'Geriatric',
      hindiName: 'बुजुर्ग देखभाल',
      icon: Icons.elderly_rounded,
      description: 'Senior mobility, fall prevention, balance training, and arthritis care.',
      problems: [
        PhysioProblem(
          id: 'elderly_balance',
          departmentId: 'geriatric',
          name: 'Balance & Fall Prevention',
          hindiName: 'संतुलन और चलना (बुजुर्ग)',
          image: AppAssets.problemElderly,
          rating: 4.9,
          reviewsCount: 390,
          bookingsCount: '880+ Bookings',
          shortDescription: 'बुजुर्गों के चलने में संतुलन, कमजोरी और गिरने के डर को दूर करने की थेरेपी।',
          overview: 'Specialized senior physical therapy to strengthen leg muscles, improve vestibular balance, correct posture, and build confidence to walk safely.',
          details: [
            'Berg Balance Scale functional assessment.',
            'Lower extremity strengthening with sit-to-stand repetitions.',
            'Home safety audit (eliminating trip hazards and advising grab rails).',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'Can elderly patients with severe weakness exercise at home?',
              'answer': 'Absolutely. Our therapists customize every movement to the patient’s current ability, starting with safe bed or chair exercises.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'back_pain', 'hip_pain', 'ankle_pain'],
        ),
      ],
    ),
    PhysioDepartment(
      id: 'post_surgical',
      name: 'Post-Surgical',
      hindiName: 'सर्जरी के बाद',
      icon: Icons.healing_rounded,
      description: 'Rehabilitation following Knee Replacement, Spine Surgery, and Fractures.',
      problems: [
        PhysioProblem(
          id: 'tkr_rehab',
          departmentId: 'post_surgical',
          name: 'Total Knee Replacement (TKR)',
          hindiName: 'घुटना प्रत्यारोपण (TKR) रिकवरी',
          image: AppAssets.problemPostSurgery,
          rating: 4.9,
          reviewsCount: 470,
          bookingsCount: '1,020+ Bookings',
          shortDescription: 'घुटना बदलने के बाद बिना दर्द चलने, मुड़ने और सीढ़ियां चढ़ने की संपूर्ण थेरेपी।',
          overview: 'Doctor-guided post-arthroplasty home protocol to achieve 110°+ knee flexion, full straight extension, swelling control, and safe walking without a walker.',
          details: [
            'Early scar mobilization and passive-to-active knee bending.',
            'Quadriceps lag reduction and continuous passive motion guidance.',
            'Walker to elbow crutch, then independent walking progression.',
          ],
          included: [
            'Pain & mobility assessment',
            'Personalized exercise plan',
            'Strengthening & flexibility',
            'Progress monitoring',
          ],
          faqs: [
            {
              'question': 'How many days of physiotherapy are needed after TKR surgery?',
              'answer': 'Most orthopedic surgeons recommend 15 to 30 continuous daily sessions for optimal range of motion, muscle strength, and independent walking.',
            },
          ],
          relatedProblemIds: ['knee_pain', 'hip_pain', 'back_pain', 'ankle_pain'],
        ),
      ],
    ),
  ];

  static PhysioDepartment? getDepartmentById(String id) {
    try {
      return departments.firstWhere((d) => d.id == id);
    } catch (_) {
      return departments.first;
    }
  }

  static PhysioProblem? getProblemById(String id) {
    for (final dept in departments) {
      for (final prob in dept.problems) {
        if (prob.id == id) return prob;
      }
    }
    return departments.first.problems.first;
  }
}
