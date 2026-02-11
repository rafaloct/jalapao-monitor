import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'package:provider/provider.dart';
import 'models/visit.dart';
import 'providers/visit_provider.dart';
import 'screens/onboarding_screen.dart';
import 'screens/dashboard_screen.dart';
import 'theme/jalapao_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Force landscape orientation
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);

  // Initialize Hive
  await Hive.initFlutter();
  Hive.registerAdapter(VisitAdapter());

  final visitsBox = await Hive.openBox<Visit>('visits');
  final configBox = await Hive.openBox('config');

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(
          create: (_) => VisitProvider(visitsBox, configBox),
        ),
      ],
      child: const JalapaoApp(),
    ),
  );
}

class JalapaoApp extends StatelessWidget {
  const JalapaoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Jalapão Monitor 2.0',
      debugShowCheckedModeBanner: false,
      theme: JalapaoTheme.themeData,
      home: Consumer<VisitProvider>(
        builder: (context, provider, _) {
          if (provider.isConfigured) {
            return const DashboardScreen();
          } else {
            return const OnboardingScreen();
          }
        },
      ),
    );
  }
}
