class UserModel {
  final String name;
  final String email;
  final String phone;
  final String city;
  final String address;

  UserModel({
    this.name = 'Patient',
    this.email = '',
    this.phone = '+91 9876543210',
    this.city = 'Lucknow',
    this.address = 'Lucknow, Uttar Pradesh',
  });

  Map<String, dynamic> toJson() => {
    'name': name,
    'email': email,
    'phone': phone,
    'city': city,
    'address': address,
  };

  factory UserModel.fromJson(Map<String, dynamic> json) => UserModel(
    name: json['name'] as String? ?? 'Patient',
    email: json['email'] as String? ?? '',
    phone: json['phone'] as String? ?? '',
    city: json['city'] as String? ?? 'Lucknow',
    address: json['address'] as String? ?? 'Lucknow, Uttar Pradesh',
  );
}
