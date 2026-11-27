import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/app_models.dart';
import '../theme/app_theme.dart';

class WeatherHomeScreen extends StatefulWidget {
  final CityOption city;
  final WeatherData weather;
  final AppSettings settings;
  final List<Place> places;
  final Set<String> favoriteIds;
  final bool isLoadingWeather;
  final VoidCallback onRefreshWeather;
  final VoidCallback onOpenLocation;
  final VoidCallback onOpenSettings;
  final VoidCallback onOpenChat;
  final ValueChanged<Place> onSelectPlace;

  const WeatherHomeScreen({
    super.key,
    required this.city,
    required this.weather,
    required this.settings,
    required this.places,
    required this.favoriteIds,
    required this.isLoadingWeather,
    required this.onRefreshWeather,
    required this.onOpenLocation,
    required this.onOpenSettings,
    required this.onOpenChat,
    required this.onSelectPlace,
  });

  @override
  State<WeatherHomeScreen> createState() => _WeatherHomeScreenState();
}

class _WeatherHomeScreenState extends State<WeatherHomeScreen>
    with SingleTickerProviderStateMixin {
  double _radiusKm = 10;
  PlaceCategory? _selectedCategory;
  late final AnimationController _sunController;

  @override
  void initState() {
    super.initState();
    _sunController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 30),
    )..repeat();
  }

  @override
  void dispose() {
    _sunController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final unit = widget.settings.tempUnit;

    final filteredPlaces = widget.places.where((p) {
      final matchesRadius = p.distanceKm <= _radiusKm;
      final matchesCat = _selectedCategory == null || p.category == _selectedCategory;
      return matchesRadius && matchesCat;
    }).toList();

    return Scaffold(
      appBar: AppBar(
        toolbarHeight: 64,
        leadingWidth: 64,
        leading: Padding(
          padding: const EdgeInsets.only(right: 12),
          child: IconButton(
            onPressed: widget.onOpenSettings,
            tooltip: 'الملف الشخصي والإعدادات',
            style: IconButton.styleFrom(
              backgroundColor: isDark
                  ? AppColors.darkSurfaceContainerHigh
                  : AppColors.lightSurfaceContainerHigh,
              side: BorderSide(
                color: theme.colorScheme.outlineVariant.withValues(alpha: 0.4),
              ),
            ),
            icon: Icon(Icons.person_rounded, color: theme.colorScheme.primary),
          ),
        ),
        title: const Text(
          'Weather Home',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(left: 12),
            child: IconButton(
              onPressed: widget.onOpenLocation,
              tooltip: 'تغيير الموقع',
              icon: Icon(Icons.location_on_rounded, color: theme.colorScheme.primary),
            ),
          ),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Divider(
            height: 1,
            color: theme.colorScheme.outlineVariant.withValues(alpha: 0.3),
          ),
        ),
      ),
      body: RefreshIndicator(
        onRefresh: () async => widget.onRefreshWeather(),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
          children: [
            // Weather Hero Card (Matches Stitch 8.html golden gradient)
            Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(24),
                gradient: const LinearGradient(
                  begin: Alignment.topRight,
                  end: Alignment.bottomLeft,
                  colors: [
                    Color(0xFFF2AB00),
                    Color(0xFFFFDEAC),
                    Color(0xFFFFD285),
                  ],
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.25),
                    blurRadius: 18,
                    offset: const Offset(0, 8),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            InkWell(
                              onTap: widget.onOpenLocation,
                              borderRadius: BorderRadius.circular(999),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 6,
                                ),
                                decoration: BoxDecoration(
                                  color: const Color(0xFF11131C).withValues(alpha: 0.20),
                                  borderRadius: BorderRadius.circular(999),
                                  border: Border.all(
                                    color: Colors.black.withValues(alpha: 0.08),
                                  ),
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    const Icon(
                                      Icons.location_on_rounded,
                                      size: 16,
                                      color: AppColors.onSecondaryFixedVariant,
                                    ),
                                    const SizedBox(width: 6),
                                    Flexible(
                                      child: Text(
                                        widget.city.fullName,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w600,
                                          color: AppColors.onSecondaryFixed,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.baseline,
                              textBaseline: TextBaseline.alphabetic,
                              children: [
                                Text(
                                  '${widget.weather.displayTemp(unit)}°',
                                  style: const TextStyle(
                                    fontSize: 48,
                                    fontWeight: FontWeight.w700,
                                    color: AppColors.onSecondaryFixed,
                                    height: 1,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  unit == TempUnit.fahrenheit ? 'فهرنهايت' : 'مئوية',
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.onSecondaryFixedVariant,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              widget.weather.condition,
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.w600,
                                color: AppColors.onSecondaryFixed,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'العظمى ${widget.weather.displayValue(widget.weather.highC, unit)}° • الصغرى ${widget.weather.displayValue(widget.weather.lowC, unit)}°',
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w500,
                                color: AppColors.onSecondaryFixedVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      SizedBox(
                        width: 88,
                        height: 88,
                        child: AnimatedBuilder(
                          animation: _sunController,
                          builder: (_, __) => CustomPaint(
                            painter: _SunPainter(
                              rotation: _sunController.value * 2 * math.pi,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  // Weather Stats Strip
                  Container(
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
                    decoration: BoxDecoration(
                      color: const Color(0xFF11131C).withValues(alpha: 0.72),
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: Colors.white.withValues(alpha: 0.12),
                      ),
                    ),
                    child: Row(
                      children: [
                        _StatTile(
                          icon: Icons.water_drop_rounded,
                          iconColor: AppColors.primary,
                          label: 'الرطوبة',
                          value: '${widget.weather.humidity}%',
                        ),
                        _verticalDivider(),
                        _StatTile(
                          icon: Icons.air_rounded,
                          iconColor: AppColors.primary,
                          label: 'الرياح',
                          value: '${widget.weather.windKmh} كم/س',
                        ),
                        _verticalDivider(),
                        _StatTile(
                          icon: Icons.wb_sunny_rounded,
                          iconColor: AppColors.secondary,
                          label: 'الأشعة',
                          value: widget.weather.uvLabel,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // 5-Day Forecast Strip
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: isDark
                    ? AppColors.darkSurfaceContainerLow
                    : AppColors.lightSurfaceContainerLow,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
                ),
              ),
              child: Row(
                children: widget.weather.forecast.take(5).map((day) {
                  return Expanded(
                    child: Column(
                      children: [
                        Text(
                          day.date,
                          style: TextStyle(
                            fontSize: 12,
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${widget.weather.displayValue(day.highC, unit)}°',
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          '${widget.weather.displayValue(day.lowC, unit)}°',
                          style: TextStyle(
                            fontSize: 12,
                            color: theme.colorScheme.outline,
                          ),
                        ),
                      ],
                    ),
                  );
                }).toList(),
              ),
            ),

            const SizedBox(height: 24),

            // Nearby Places Header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.explore_rounded, color: theme.colorScheme.primary, size: 24),
                    const SizedBox(width: 8),
                    const Text(
                      'أماكن قريبة',
                      style: TextStyle(fontSize: 22, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primary.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(
                      color: theme.colorScheme.primary.withValues(alpha: 0.25),
                    ),
                  ),
                  child: Text(
                    '${_radiusKm.round()} كم',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: theme.colorScheme.primary,
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 12),

            // Filter Radius Slider Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark
                    ? AppColors.darkSurfaceContainerLow
                    : AppColors.lightSurfaceContainerLow,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
                ),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'نطاق البحث عن الأماكن',
                        style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
                      ),
                      Text(
                        '5 - 20 كم',
                        style: TextStyle(fontSize: 12, color: theme.colorScheme.outline),
                      ),
                    ],
                  ),
                  Slider(
                    value: _radiusKm,
                    min: 5,
                    max: 20,
                    divisions: 15,
                    onChanged: (val) => setState(() => _radiusKm = val),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: ['5 كم', '10 كم', '15 كم', '20 كم']
                        .map(
                          (lbl) => Text(
                            lbl,
                            style: TextStyle(fontSize: 12, color: theme.colorScheme.outline),
                          ),
                        )
                        .toList(),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 12),

            // Category Filter Tabs
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _CategoryTab(
                    label: 'الكل',
                    selected: _selectedCategory == null,
                    onTap: () => setState(() => _selectedCategory = null),
                  ),
                  _CategoryTab(
                    label: 'مطاعم',
                    selected: _selectedCategory == PlaceCategory.restaurant,
                    onTap: () =>
                        setState(() => _selectedCategory = PlaceCategory.restaurant),
                  ),
                  _CategoryTab(
                    label: 'مقاهي',
                    selected: _selectedCategory == PlaceCategory.cafe,
                    onTap: () => setState(() => _selectedCategory = PlaceCategory.cafe),
                  ),
                  _CategoryTab(
                    label: 'صيدليات',
                    selected: _selectedCategory == PlaceCategory.pharmacy,
                    onTap: () =>
                        setState(() => _selectedCategory = PlaceCategory.pharmacy),
                  ),
                  _CategoryTab(
                    label: 'مستشفيات',
                    selected: _selectedCategory == PlaceCategory.hospital,
                    onTap: () =>
                        setState(() => _selectedCategory = PlaceCategory.hospital),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 12),

            // Nearby Place Cards
            ...filteredPlaces.map(
              (place) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: _PlaceCard(
                  place: place,
                  isFavorite: widget.favoriteIds.contains(place.id),
                  onTap: () => widget.onSelectPlace(place),
                ),
              ),
            ),
          ],
        ),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: widget.onOpenChat,
        backgroundColor: AppColors.primaryButton,
        foregroundColor: Colors.white,
        elevation: 6,
        icon: const Icon(Icons.auto_awesome_rounded),
        label: const Text(
          'دردشة ذكية',
          style: TextStyle(fontWeight: FontWeight.w600),
        ),
      ),
    );
  }

  Widget _verticalDivider() {
    return Container(
      width: 1,
      height: 44,
      color: Colors.white.withValues(alpha: 0.16),
    );
  }
}

class _StatTile extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String label;
  final String value;

  const _StatTile({
    required this.icon,
    required this.iconColor,
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Icon(icon, color: iconColor, size: 20),
          const SizedBox(height: 4),
          Text(
            label,
            style: const TextStyle(fontSize: 12, color: Color(0xFFC5C5D8)),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Colors.white,
            ),
          ),
        ],
      ),
    );
  }
}

class _CategoryTab extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _CategoryTab({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(left: 8),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          decoration: BoxDecoration(
            color: selected
                ? theme.colorScheme.primaryContainer
                : theme.cardTheme.color,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: selected
                  ? Colors.transparent
                  : theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
            ),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: selected
                  ? theme.colorScheme.onPrimary
                  : theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ),
      ),
    );
  }
}

class _PlaceCard extends StatelessWidget {
  final Place place;
  final bool isFavorite;
  final VoidCallback onTap;

  const _PlaceCard({
    required this.place,
    required this.isFavorite,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    Color boxBg;
    Color iconColor;
    IconData iconData;

    switch (place.category) {
      case PlaceCategory.restaurant:
        boxBg = AppColors.secondaryContainer.withValues(alpha: 0.16);
        iconColor = isDark ? AppColors.secondary : const Color(0xFFB87B00);
        iconData = Icons.restaurant_rounded;
        break;
      case PlaceCategory.cafe:
        boxBg = AppColors.tertiaryContainer.withValues(alpha: 0.20);
        iconColor = isDark ? AppColors.tertiary : const Color(0xFFB84A27);
        iconData = Icons.local_cafe_rounded;
        break;
      case PlaceCategory.pharmacy:
        boxBg = AppColors.primaryContainer.withValues(alpha: 0.20);
        iconColor = isDark ? AppColors.primary : AppColors.inversePrimary;
        iconData = Icons.local_pharmacy_rounded;
        break;
      case PlaceCategory.hospital:
        boxBg = AppColors.errorContainer.withValues(alpha: 0.32);
        iconColor = isDark ? AppColors.error : const Color(0xFFBA1A1A);
        iconData = Icons.local_hospital_rounded;
        break;
    }

    return Material(
      color: isDark ? AppColors.darkSurfaceCardAlt : AppColors.lightSurfaceCard,
      borderRadius: BorderRadius.circular(18),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(18),
        child: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: theme.colorScheme.outlineVariant.withValues(alpha: 0.3),
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: boxBg,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: iconColor.withValues(alpha: 0.3)),
                ),
                child: Icon(iconData, color: iconColor, size: 24),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            place.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        if (isFavorite) ...[
                          const SizedBox(width: 6),
                          Icon(Icons.favorite_rounded, size: 14, color: theme.colorScheme.error),
                        ],
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(
                      place.subtitle,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 13,
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: isDark
                      ? AppColors.darkSurfaceContainerHigh
                      : AppColors.lightSurfaceContainerHigh,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.near_me_rounded, size: 14, color: theme.colorScheme.primary),
                    const SizedBox(width: 4),
                    Text(
                      place.formattedDistance,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SunPainter extends CustomPainter {
  final double rotation;

  _SunPainter({required this.rotation});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);

    final glowPaint = Paint()
      ..color = const Color(0xFFF59E0B).withValues(alpha: 0.32)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 14);
    canvas.drawCircle(center, 28, glowPaint);

    final rayPaint = Paint()
      ..color = const Color(0xFF7E5700)
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;

    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(rotation);
    for (int i = 0; i < 8; i++) {
      final angle = (i * math.pi) / 4;
      final p1 = Offset(math.cos(angle) * 28, math.sin(angle) * 28);
      final p2 = Offset(math.cos(angle) * 37, math.sin(angle) * 37);
      canvas.drawLine(p1, p2, rayPaint);
    }
    canvas.restore();

    final sunPaint = Paint()..color = const Color(0xFFF59E0B);
    canvas.drawCircle(center, 19, sunPaint);

    final highlightPaint = Paint()
      ..color = const Color(0xFFFDE68A).withValues(alpha: 0.6);
    canvas.drawCircle(center + const Offset(-4, -4), 6.5, highlightPaint);
  }

  @override
  bool shouldRepaint(covariant _SunPainter oldDelegate) =>
      oldDelegate.rotation != rotation;
}
