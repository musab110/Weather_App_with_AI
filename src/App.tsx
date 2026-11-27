import { useCallback, useEffect, useMemo, useState } from "react";
import { AiChatSheet } from "./components/AiChatSheet";
import { AuthScreens } from "./components/AuthScreens";
import { LocationPermission } from "./components/LocationPermission";
import { NearbyPlaces } from "./components/NearbyPlaces";
import { PlaceDetails } from "./components/PlaceDetails";
import { SettingsProfile } from "./components/SettingsProfile";
import { TopBar } from "./components/TopBar";
import { WeatherHero } from "./components/WeatherHero";
import { CITIES, INITIAL_CHAT_THREADS, PLACES } from "./data/citiesAndPlaces";
import type {
  AppSettings,
  ChatMessage,
  ChatThread,
  CityOption,
  Place,
  ScreenRoute,
  UserProfile,
  WeatherData,
} from "./types";
import { formatNowTimeAr } from "./utils/formatters";

const DEFAULT_SETTINGS: AppSettings = {
  tempUnit: "c",
  autoGps: true,
  rainAlerts: true,
  chatStyle: "concise",
  theme: "dark",
  language: "ar",
  cacheMb: 42,
};

const DEFAULT_USER: UserProfile = {
  isAuthenticated: true,
  name: "عبدالله السعيد",
  email: "abdullah@example.com",
  tierLabel: "مميز",
  savedCityIds: ["riyadh", "diriyah", "jeddah", "alula", "abha"],
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenRoute>("home");
  const [screenHistory, setScreenHistory] = useState<ScreenRoute[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>(() =>
    loadJson("ws_city_id", "riyadh")
  );
  const [customCity, setCustomCity] = useState<CityOption | null>(null);
  const [weatherByCity, setWeatherByCity] = useState<Record<string, WeatherData>>({});
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>("sahaba-cafe");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadJson("ws_favorites", ["naseem-cafe"])
  );

  const [user, setUser] = useState<UserProfile>(() =>
    loadJson("ws_user", DEFAULT_USER)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadJson("ws_settings", DEFAULT_SETTINGS)
  );

  const [threads, setThreads] = useState<ChatThread[]>(() =>
    loadJson("ws_chat_threads", INITIAL_CHAT_THREADS)
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    loadJson("ws_active_thread", INITIAL_CHAT_THREADS[0].id)
  );

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatFocusedPlace, setChatFocusedPlace] = useState<Place | null>(null);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);

  // Sync theme to <html>
  useEffect(() => {
    const applyTheme = () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const shouldUseDark =
        settings.theme === "dark" || (settings.theme === "auto" && prefersDark);
      document.documentElement.classList.toggle("dark", shouldUseDark);
    };
    applyTheme();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", applyTheme);
    return () => mq.removeEventListener("change", applyTheme);
  }, [settings.theme]);

  // Persist state
  useEffect(() => {
    localStorage.setItem("ws_city_id", JSON.stringify(selectedCityId));
  }, [selectedCityId]);

  useEffect(() => {
    localStorage.setItem("ws_favorites", JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem("ws_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("ws_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("ws_chat_threads", JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem("ws_active_thread", JSON.stringify(activeThreadId));
  }, [activeThreadId]);

  const currentCity = useMemo(() => {
    if (customCity && customCity.id === selectedCityId) {
      return customCity;
    }
    return CITIES.find((c) => c.id === selectedCityId) ?? CITIES[0];
  }, [customCity, selectedCityId]);

  const currentWeather = useMemo(() => {
    return weatherByCity[currentCity.id] ?? currentCity.defaultWeather;
  }, [weatherByCity, currentCity]);

  const fetchLiveWeather = useCallback(async (city: CityOption) => {
    setIsLoadingWeather(true);
    try {
      const res = await fetch(
        `/api/weather?lat=${encodeURIComponent(city.lat)}&lon=${encodeURIComponent(city.lon)}`
      );
      if (res.ok) {
        const data = (await res.json()) as WeatherData;
        setWeatherByCity((prev) => ({ ...prev, [city.id]: data }));
      }
    } catch {
      // Keep default/cached weather if offline
    } finally {
      setIsLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveWeather(currentCity);
  }, [currentCity, fetchLiveWeather]);

  const navigateTo = useCallback(
    (next: ScreenRoute) => {
      if (next === screen) return;
      setScreenHistory((prev) => [...prev, screen]);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [screen]
  );

  const handleBack = useCallback(() => {
    setScreenHistory((prev) => {
      if (prev.length === 0) {
        setScreen("home");
        return [];
      }
      const nextHistory = [...prev];
      const last = nextHistory.pop() ?? "home";
      setScreen(last);
      return nextHistory;
    });
  }, []);

  const selectedPlace = useMemo(() => {
    return PLACES.find((p) => p.id === selectedPlaceId) ?? PLACES[0];
  }, [selectedPlaceId]);

  const handleSelectPlace = (place: Place) => {
    setSelectedPlaceId(place.id);
    navigateTo("place-details");
  };

  const handleToggleFavorite = (placeId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(placeId) ? prev.filter((id) => id !== placeId) : [...prev, placeId]
    );
  };

  const handleSelectCity = (city: CityOption) => {
    setSelectedCityId(city.id);
  };

  const handleUseCurrentCoords = async (lat: number, lon: number) => {
    const gpsCity: CityOption = {
      id: "gps-current",
      name: "موقعي الحالي",
      country: "تم التحديد عبر GPS",
      fullName: "موقعي الحالي (GPS)",
      lat,
      lon,
      defaultWeather: currentCity.defaultWeather,
    };
    setCustomCity(gpsCity);
    setSelectedCityId(gpsCity.id);
    await fetchLiveWeather(gpsCity);
  };

  const handleCreateNewThread = () => {
    const id = `thread-${Date.now()}`;
    const newThread: ChatThread = {
      id,
      title: "محادثة جديدة",
      subtitle: `${formatNowTimeAr()} • ${currentCity.name}`,
      group: "today",
      cityId: currentCity.id,
      updatedAt: Date.now(),
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: "assistant",
          text: `مرحباً بك! أنا مساعدك الذكي للطقس والأماكن في ${currentCity.name}. كيف يمكنني مساعدتك اليوم؟`,
          timestampLabel: formatNowTimeAr(),
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(id);
  };

  const handleAppendMessages = (
    threadId: string,
    newMessages: ChatMessage[],
    newTitle?: string
  ) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const lastMsg = newMessages[newMessages.length - 1];
        return {
          ...t,
          title: newTitle || t.title,
          subtitle: `${lastMsg?.timestampLabel ?? "الآن"} • ${currentCity.name}`,
          updatedAt: Date.now(),
          messages: [...t.messages, ...newMessages],
        };
      })
    );
  };

  const handleClearAllThreads = () => {
    const freshId = `thread-${Date.now()}`;
    const freshThread: ChatThread = {
      id: freshId,
      title: "محادثة جديدة",
      subtitle: `${formatNowTimeAr()} • ${currentCity.name}`,
      group: "today",
      cityId: currentCity.id,
      updatedAt: Date.now(),
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: "assistant",
          text: "تم بدء محادثة جديدة. اسألني عن الطقس أو الأماكن القريبة!",
          timestampLabel: formatNowTimeAr(),
        },
      ],
    };
    setThreads([freshThread]);
    setActiveThreadId(freshId);
  };

  const handleAskAiAboutPlace = (place: Place) => {
    setChatFocusedPlace(place);
    setPendingChatPrompt(`أخبرني هل يناسب الطقس الحالي زيارة ${place.name} وما أفضل وقت للذهاب؟`);
    setIsChatOpen(true);
  };

  const screenTitle =
    screen === "home"
      ? "Weather Home"
      : screen === "place-details"
      ? selectedPlace.name
      : screen === "location"
      ? "صلاحية الموقع"
      : screen === "settings"
      ? "الإعدادات"
      : screen === "auth-gate"
      ? "تسجيل الدخول"
      : screen === "signup"
      ? "إنشاء حساب"
      : "تسجيل الدخول";

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-on-surface transition-colors">
      <TopBar
        title={screenTitle}
        currentScreen={screen}
        onNavigate={navigateTo}
        onBack={handleBack}
        user={user}
        cityName={currentCity.name}
        onOpenChat={() => {
          setChatFocusedPlace(null);
          setIsChatOpen(true);
        }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 pt-5 pb-24 sm:pb-12">
        {screen === "home" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Right column in RTL: Weather Hero & Forecast + Quick AI prompt card */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <WeatherHero
                city={currentCity}
                weather={currentWeather}
                tempUnit={settings.tempUnit}
                isLoading={isLoadingWeather}
                onOpenLocation={() => navigateTo("location")}
                onRefreshWeather={() => fetchLiveWeather(currentCity)}
              />

              {/* Desktop Smart Assistant Entry Card */}
              <div className="hidden lg:flex flex-col gap-3 rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-container to-primary text-on-primary flex items-center justify-center">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-on-surface">
                        مساعد طقس وشات الذكي
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        اقتراحات أماكن وملابس مخصصة حسب طقس {currentCity.name}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setChatFocusedPlace(null);
                    setIsChatOpen(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary-container to-[#3a4bdf] text-white text-sm font-semibold shadow-md shadow-primary-container/20 hover:opacity-95 active:scale-[0.98] transition-all"
                >
                  ابدأ محادثة ذكية الآن
                </button>
              </div>
            </div>

            {/* Left column in RTL: Nearby Places & Radius Filter */}
            <div className="lg:col-span-7">
              <NearbyPlaces
                places={PLACES}
                radiusKm={radiusKm}
                onRadiusChange={setRadiusKm}
                onSelectPlace={handleSelectPlace}
                favoriteIds={favoriteIds}
              />
            </div>
          </div>
        )}

        {screen === "place-details" && (
          <PlaceDetails
            place={selectedPlace}
            weather={currentWeather}
            tempUnit={settings.tempUnit}
            isFavorite={favoriteIds.includes(selectedPlace.id)}
            onToggleFavorite={handleToggleFavorite}
            onAskAiAboutPlace={handleAskAiAboutPlace}
          />
        )}

        {screen === "location" && (
          <LocationPermission
            cities={CITIES}
            selectedCityId={currentCity.id}
            tempUnit={settings.tempUnit}
            onSelectCity={handleSelectCity}
            onUseCurrentCoords={handleUseCurrentCoords}
            onDone={() => setScreen("home")}
          />
        )}

        {screen === "settings" && (
          <SettingsProfile
            user={user}
            settings={settings}
            cities={CITIES}
            selectedCityId={currentCity.id}
            chatCount={threads.length}
            onUpdateUser={(patch) => setUser((prev) => ({ ...prev, ...patch }))}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onSelectCity={handleSelectCity}
            onClearChatHistory={handleClearAllThreads}
            onLogout={() => {
              setUser((prev) => ({ ...prev, isAuthenticated: false }));
              navigateTo("auth-gate");
            }}
            onOpenAuth={() => navigateTo("auth-gate")}
          />
        )}

        {(screen === "auth-gate" || screen === "login" || screen === "signup") && (
          <AuthScreens
            mode={screen}
            onSwitchMode={navigateTo}
            onSuccess={(name, email) => {
              setUser((prev) => ({
                ...prev,
                isAuthenticated: true,
                name,
                email,
              }));
              setScreen("home");
              setScreenHistory([]);
            }}
            onDismiss={() => setScreen("home")}
          />
        )}
      </main>

      {/* Mobile & Tablet Floating AI Chat Action Button (Stitch 8.html) */}
      {(screen === "home" || screen === "place-details") && (
        <button
          type="button"
          onClick={() => {
            setChatFocusedPlace(screen === "place-details" ? selectedPlace : null);
            setIsChatOpen(true);
          }}
          aria-label="دردشة ذكية"
          className="fixed bottom-6 left-5 z-40 flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-primary-container to-[#3a4bdf] text-white shadow-xl shadow-primary-container/25 border border-white/20 active:scale-95 transition-all lg:hidden"
        >
          <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
          </svg>
          <span className="text-sm font-semibold tracking-wide whitespace-nowrap">
            دردشة ذكية
          </span>
        </button>
      )}

      {/* AI Chat Bottom Sheet & History Drawer */}
      <AiChatSheet
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        city={currentCity}
        weather={currentWeather}
        tempUnit={settings.tempUnit}
        places={PLACES}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={setActiveThreadId}
        onCreateNewThread={handleCreateNewThread}
        onAppendMessages={handleAppendMessages}
        onClearAllThreads={handleClearAllThreads}
        onOpenPlaceDetails={handleSelectPlace}
        chatStyle={settings.chatStyle}
        focusedPlace={chatFocusedPlace}
        pendingPrompt={pendingChatPrompt}
        onClearPendingPrompt={() => setPendingChatPrompt(null)}
      />
    </div>
  );
}
