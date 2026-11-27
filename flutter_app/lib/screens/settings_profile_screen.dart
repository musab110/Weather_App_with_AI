import 'package:flutter/material.dart';
import '../models/app_models.dart';
import '../theme/app_theme.dart';
import 'auth_screens.dart';

class SettingsProfileScreen extends StatelessWidget {
  final UserProfile user;
  final AppSettings settings;
  final int chatCount;
  final ValueChanged<AppSettings> onUpdateSettings;
  final void Function(String name, String email) onAuthenticated;
  final VoidCallback onClearChatHistory;
  final VoidCallback onLogout;

  const SettingsProfileScreen({
    super.key,
    required this.user,
    required this.settings,
    required this.chatCount,
    required this.onUpdateSettings,
    required this.onAuthenticated,
    required this.onClearChatHistory,
    required this.onLogout,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(title: const Text('الإعدادات')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
        children: [
          // Profile Card
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: isDark
                  ? AppColors.darkSurfaceContainerLow
                  : AppColors.lightSurfaceCard,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
              ),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    Container(
                      width: 60,
                      height: 60,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: const LinearGradient(
                          colors: [AppColors.primary, AppColors.primaryContainer],
                        ),
                      ),
                      padding: const EdgeInsets.all(2),
                      child: Container(
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: isDark
                              ? AppColors.darkSurfaceBase
                              : AppColors.lightSurface,
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          user.isAuthenticated && user.name.isNotEmpty
                              ? user.name.characters.first
                              : 'ض',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w700,
                            color: theme.colorScheme.primary,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            user.isAuthenticated ? user.name : 'مستخدم ضيف',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          Text(
                            user.isAuthenticated
                                ? user.email
                                : 'سجّل الدخول لحفظ مدنك ومحادثاتك',
                            style: TextStyle(
                              fontSize: 13,
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (!user.isAuthenticated)
                      FilledButton(
                        onPressed: () {
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (_) =>
                                  AuthGateScreen(onAuthenticated: onAuthenticated),
                            ),
                          );
                        },
                        child: const Text('دخول'),
                      ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    _MiniStatBox(
                      value: '${user.savedCityIds.length}',
                      label: 'مدن محفوظة',
                    ),
                    const SizedBox(width: 10),
                    _MiniStatBox(
                      value: '${123 + chatCount}',
                      label: 'محادثة ذكية',
                    ),
                    const SizedBox(width: 10),
                    _MiniStatBox(
                      value: settings.rainAlerts ? '2' : '0',
                      label: 'تنبيهات نشطة',
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),
          const Text(
            'إعدادات الطقس والتنبيهات',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isDark
                  ? AppColors.darkSurfaceContainerLow
                  : AppColors.lightSurfaceCard,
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
                    const Text('وحدة قياس الحرارة'),
                    SegmentedButton<TempUnit>(
                      segments: const [
                        ButtonSegment(value: TempUnit.celsius, label: Text('C°')),
                        ButtonSegment(value: TempUnit.fahrenheit, label: Text('F°')),
                      ],
                      selected: {settings.tempUnit},
                      onSelectionChanged: (val) =>
                          onUpdateSettings(settings.copyWith(tempUnit: val.first)),
                    ),
                  ],
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('تحديد الموقع التلقائي (GPS)'),
                  subtitle: const Text('تحديث الطقس بحسب موقعك الراهن'),
                  value: settings.autoGps,
                  onChanged: (v) => onUpdateSettings(settings.copyWith(autoGps: v)),
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('تنبيهات الطقس والأمطار'),
                  subtitle: const Text('إشعارات فورية بالتقلبات المطرية'),
                  value: settings.rainAlerts,
                  onChanged: (v) =>
                      onUpdateSettings(settings.copyWith(rainAlerts: v)),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),
          const Text(
            'المظهر والتطبيق',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isDark
                  ? AppColors.darkSurfaceContainerLow
                  : AppColors.lightSurfaceCard,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(
                color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('سمة الواجهة', style: TextStyle(fontWeight: FontWeight.w500)),
                const SizedBox(height: 10),
                SegmentedButton<ThemeMode>(
                  segments: const [
                    ButtonSegment(value: ThemeMode.light, label: Text('فاتح')),
                    ButtonSegment(value: ThemeMode.dark, label: Text('داكن')),
                    ButtonSegment(value: ThemeMode.system, label: Text('تلقائي')),
                  ],
                  selected: {settings.themeMode},
                  onSelectionChanged: (val) =>
                      onUpdateSettings(settings.copyWith(themeMode: val.first)),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('مساحة التخزين المؤقت'),
                        Text(
                          settings.cacheMb == 0
                              ? '0 ميجابايت (تم التفريغ)'
                              : '${settings.cacheMb} ميجابايت مستخدمة',
                          style: TextStyle(
                            fontSize: 12,
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                    OutlinedButton(
                      onPressed: () =>
                          onUpdateSettings(settings.copyWith(cacheMb: 0)),
                      child: const Text('تفريغ'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('سجل المحادثات الذكية'),
                    TextButton(
                      onPressed: onClearChatHistory,
                      child: Text(
                        'مسح السجل',
                        style: TextStyle(color: theme.colorScheme.error),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          if (user.isAuthenticated) ...[
            const SizedBox(height: 20),
            OutlinedButton.icon(
              onPressed: () {
                onLogout();
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) =>
                        AuthGateScreen(onAuthenticated: onAuthenticated),
                  ),
                );
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: theme.colorScheme.error,
                side: BorderSide(
                  color: theme.colorScheme.error.withValues(alpha: 0.4),
                ),
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              icon: const Icon(Icons.logout_rounded),
              label: const Text('تسجيل الخروج من الحساب'),
            ),
          ],

          const SizedBox(height: 24),
          Center(
            child: Column(
              children: [
                Text(
                  'طقس وشات • الإصدار 1.2.0',
                  style: TextStyle(
                    fontSize: 12,
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'تم التصميم بواسطة م/مصعب الجعشني ❤️',
                  style: TextStyle(fontSize: 12, color: theme.colorScheme.outline),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _MiniStatBox extends StatelessWidget {
  final String value;
  final String label;

  const _MiniStatBox({required this.value, required this.label});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(
          color: isDark ? AppColors.darkSurfaceCard : AppColors.lightSurface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: theme.colorScheme.outlineVariant.withValues(alpha: 0.25),
          ),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              style: TextStyle(fontSize: 11, color: theme.colorScheme.onSurfaceVariant),
            ),
          ],
        ),
      ),
    );
  }
}
