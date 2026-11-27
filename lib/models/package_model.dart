class ServicePackage {
  final String id;
  final String title;
  final String duration;
  final double price;
  final double originalPrice;
  final List<String> features;
  final bool isPopular;

  const ServicePackage({
    required this.id,
    required this.title,
    required this.duration,
    required this.price,
    required this.originalPrice,
    required this.features,
    this.isPopular = false,
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'title': title,
    'duration': duration,
    'price': price,
    'originalPrice': originalPrice,
    'features': features,
    'isPopular': isPopular,
  };

  factory ServicePackage.fromJson(Map<String, dynamic> json) => ServicePackage(
    id: json['id'] as String,
    title: json['title'] as String,
    duration: json['duration'] as String,
    price: (json['price'] as num).toDouble(),
    originalPrice: (json['originalPrice'] as num).toDouble(),
    features: List<String>.from(json['features'] as List),
    isPopular: json['isPopular'] as bool? ?? false,
  );
}
