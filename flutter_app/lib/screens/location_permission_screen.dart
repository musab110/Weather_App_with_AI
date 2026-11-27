import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import '../models/app_models.dart';
import '../theme/app_theme.dart';

class LocationPermissionScreen extends StatefulWidget {
  final List<CityOption> cities;
  final String selectedCityId;
  final TempUnit tempUnit;
  final ValueChanged<CityOption> onSelectCity;
  final Future<void> Function(double lat, double lon) onUseCoordinates;

  const LocationPermissionScreen({
    super.key,
    required this.cities,
    required this.selectedCityId,
    required this.tempUnit,
    required this.onSelectCity,
    required this.onUseCoordinates,
  });

  @override
  State<LocationPermissionScreen> createState() => _LocationPermissionScreenState();
}

class _LocationPermissionScreenState extends State<LocationPermissionScreen> {
  bool _locating = false;
  bool _showManualPicker = false;
  String? _statusMessage;

  Future<void> _requestGps() async {
    setState(() {
      _locating = true;
      _statusMessage = null;
    });

    try {
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
      if (permission == LocationPermission.denied ||
          permission == LocationPermission.deniedForever) {
        setState(() {
          _locating = false;
          _showManualPicker = true;
          _statusMessage = 'تم رفض صلاحية الموقع. يمكنك اختيار مدينتك يدوياً أدناه.';
        });
        return;
      }

      final position = await Geolocator.getCurrentPosition();
      await widget.onUseCoordinates(position.latitude, position.longitude);
      if (mounted) Navigator.of(context).pop();
    } catch (_) {
      setState(() {
        _locating = false;
        _showManualPicker = true;
        _statusMessage = 'تعذر تحديد الموقع الآن. اختر المدينة يدوياً أدناه.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(title: const Text('صلاحية الموقع')),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 400),
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: isDark
                  ? AppColors.darkSurfaceContainerLow
                  : AppColors.lightSurfaceCard,
              borderRadius: BorderRadius.circular(28),
              border: Border.all(
                color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.3),
                  blurRadius: 24,
                  offset: const Offset(0, 12),
                ),
              ],
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Warm Location Pin Halo
                Container(
                  width: 112,
                  height: 112,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    gradient: LinearGradient(
                      colors: [
                        AppColors.secondaryContainer.withValues(alpha: 0.22),
                        AppColors.tertiaryContainer.withValues(alpha: 0.22),
                        AppColors.primaryContainer.withValues(alpha: 0.22),
                      ],
                    ),
                  ),
                  child: Center(
                    child: Container(
                      width: 82,
                      height: 82,
                      decoration: BoxDecoration(
                        color: isDark
                            ? AppColors.darkSurfaceCard
                            : AppColors.lightSurfaceCard,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
                        ),
                      ),
                      child: const Icon(
                        Icons.location_on_rounded,
                        size: 44,
                        color: AppColors.secondaryContainer,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                const Text(
                  'فعّل خدمة الموقع الجغرافي',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Text(
                  'نحتاج إلى معرفة موقعك لعرض حالة الطقس الدقيقة في منطقتك واقتراح أفضل الأماكن القريبة منك.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 14,
                    color: theme.colorScheme.onSurfaceVariant,
                    height: 1.5,
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.wb_sunny_outlined, size: 16, color: theme.colorScheme.primary),
                    const SizedBox(width: 6),
                    const Text('طقس حي', style: TextStyle(fontSize: 12)),
                    const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 10),
                      child: Text('•'),
                    ),
                    Icon(Icons.chat_bubble_outline, size: 16, color: theme.colorScheme.tertiary),
                    const SizedBox(width: 6),
                    const Text('اقتراحات ذكية', style: TextStyle(fontSize: 12)),
                  ],
                ),
                if (_statusMessage != null) ...[
                  const SizedBox(height: 14),
                  Text(
                    _statusMessage!,
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12, color: theme.colorScheme.secondary),
                  ),
                ],
                const SizedBox(height: 22),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: _locating ? null : _requestGps,
                    style: FilledButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      shape: const StadiumBorder(),
                    ),
                    icon: const Icon(Icons.my_location_rounded),
                    label: Text(_locating ? 'جاري تحديد موقعك...' : 'منح الصلاحية'),
                  ),
                ),
                const SizedBox(height: 10),
                TextButton(
                  onPressed: () =>
                      setState(() => _showManualPicker = !_showManualPicker),
                  child: Text(
                    _showManualPicker ? 'إخفاء قائمة المدن' : 'اختيار المدينة يدوياً',
                  ),
                ),
                if (_showManualPicker) ...[
                  const Divider(height: 24),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: widget.cities.map((c) {
                      final selected = c.id == widget.selectedCityId;
                      return ChoiceChip(
                        label: Text(
                          '${c.name} (${c.defaultWeather.displayTemp(widget.tempUnit)}°)',
                        ),
                        selected: selected,
                        onSelected: (_) {
                          widget.onSelectCity(c);
                          Navigator.of(context).pop();
                        },
                      );
                    }).toList(),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
