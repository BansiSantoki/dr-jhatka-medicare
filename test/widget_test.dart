import 'package:flutter_test/flutter_test.dart';
import 'package:dr_jatka_medicare/main.dart';

void main() {
  testWidgets('Dr Jhatka Medicare smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const DrJhatkaMedicareApp());
    expect(find.byType(DrJhatkaMedicareApp), findsOneWidget);
    // Advance timer past splash screen
    await tester.pump(const Duration(seconds: 3));
    await tester.pump(const Duration(milliseconds: 500));
  });
}
