import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:dr_jatka_medicare/core/constants/app_assets.dart';
import 'package:dr_jatka_medicare/screens/onboarding/onboarding_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> with TickerProviderStateMixin {
  late final AnimationController _entranceController;
  late final AnimationController _pulseController;

  late final Animation<double> _logoFadeAnimation;
  late final Animation<double> _logoScaleAnimation;
  late final Animation<double> _textFadeAnimation;
  late final Animation<Offset> _textSlideAnimation;
  late final Animation<double> _ecgFadeAnimation;
  late final Animation<double> _pulseAnimation;

  Timer? _navTimer;

  @override
  void initState() {
    super.initState();

    // 1. Entrance animation controller (1500 ms)
    _entranceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    );

    // 2. Continuous heartbeat pulse controller (1400 ms repeating)
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat(reverse: true);

    // Staggered entrance animations
    _logoFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.0, 0.55, curve: Curves.easeOut),
      ),
    );

    _logoScaleAnimation = Tween<double>(begin: 0.82, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.0, 0.65, curve: Curves.easeOutBack),
      ),
    );

    _textFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.35, 0.85, curve: Curves.easeOut),
      ),
    );

    _textSlideAnimation = Tween<Offset>(
      begin: const Offset(0.0, 0.20),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.35, 0.85, curve: Curves.easeOutCubic),
      ),
    );

    _ecgFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.50, 1.0, curve: Curves.easeOut),
      ),
    );

    // Subtle rhythmic heartbeat pulse (scale from 1.0 to 1.12)
    _pulseAnimation = Tween<double>(begin: 1.0, end: 1.12).animate(
      CurvedAnimation(
        parent: _pulseController,
        curve: Curves.easeInOut,
      ),
    );

    _entranceController.forward();

    // Auto navigate after 2.6 seconds with a smooth fade transition
    _navTimer = Timer(const Duration(milliseconds: 2600), () {
      if (mounted) {
        Navigator.of(context).pushReplacement(
          PageRouteBuilder(
            pageBuilder: (context, animation, secondaryAnimation) => const OnboardingScreen(),
            transitionsBuilder: (context, animation, secondaryAnimation, child) {
              return FadeTransition(opacity: animation, child: child);
            },
            transitionDuration: const Duration(milliseconds: 400),
          ),
        );
      }
    });
  }

  @override
  void dispose() {
    _navTimer?.cancel();
    _entranceController.dispose();
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // Configure system status bar to be transparent with dark icons
    SystemChrome.setSystemUIOverlayStyle(
      const SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        statusBarIconBrightness: Brightness.dark,
        systemNavigationBarColor: Colors.white,
        systemNavigationBarIconBrightness: Brightness.dark,
      ),
    );

    final mediaQuery = MediaQuery.of(context);
    final size = mediaQuery.size;
    final screenWidth = size.width;
    final screenHeight = size.height;

    // Responsive element calculations
    final circleDiameter = math.min(screenWidth * 0.52, math.min(screenHeight * 0.25, 230.0));
    final brandTitleSize = math.min(screenWidth * 0.082, 34.0);
    final medicareSubtitleSize = math.min(screenWidth * 0.038, 15.0);
    final taglineSize = math.min(screenWidth * 0.042, 17.0);

    return Scaffold(
      backgroundColor: Colors.white,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // 1. Custom Background Painter (Waves & Watermarks)
          AnimatedBuilder(
            animation: _pulseController,
            builder: (context, child) {
              return CustomPaint(
                size: Size(screenWidth, screenHeight),
                painter: SplashBackgroundPainter(
                  wavePhase: _pulseController.value,
                ),
              );
            },
          ),

          // 2. Foreground Content (Logo, Typography, ECG)
          SafeArea(
            child: LayoutBuilder(
              builder: (context, constraints) {
                return SingleChildScrollView(
                  physics: const NeverScrollableScrollPhysics(),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      minHeight: constraints.maxHeight,
                    ),
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 24.0),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.center,
                          children: [
                            // Vertical spacing above logo
                            SizedBox(height: constraints.maxHeight * 0.02),

                            // A. Circular Logo with Green Border
                            ScaleTransition(
                              scale: _logoScaleAnimation,
                              child: FadeTransition(
                                opacity: _logoFadeAnimation,
                                child: Container(
                                  width: circleDiameter,
                                  height: circleDiameter,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: Colors.white,
                                    border: Border.all(
                                      color: const Color(0xFF008744),
                                      width: 3.5,
                                    ),
                                    boxShadow: [
                                      BoxShadow(
                                        color: const Color(0xFF008744).withOpacity(0.14),
                                        blurRadius: 20,
                                        spreadRadius: 2,
                                        offset: const Offset(0, 6),
                                      ),
                                    ],
                                  ),
                                  child: ClipOval(
                                    child: Padding(
                                      padding: EdgeInsets.all(circleDiameter * 0.12),
                                      child: Image.asset(
                                        AppAssets.dmLogo,
                                        fit: BoxFit.contain,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),

                            SizedBox(height: constraints.maxHeight * 0.032),

                            // B. Brand Typography
                            SlideTransition(
                              position: _textSlideAnimation,
                              child: FadeTransition(
                                opacity: _textFadeAnimation,
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    // 1. "Dr Jhatka"
                                    Text(
                                      'Dr Jhatka',
                                      textAlign: TextAlign.center,
                                      style: TextStyle(
                                        fontSize: brandTitleSize,
                                        fontWeight: FontWeight.w800,
                                        color: const Color(0xFF00582B),
                                        letterSpacing: 0.4,
                                        height: 1.15,
                                      ),
                                    ),

                                    const SizedBox(height: 6),

                                    // 2. "─── MEDICARE ───"
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        Container(
                                          width: 36,
                                          height: 2.2,
                                          decoration: BoxDecoration(
                                            color: const Color(0xFF007A3D),
                                            borderRadius: BorderRadius.circular(2),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Text(
                                          'MEDICARE',
                                          style: TextStyle(
                                            fontSize: medicareSubtitleSize,
                                            fontWeight: FontWeight.w800,
                                            color: const Color(0xFF00582B),
                                            letterSpacing: 5.5,
                                          ),
                                        ),
                                        const SizedBox(width: 2), // compensates for trailing letterSpacing
                                        Container(
                                          width: 36,
                                          height: 2.2,
                                          decoration: BoxDecoration(
                                            color: const Color(0xFF007A3D),
                                            borderRadius: BorderRadius.circular(2),
                                          ),
                                        ),
                                      ],
                                    ),

                                    const SizedBox(height: 12),

                                    // 3. "Your Health, Our Priority"
                                    Text(
                                      'Your Health, Our Priority',
                                      textAlign: TextAlign.center,
                                      style: TextStyle(
                                        fontSize: taglineSize,
                                        fontWeight: FontWeight.w600,
                                        fontStyle: FontStyle.italic,
                                        color: const Color(0xFF00582B),
                                        letterSpacing: 0.2,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),

                            SizedBox(height: constraints.maxHeight * 0.038),

                            // C. Healthcare ECG Line with Heart & Medical Cross
                            FadeTransition(
                              opacity: _ecgFadeAnimation,
                              child: AnimatedBuilder(
                                animation: _pulseAnimation,
                                builder: (context, child) {
                                  return SizedBox(
                                    width: math.min(screenWidth * 0.80, 310.0),
                                    height: 52,
                                    child: CustomPaint(
                                      painter: EcgHeartPainter(
                                        pulseScale: _pulseAnimation.value,
                                      ),
                                    ),
                                  );
                                },
                              ),
                            ),

                            // Vertical spacing below ECG
                            SizedBox(height: constraints.maxHeight * 0.06),
                          ],
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

/// Custom painter for the layered flowing curved waves and subtle healthcare watermarks
class SplashBackgroundPainter extends CustomPainter {
  final double wavePhase;

  SplashBackgroundPainter({this.wavePhase = 0.0});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // 1. Soft Subtle Background Gradient
    final bgPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [
          Color(0xFFF0FDF4),
          Colors.white,
          Colors.white,
          Color(0xFFF0FDF4),
        ],
        stops: [0.0, 0.18, 0.82, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, w, h));
    canvas.drawRect(Rect.fromLTWH(0, 0, w, h), bgPaint);

    // 2. Left Edge Soft Mint Glow
    final leftGlowPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
        colors: [
          Color(0x33A7F3D0),
          Color(0x00FFFFFF),
        ],
        stops: [0.0, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, w * 0.25, h));
    canvas.drawRect(Rect.fromLTWH(0, 0, w * 0.25, h), leftGlowPaint);

    // 3. Top-Right Medical Cross Watermark
    _drawTopRightCross(canvas, w, h);

    // 4. Bottom-Left Healthcare Home Watermark
    _drawBottomLeftHome(canvas, w, h);

    // 5. Top Curved Waves
    _drawTopWaves(canvas, w, h);

    // 6. Bottom Curved Waves
    _drawBottomWaves(canvas, w, h);
  }

  /// Draws the top-right subtle medical cross watermark
  void _drawTopRightCross(Canvas canvas, double w, double h) {
    final cx = w * 0.84;
    final cy = h * 0.11;

    final crossPaint = Paint()
      ..color = const Color(0xFF10B981).withOpacity(0.18)
      ..style = PaintingStyle.fill;

    // Vertical arm with rounded ends
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(cx, cy), width: 32, height: 96),
        const Radius.circular(14),
      ),
      crossPaint,
    );

    // Horizontal arm with rounded ends
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(cx, cy), width: 96, height: 32),
        const Radius.circular(14),
      ),
      crossPaint,
    );
  }

  /// Draws the bottom-left healthcare home watermark (house outline with medical cross)
  void _drawBottomLeftHome(Canvas canvas, double w, double h) {
    final hx = w * 0.24;
    final hy = h * 0.86;

    final homeColor = const Color(0xFF10B981).withOpacity(0.20);

    final linePaint = Paint()
      ..color = homeColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 6.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final fillPaint = Paint()
      ..color = homeColor
      ..style = PaintingStyle.fill;

    // A. Chimney
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(hx + 15, hy - 34, 10, 18),
        const Radius.circular(2),
      ),
      fillPaint,
    );

    // B. Pitch Gable Roof
    final roofPath = Path();
    roofPath.moveTo(hx - 48, hy + 2);
    roofPath.lineTo(hx, hy - 38);
    roofPath.lineTo(hx + 48, hy + 2);
    canvas.drawPath(roofPath, linePaint);

    // C. House Body (Walls)
    final houseBody = RRect.fromRectAndRadius(
      Rect.fromLTWH(hx - 36, hy + 4, 72, 44),
      const Radius.circular(6),
    );
    canvas.drawRRect(houseBody, linePaint);

    // D. Medical Cross inside House
    // Vertical arm
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(hx, hy + 26), width: 9, height: 26),
        const Radius.circular(2.5),
      ),
      fillPaint,
    );
    // Horizontal arm
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(hx, hy + 26), width: 26, height: 9),
        const Radius.circular(2.5),
      ),
      fillPaint,
    );
  }

  /// Draws the layered curved waves at top
  void _drawTopWaves(Canvas canvas, double w, double h) {
    // Subtle undulation offset based on wavePhase
    final shift = math.sin(wavePhase * math.pi) * 3.0;

    // Layer 1: Soft Mint Accent Ribbon (Bottommost layer of top wave)
    final mintPaint = Paint()
      ..color = const Color(0xFF72DA8B).withOpacity(0.85)
      ..style = PaintingStyle.fill;

    final pathMint = Path();
    pathMint.moveTo(0, 0);
    pathMint.lineTo(0, h * 0.255 + shift);
    pathMint.cubicTo(
      w * 0.12,
      h * 0.245 + shift,
      w * 0.28,
      h * 0.14 + shift,
      w * 0.48,
      h * 0.08,
    );
    pathMint.cubicTo(
      w * 0.62,
      h * 0.035,
      w * 0.76,
      0,
      w * 0.90,
      0,
    );
    pathMint.close();
    canvas.drawPath(pathMint, mintPaint);

    // Layer 2: Vibrant Emerald Green (Middle layer)
    final midPaint = Paint()
      ..color = const Color(0xFF008744)
      ..style = PaintingStyle.fill;

    final pathMid = Path();
    pathMid.moveTo(0, 0);
    pathMid.lineTo(0, h * 0.23 + shift * 0.5);
    pathMid.cubicTo(
      w * 0.14,
      h * 0.21 + shift * 0.5,
      w * 0.26,
      h * 0.11,
      w * 0.46,
      h * 0.065,
    );
    pathMid.cubicTo(
      w * 0.58,
      h * 0.025,
      w * 0.70,
      0,
      w * 0.82,
      0,
    );
    pathMid.close();
    canvas.drawPath(pathMid, midPaint);

    // Layer 3: Deep Forest Green (Topmost layer)
    final darkPaint = Paint()
      ..color = const Color(0xFF004D25)
      ..style = PaintingStyle.fill;

    final pathDark = Path();
    pathDark.moveTo(0, 0);
    pathDark.lineTo(0, h * 0.165);
    pathDark.cubicTo(
      w * 0.12,
      h * 0.17,
      w * 0.24,
      h * 0.08,
      w * 0.42,
      h * 0.045,
    );
    pathDark.cubicTo(
      w * 0.52,
      h * 0.015,
      w * 0.60,
      0,
      w * 0.68,
      0,
    );
    pathDark.close();
    canvas.drawPath(pathDark, darkPaint);
  }

  /// Draws the layered curved waves at bottom
  void _drawBottomWaves(Canvas canvas, double w, double h) {
    final shift = math.sin(wavePhase * math.pi) * 3.0;

    // Layer 1: Soft Mint Accent Ribbon (Underlayer)
    final mintPaint = Paint()
      ..color = const Color(0xFF72DA8B).withOpacity(0.85)
      ..style = PaintingStyle.fill;

    final pathMint = Path();
    pathMint.moveTo(0, h);
    pathMint.lineTo(0, h * 0.91 - shift);
    pathMint.cubicTo(
      w * 0.18,
      h * 0.93 - shift,
      w * 0.38,
      h * 0.965,
      w * 0.62,
      h * 0.915,
    );
    pathMint.cubicTo(
      w * 0.80,
      h * 0.87,
      w * 0.92,
      h * 0.76,
      w,
      h * 0.72 - shift,
    );
    pathMint.lineTo(w, h);
    pathMint.close();
    canvas.drawPath(pathMint, mintPaint);

    // Layer 2: Vibrant Emerald Green (Middle layer)
    final midPaint = Paint()
      ..color = const Color(0xFF008744)
      ..style = PaintingStyle.fill;

    final pathMid = Path();
    pathMid.moveTo(0, h);
    pathMid.lineTo(0, h * 0.935 - shift * 0.5);
    pathMid.cubicTo(
      w * 0.22,
      h * 0.95 - shift * 0.5,
      w * 0.42,
      h * 0.975,
      w * 0.65,
      h * 0.93,
    );
    pathMid.cubicTo(
      w * 0.82,
      h * 0.89,
      w * 0.93,
      h * 0.79,
      w,
      h * 0.75 - shift * 0.5,
    );
    pathMid.lineTo(w, h);
    pathMid.close();
    canvas.drawPath(pathMid, midPaint);

    // Layer 3: Deep Forest Green (Top layer of bottom wave)
    final darkPaint = Paint()
      ..color = const Color(0xFF004D25)
      ..style = PaintingStyle.fill;

    final pathDark = Path();
    pathDark.moveTo(0, h);
    pathDark.lineTo(0, h * 0.96);
    pathDark.cubicTo(
      w * 0.25,
      h * 0.975,
      w * 0.48,
      h * 0.985,
      w * 0.68,
      h * 0.955,
    );
    pathDark.cubicTo(
      w * 0.84,
      h * 0.92,
      w * 0.94,
      h * 0.84,
      w,
      h * 0.80,
    );
    pathDark.lineTo(w, h);
    pathDark.close();
    canvas.drawPath(pathDark, darkPaint);
  }

  @override
  bool shouldRepaint(covariant SplashBackgroundPainter oldDelegate) {
    return oldDelegate.wavePhase != wavePhase;
  }
}

/// Custom painter for the ECG Heartbeat Line with Central Heart & Medical Cross
class EcgHeartPainter extends CustomPainter {
  final double pulseScale;

  EcgHeartPainter({this.pulseScale = 1.0});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final cx = w / 2;
    final cy = h / 2;

    final linePaint = Paint()
      ..color = const Color(0xFF008744)
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..style = PaintingStyle.stroke;

    // Left ECG Path
    final leftPath = Path();
    leftPath.moveTo(cx - 130, cy);
    leftPath.lineTo(cx - 72, cy);
    // P wave (slight dip)
    leftPath.lineTo(cx - 65, cy + 4);
    // R peak (sharp up)
    leftPath.lineTo(cx - 54, cy - 20);
    // S trough (sharp down)
    leftPath.lineTo(cx - 44, cy + 22);
    // T wave (recovery up)
    leftPath.lineTo(cx - 36, cy - 8);
    leftPath.lineTo(cx - 28, cy);
    // Flat line to heart edge
    leftPath.lineTo(cx - 19, cy);

    // Right ECG Path
    final rightPath = Path();
    rightPath.moveTo(cx + 19, cy);
    rightPath.lineTo(cx + 28, cy);
    // P wave (slight dip)
    rightPath.lineTo(cx + 36, cy + 4);
    // R peak (sharp up)
    rightPath.lineTo(cx + 46, cy - 20);
    // S trough (sharp down)
    rightPath.lineTo(cx + 56, cy + 22);
    // T wave (recovery up)
    rightPath.lineTo(cx + 64, cy - 8);
    rightPath.lineTo(cx + 72, cy);
    // Straight line to edge
    rightPath.lineTo(cx + 130, cy);

    // Draw ECG lines
    canvas.drawPath(leftPath, linePaint);
    canvas.drawPath(rightPath, linePaint);

    // Center Heart Badge
    canvas.save();
    canvas.translate(cx, cy);
    canvas.scale(pulseScale, pulseScale);

    final heartPaint = Paint()
      ..color = const Color(0xFF008744)
      ..style = PaintingStyle.fill;

    // Draw Heart shape
    final heartPath = Path();
    heartPath.moveTo(0, 13);
    heartPath.cubicTo(-18, 4, -20, -10, -9, -14);
    heartPath.cubicTo(-4, -16, 0, -10, 0, -6);
    heartPath.cubicTo(0, -10, 4, -16, 9, -14);
    heartPath.cubicTo(20, -10, 18, 4, 0, 13);
    heartPath.close();

    canvas.drawPath(heartPath, heartPaint);

    // Draw White Medical Cross inside heart
    final crossPaint = Paint()
      ..color = Colors.white
      ..strokeWidth = 3.2
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;

    const crossY = -1.0;
    const armLen = 5.5;

    // Vertical arm
    canvas.drawLine(
      const Offset(0, crossY - armLen),
      const Offset(0, crossY + armLen),
      crossPaint,
    );

    // Horizontal arm
    canvas.drawLine(
      const Offset(-armLen, crossY),
      const Offset(armLen, crossY),
      crossPaint,
    );

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant EcgHeartPainter oldDelegate) {
    return oldDelegate.pulseScale != pulseScale;
  }
}
