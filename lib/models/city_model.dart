class CityModel {
  final String name;
  final String state;
  final bool isAvailable;
  final String tag;

  const CityModel({
    required this.name,
    required this.state,
    this.isAvailable = true,
    this.tag = 'Available Now',
  });
}
