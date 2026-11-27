import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  // Dark palette (Matches Stitch Dark Mode tokens)
  static const Color darkSurface = Color(0xFF11131C);
  static const Color darkSurfaceBase = Color(0xFF0F111A);
  static const Color darkSurfaceElevated = Color(0xFF171A26);
  static const Color darkSurfaceContainerLow = Color(0xFF191B24);
  static const Color darkSurfaceContainer = Color(0xFF1D1F29);
  static const Color darkSurfaceCard = Color(0xFF1E2233);
  static const Color darkSurfaceCardAlt = Color(0xFF232530);
  static const Color darkSurfaceContainerHigh = Color(0xFF282933);
  static const Color darkSurfaceVariant = Color(0xFF32343E);
  static const Color darkOnSurface = Color(0xFFE1E1EF);
  static const Color darkOnSurfaceVariant = Color(0xFFC5C5D8);
  static const Color darkOutline = Color(0xFF8F8FA1);
  static const Color darkOutlineVariant = Color(0xFF454655);

  // Light palette
  static const Color lightSurface = Color(0xFFF4F6FC);
  static const Color lightSurfaceCard = Color(0xFFFFFFFF);
  static const Color lightSurfaceContainerLow = Color(0xFFF8F9FD);
  static const Color lightSurfaceContainerHigh = Color(0xFFE3E7F4);
  static const Color lightOnSurface = Color(0xFF141724);
  static const Color lightOnSurfaceVariant = Color(0xFF4F546B);
  static const Color lightOutlineVariant = Color(0xFFCCD2E3);

  // Brand & Semantic Accents
  static const Color primary = Color(0xFFBDC2FF);
  static const Color primaryContainer = Color(0xFF7886FF);
  static const Color primaryButton = Color(0xFF5B6CFF);
  static const Color inversePrimary = Color(0xFF3A4BDF);
  static const Color onPrimary = Color(0xFF00149E);

  static const Color secondary = Color(0xFFFFD799);
  static const Color secondaryContainer = Color(0xFFFEB300);
  static const Color secondaryFixed = Color(0xFFFFDEAC);
  static const Color onSecondaryFixed = Color(0xFF281900);
  static const Color onSecondaryFixedVariant = Color(0xFF604100);

  static const Color tertiary = Color(0xFFFFB59E);
  static const Color tertiaryContainer = Color(0xFFDF714E);
  static const Color error = Color(0xFFFFB4AB);
  static const Color errorContainer = Color(0xFF93000A);
}

class AppTheme {
  static ThemeData get darkTheme {
    final baseTextTheme = GoogleFonts.ibmPlexSansArabicTextTheme(
      ThemeData.dark().textTheme,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: AppColors.darkSurface,
      colorScheme: const ColorScheme.dark(
        surface: AppColors.darkSurface,
        onSurface: AppColors.darkOnSurface,
        onSurfaceVariant: AppColors.darkOnSurfaceVariant,
        primary: AppColors.primary,
        onPrimary: AppColors.onPrimary,
        primaryContainer: AppColors.primaryContainer,
        secondary: AppColors.secondary,
        secondaryContainer: AppColors.secondaryContainer,
        tertiary: AppColors.tertiary,
        tertiaryContainer: AppColors.tertiaryContainer,
        error: AppColors.error,
        errorContainer: AppColors.errorContainer,
        outline: AppColors.darkOutline,
        outlineVariant: AppColors.darkOutlineVariant,
      ),
      textTheme: baseTextTheme.apply(
        bodyColor: AppColors.darkOnSurface,
        displayColor: AppColors.darkOnSurface,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.darkSurface,
        foregroundColor: AppColors.darkOnSurface,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
      ),
      cardTheme: CardThemeData(
        color: AppColors.darkSurfaceCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(
            color: AppColors.darkOutlineVariant.withValues(alpha: 0.35),
          ),
        ),
      ),
    );
  }

  static ThemeData get lightTheme {
    final baseTextTheme = GoogleFonts.ibmPlexSansArabicTextTheme(
      ThemeData.light().textTheme,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: AppColors.lightSurface,
      colorScheme: const ColorScheme.light(
        surface: AppColors.lightSurface,
        onSurface: AppColors.lightOnSurface,
        onSurfaceVariant: AppColors.lightOnSurfaceVariant,
        primary: AppColors.inversePrimary,
        onPrimary: Colors.white,
        primaryContainer: AppColors.primaryButton,
        secondary: Color(0xFF9C6800),
        secondaryContainer: AppColors.secondaryContainer,
        tertiary: Color(0xFFB84A27),
        tertiaryContainer: AppColors.tertiaryContainer,
        error: Color(0xFFBA1A1A),
        errorContainer: Color(0xFFFFDAD6),
        outline: Color(0xFF6C728A),
        outlineVariant: AppColors.lightOutlineVariant,
      ),
      textTheme: baseTextTheme.apply(
        bodyColor: AppColors.lightOnSurface,
        displayColor: AppColors.lightOnSurface,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.lightSurface,
        foregroundColor: AppColors.lightOnSurface,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
      ),
      cardTheme: CardThemeData(
        color: AppColors.lightSurfaceCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(
            color: AppColors.lightOutlineVariant.withValues(alpha: 0.6),
          ),
        ),
      ),
    );
  }
}
