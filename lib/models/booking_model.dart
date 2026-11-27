class BookingModel {
  final String id;
  final String serviceName;
  final String serviceImage;
  final String? packageTitle;
  final int quantity;
  final double amountPaid;
  final DateTime bookingDate;
  final DateTime scheduledDate;
  final String scheduledTime;
  final String patientName;
  final String patientAge;
  final String patientGender;
  final String patientPhone;
  final String address;
  final String city;
  final String paymentMethod;
  final String status; // 'Confirmed', 'Partner Assigned', 'On the Way', 'Completed', 'Cancelled'
  final String partnerName;
  final String partnerPhone;
  final String partnerRole;
  final String partnerEta;

  BookingModel({
    required this.id,
    required this.serviceName,
    required this.serviceImage,
    this.packageTitle,
    required this.quantity,
    required this.amountPaid,
    required this.bookingDate,
    required this.scheduledDate,
    required this.scheduledTime,
    required this.patientName,
    required this.patientAge,
    required this.patientGender,
    required this.patientPhone,
    required this.address,
    required this.city,
    required this.paymentMethod,
    this.status = 'Confirmed',
    this.partnerName = 'Dr. Rajesh Sharma',
    this.partnerPhone = '+91 98765 12340',
    this.partnerRole = 'Senior Physiotherapist',
    this.partnerEta = '12 Mins away',
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'serviceName': serviceName,
    'serviceImage': serviceImage,
    'packageTitle': packageTitle,
    'quantity': quantity,
    'amountPaid': amountPaid,
    'bookingDate': bookingDate.toIso8601String(),
    'scheduledDate': scheduledDate.toIso8601String(),
    'scheduledTime': scheduledTime,
    'patientName': patientName,
    'patientAge': patientAge,
    'patientGender': patientGender,
    'patientPhone': patientPhone,
    'address': address,
    'city': city,
    'paymentMethod': paymentMethod,
    'status': status,
    'partnerName': partnerName,
    'partnerPhone': partnerPhone,
    'partnerRole': partnerRole,
    'partnerEta': partnerEta,
  };

  factory BookingModel.fromJson(Map<String, dynamic> json) => BookingModel(
    id: json['id'] as String,
    serviceName: json['serviceName'] as String,
    serviceImage: json['serviceImage'] as String,
    packageTitle: json['packageTitle'] as String?,
    quantity: json['quantity'] as int? ?? 1,
    amountPaid: (json['amountPaid'] as num).toDouble(),
    bookingDate: DateTime.parse(json['bookingDate'] as String),
    scheduledDate: DateTime.parse(json['scheduledDate'] as String),
    scheduledTime: json['scheduledTime'] as String,
    patientName: json['patientName'] as String,
    patientAge: json['patientAge'] as String,
    patientGender: json['patientGender'] as String,
    patientPhone: json['patientPhone'] as String,
    address: json['address'] as String,
    city: json['city'] as String,
    paymentMethod: json['paymentMethod'] as String,
    status: json['status'] as String? ?? 'Confirmed',
    partnerName: json['partnerName'] as String? ?? 'Dr. Rajesh Sharma',
    partnerPhone: json['partnerPhone'] as String? ?? '+91 98765 12340',
    partnerRole: json['partnerRole'] as String? ?? 'Healthcare Specialist',
    partnerEta: json['partnerEta'] as String? ?? '12 Mins away',
  );
}
