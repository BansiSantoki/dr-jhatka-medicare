class HealthCardFamilyMember {
  final String id;
  final String name;
  final String relation; // Spouse, Child, Parent, Sibling, Other
  final int age;
  final String gender;
  final String bloodGroup;

  const HealthCardFamilyMember({
    required this.id,
    required this.name,
    required this.relation,
    required this.age,
    required this.gender,
    this.bloodGroup = 'Unknown',
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'relation': relation,
    'age': age,
    'gender': gender,
    'bloodGroup': bloodGroup,
  };

  factory HealthCardFamilyMember.fromJson(Map<String, dynamic> json) =>
      HealthCardFamilyMember(
        id: json['id'] ?? '',
        name: json['name'] ?? '',
        relation: json['relation'] ?? '',
        age: json['age'] is int ? json['age'] : int.tryParse('${json['age']}') ?? 0,
        gender: json['gender'] ?? 'Other',
        bloodGroup: json['bloodGroup'] ?? 'Unknown',
      );
}

class HealthRecordItem {
  final String id;
  final String title;
  final String category; // Prescription, Lab Report, Discharge Summary, Vaccination
  final DateTime date;
  final String doctorOrLab;
  final String notes;

  const HealthRecordItem({
    required this.id,
    required this.title,
    required this.category,
    required this.date,
    required this.doctorOrLab,
    this.notes = '',
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'category': category,
    'date': date.toIso8601String(),
    'doctorOrLab': doctorOrLab,
    'notes': notes,
  };

  factory HealthRecordItem.fromJson(Map<String, dynamic> json) =>
      HealthRecordItem(
        id: json['id'] ?? '',
        title: json['title'] ?? '',
        category: json['category'] ?? 'General Record',
        date: json['date'] != null
            ? DateTime.tryParse(json['date']) ?? DateTime.now()
            : DateTime.now(),
        doctorOrLab: json['doctorOrLab'] ?? 'Dr Jhatka Medicare',
        notes: json['notes'] ?? '',
      );
}

class HealthCardModel {
  final String patientId; // e.g. "DJM-PT-000001"
  final String name;
  final String phone;
  final int age;
  final String gender;
  final String bloodGroup;
  final DateTime? dob;
  final String address;
  final String city;
  final DateTime issueDate;
  final DateTime validUntil;
  final bool isVerified;
  final List<HealthCardFamilyMember> familyMembers;
  final List<HealthRecordItem> healthRecords;

  const HealthCardModel({
    required this.patientId,
    required this.name,
    required this.phone,
    required this.age,
    required this.gender,
    required this.bloodGroup,
    this.dob,
    this.address = 'SG Highway',
    this.city = 'Ahmedabad',
    required this.issueDate,
    required this.validUntil,
    this.isVerified = true,
    this.familyMembers = const [],
    this.healthRecords = const [],
  });

  HealthCardModel copyWith({
    String? patientId,
    String? name,
    String? phone,
    int? age,
    String? gender,
    String? bloodGroup,
    DateTime? dob,
    String? address,
    String? city,
    DateTime? issueDate,
    DateTime? validUntil,
    bool? isVerified,
    List<HealthCardFamilyMember>? familyMembers,
    List<HealthRecordItem>? healthRecords,
  }) {
    return HealthCardModel(
      patientId: patientId ?? this.patientId,
      name: name ?? this.name,
      phone: phone ?? this.phone,
      age: age ?? this.age,
      gender: gender ?? this.gender,
      bloodGroup: bloodGroup ?? this.bloodGroup,
      dob: dob ?? this.dob,
      address: address ?? this.address,
      city: city ?? this.city,
      issueDate: issueDate ?? this.issueDate,
      validUntil: validUntil ?? this.validUntil,
      isVerified: isVerified ?? this.isVerified,
      familyMembers: familyMembers ?? this.familyMembers,
      healthRecords: healthRecords ?? this.healthRecords,
    );
  }

  Map<String, dynamic> toJson() => {
    'patientId': patientId,
    'name': name,
    'phone': phone,
    'age': age,
    'gender': gender,
    'bloodGroup': bloodGroup,
    'dob': dob?.toIso8601String(),
    'address': address,
    'city': city,
    'issueDate': issueDate.toIso8601String(),
    'validUntil': validUntil.toIso8601String(),
    'isVerified': isVerified,
    'familyMembers': familyMembers.map((f) => f.toJson()).toList(),
    'healthRecords': healthRecords.map((r) => r.toJson()).toList(),
  };

  factory HealthCardModel.fromJson(Map<String, dynamic> json) =>
      HealthCardModel(
        patientId: json['patientId'] ?? 'DJM-PT-000001',
        name: json['name'] ?? '',
        phone: json['phone'] ?? '',
        age: json['age'] is int ? json['age'] : int.tryParse('${json['age']}') ?? 28,
        gender: json['gender'] ?? 'Male',
        bloodGroup: json['bloodGroup'] ?? 'B+',
        dob: json['dob'] != null ? DateTime.tryParse(json['dob']) : null,
        address: json['address'] ?? '',
        city: json['city'] ?? 'Ahmedabad',
        issueDate: json['issueDate'] != null
            ? DateTime.tryParse(json['issueDate']) ?? DateTime.now()
            : DateTime.now(),
        validUntil: json['validUntil'] != null
            ? DateTime.tryParse(json['validUntil']) ?? DateTime.now().add(const Duration(days: 365 * 10))
            : DateTime.now().add(const Duration(days: 365 * 10)),
        isVerified: json['isVerified'] ?? true,
        familyMembers: (json['familyMembers'] as List<dynamic>?)
                ?.map((f) => HealthCardFamilyMember.fromJson(f as Map<String, dynamic>))
                .toList() ??
            const [],
            
        healthRecords: (json['healthRecords'] as List<dynamic>?)
                ?.map((r) => HealthRecordItem.fromJson(r as Map<String, dynamic>))
                .toList() ??
            const [],
      );

  static HealthCardModel createDemo() {
    return HealthCardModel(
      patientId: 'DJM-PT-000001',
      name: 'Pintu Singh',
      phone: '+91 98765 43210',
      age: 28,
      gender: 'Male',
      bloodGroup: 'O+',
      dob: DateTime(1996, 5, 14),
      address: 'B-402, Shivalik Heights, SG Highway',
      city: 'Ahmedabad',
      issueDate: DateTime.now().subtract(const Duration(days: 15)),
      validUntil: DateTime.now().add(const Duration(days: 365 * 10)),
      isVerified: true,
      familyMembers: const [
        HealthCardFamilyMember(
          id: 'fam_1',
          name: 'Sunita Singh',
          relation: 'Mother',
          age: 54,
          gender: 'Female',
          bloodGroup: 'B+',
        ),
        HealthCardFamilyMember(
          id: 'fam_2',
          name: 'Rajendra Singh',
          relation: 'Father',
          age: 58,
          gender: 'Male',
          bloodGroup: 'O+',
        ),
        HealthCardFamilyMember(
          id: 'fam_3',
          name: 'Aarav Singh',
          relation: 'Son',
          age: 8,
          gender: 'Male',
          bloodGroup: 'O+',
        ),
      ],
      healthRecords: [
        HealthRecordItem(
          id: 'rec_1',
          title: 'Complete Blood Count (CBC)',
          category: 'Lab Report',
          date: DateTime.now().subtract(const Duration(days: 5)),
          doctorOrLab: 'NABL Certified Dr Jhatka Lab',
          notes: 'Hemoglobin 14.2 g/dL, all parameters normal.',
        ),
        HealthRecordItem(
          id: 'rec_2',
          title: 'General Physician Assessment',
          category: 'Prescription',
          date: DateTime.now().subtract(const Duration(days: 12)),
          doctorOrLab: 'Dr. Rajesh Sharma (MBBS, MD)',
          notes: 'Routine checkup completed. Vitals stable.',
        ),
      ],
    );
  }
}
