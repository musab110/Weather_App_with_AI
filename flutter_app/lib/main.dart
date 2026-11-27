import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'data/mock_data.dart';
import 'models/app_models.dart';
import 'screens/ai_chat_sheet.dart';
import 'screens/location_permission_screen.dart';
import 'screens/place_details_screen.dart';
import 'screens/settings_profile_screen.dart';
import 'screens/weather_home_screen.dart';
import 'services/weather_service.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const TaqsWaChatApp());
}

class TaqsWaChatApp extends StatefulWidget {
  const TaqsWaChatApp({super.key});

  @override
  State<TaqsWaChatApp> createState() => _TaqsWaChatAppState();
}

class _TaqsWaChatAppState extends State<TaqsWaChatApp> {
  CityOption _currentCity = MockData.cities.first;
  WeatherData? _liveWeather;
  bool _isLoadingWeather = false;

  AppSettings _settings = const AppSettings();
  UserProfile _user = const UserProfile(
    isAuthenticated: true,
    name: 'عبدالله السعيد',
    email: 'abdullah@example.com',
    tierLabel: 'مميز',
    savedCityIds: ['riyadh', 'diriyah', 'jeddah', 'alula', 'abha'],
  );

  final ValueNotifier<Set<String>> _favoritesNotifier =
      ValueNotifier<Set<String>>({'naseem-cafe'});
  final ValueNotifier<List<ChatThread>> _threadsNotifier =
      ValueNotifier<List<ChatThread>>(List.of(MockData.initialThreads));
  final ValueNotifier<String> _activeThreadIdNotifier =
      ValueNotifier<String>(MockData.initialThreads.first.id);

  @override
  void initState() {
    super.initState();
    _refreshWeather();
  }

  @override
  void dispose() {
    _favoritesNotifier.dispose();
    _threadsNotifier.dispose();
    _activeThreadIdNotifier.dispose();
    super.dispose();
  }

  WeatherData get _effectiveWeather => _liveWeather ?? _currentCity.defaultWeather;

  Future<void> _refreshWeather() async {
    setState(() => _isLoadingWeather = true);
    final fetched = await WeatherService.fetchLiveWeather(
      _currentCity.lat,
      _currentCity.lon,
    );
    if (!mounted) return;
    setState(() {
      if (fetched != null) _liveWeather = fetched;
      _isLoadingWeather = false;
    });
  }

  void _selectCity(CityOption city) {
    setState(() {
      _currentCity = city;
      _liveWeather = null;
    });
    _refreshWeather();
  }

  Future<void> _useCoordinates(double lat, double lon) async {
    final gpsCity = CityOption(
      id: 'gps-current',
      name: 'موقعي الحالي',
      country: 'GPS',
      fullName: 'موقعي الحالي (GPS)',
      lat: lat,
      lon: lon,
      defaultWeather: _effectiveWeather,
    );
    _selectCity(gpsCity);
  }

  void _createNewThread() {
    final id = 'thread-${DateTime.now().millisecondsSinceEpoch}';
    final newThread = ChatThread(
      id: id,
      title: 'محادثة جديدة',
      subtitle: 'الآن • ${_currentCity.name}',
      group: ThreadGroup.today,
      messages: [
        ChatMessage(
          id: 'welcome-${DateTime.now().millisecondsSinceEpoch}',
          isUser: false,
          text:
              'مرحباً بك! أنا مساعدك الذكي للطقس والأماكن في ${_currentCity.name}. كيف يمكنني مساعدتك اليوم؟',
          timestampLabel: 'الآن',
        ),
      ],
    );
    _threadsNotifier.value = [newThread, ..._threadsNotifier.value];
    _activeThreadIdNotifier.value = id;
  }

  void _appendMessages(
    String threadId,
    List<ChatMessage> newMessages, {
    String? title,
  }) {
    _threadsNotifier.value = _threadsNotifier.value.map((t) {
      if (t.id != threadId) return t;
      return t.copyWith(
        title: title ?? t.title,
        subtitle: 'الآن • ${_currentCity.name}',
        messages: [...t.messages, ...newMessages],
      );
    }).toList();
  }

  void _clearAllThreads() {
    final id = 'thread-${DateTime.now().millisecondsSinceEpoch}';
    _threadsNotifier.value = [
      ChatThread(
        id: id,
        title: 'محادثة جديدة',
        subtitle: 'الآن • ${_currentCity.name}',
        group: ThreadGroup.today,
        messages: const [
          ChatMessage(
            id: 'welcome-clear',
            isUser: false,
            text: 'تم بدء محادثة جديدة. اسألني عن الطقس أو الأماكن القريبة!',
            timestampLabel: 'الآن',
          ),
        ],
      ),
    ];
    _activeThreadIdNotifier.value = id;
  }

  void _openChatModal(BuildContext context, {Place? focusedPlace, String? prompt}) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => ValueListenableBuilder<List<ChatThread>>(
        valueListenable: _threadsNotifier,
        builder: (_, threads, __) => ValueListenableBuilder<String>(
          valueListenable: _activeThreadIdNotifier,
          builder: (_, activeId, __) => AiChatSheet(
            city: _currentCity,
            weather: _effectiveWeather,
            settings: _settings,
            places: MockData.places,
            threads: threads,
            activeThreadId: activeId,
            onSelectThread: (id) => _activeThreadIdNotifier.value = id,
            onCreateNewThread: _createNewThread,
            onAppendMessages: _appendMessages,
            onClearAllThreads: _clearAllThreads,
            onOpenPlaceDetails: (place) => _openPlaceDetails(context, place),
            focusedPlace: focusedPlace,
            initialPrompt: prompt,
          ),
        ),
      ),
    );
  }

  void _openPlaceDetails(BuildContext context, Place place) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (pageCtx) => ValueListenableBuilder<Set<String>>(
          valueListenable: _favoritesNotifier,
          builder: (_, favs, __) => PlaceDetailsScreen(
            place: place,
            weather: _effectiveWeather,
            tempUnit: _settings.tempUnit,
            isFavorite: favs.contains(place.id),
            onToggleFavorite: () {
              final next = Set<String>.from(_favoritesNotifier.value);
              if (next.contains(place.id)) {
                next.remove(place.id);
              } else {
                next.add(place.id);
              }
              _favoritesNotifier.value = next;
            },
            onAskAiAboutPlace: () {
              _openChatModal(
                pageCtx,
                focusedPlace: place,
                prompt:
                    'هل يناسب الطقس الحالي زيارة ${place.name} وما أفضل وقت للذهاب؟',
              );
            },
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'طقس وشات — Weather Home',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: _settings.themeMode,
      locale: const Locale('ar', 'SA'),
      supportedLocales: const [Locale('ar', 'SA'), Locale('en', 'US')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      builder: (context, child) => Directionality(
        textDirection: TextDirection.rtl,
        child: child ?? const SizedBox.shrink(),
      ),
      home: Builder(
        builder: (homeCtx) => ValueListenableBuilder<Set<String>>(
          valueListenable: _favoritesNotifier,
          builder: (_, favs, __) => WeatherHomeScreen(
            city: _currentCity,
            weather: _effectiveWeather,
            settings: _settings,
            places: MockData.places,
            favoriteIds: favs,
            isLoadingWeather: _isLoadingWeather,
            onRefreshWeather: _refreshWeather,
            onOpenLocation: () {
              Navigator.of(homeCtx).push(
                MaterialPageRoute(
                  builder: (_) => LocationPermissionScreen(
                    cities: MockData.cities,
                    selectedCityId: _currentCity.id,
                    tempUnit: _settings.tempUnit,
                    onSelectCity: _selectCity,
                    onUseCoordinates: _useCoordinates,
                  ),
                ),
              );
            },
            onOpenSettings: () {
              Navigator.of(homeCtx).push(
                MaterialPageRoute(
                  builder: (_) => StatefulBuilder(
                    builder: (_, setSettingsRouteState) => SettingsProfileScreen(
                      user: _user,
                      settings: _settings,
                      chatCount: _threadsNotifier.value.length,
                      onUpdateSettings: (next) {
                        setState(() => _settings = next);
                        setSettingsRouteState(() {});
                      },
                      onAuthenticated: (name, email) {
                        setState(() {
                          _user = _user.copyWith(
                            isAuthenticated: true,
                            name: name,
                            email: email,
                          );
                        });
                        setSettingsRouteState(() {});
                      },
                      onClearChatHistory: () {
                        _clearAllThreads();
                        setSettingsRouteState(() {});
                      },
                      onLogout: () {
                        setState(() {
                          _user = _user.copyWith(isAuthenticated: false);
                        });
                        setSettingsRouteState(() {});
                      },
                    ),
                  ),
                ),
              );
            },
            onOpenChat: () => _openChatModal(homeCtx),
            onSelectPlace: (place) => _openPlaceDetails(homeCtx, place),
          ),
        ),
      ),
    );
  }
}
