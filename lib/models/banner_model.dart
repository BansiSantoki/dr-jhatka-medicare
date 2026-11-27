class BannerModel {
  final String id;
  final String title;
  final String subtitle;
  final String tag;
  final String image;
  final String targetServiceId;
  final String buttonText;

  const BannerModel({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.tag,
    required this.image,
    required this.targetServiceId,
    required this.buttonText,
  });
}
