export type ScreenRoute =
  | "home"
  | "place-details"
  | "location"
  | "settings"
  | "auth-gate"
  | "login"
  | "signup";

export type PlaceCategory = "restaurant" | "cafe" | "pharmacy" | "hospital";

export interface Place {
  id: string;
  cityId: string;
  name: string;
  category: PlaceCategory;
  categoryLabel: string;
  subtitle: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  address: string;
  hours: string;
  isOpenNow: boolean;
  phone: string;
  imageUrl: string;
  mapImageUrl: string;
  weatherTip: string;
  lat: number;
  lon: number;
}

export interface ForecastDay {
  date: string;
  highC: number;
  lowC: number;
  condition: string;
  weatherCode: number;
}

export interface WeatherData {
  tempC: number;
  highC: number;
  lowC: number;
  humidity: number;
  windKmh: number;
  uvLabel: string;
  uvValue: number;
  condition: string;
  weatherCode: number;
  isDay: boolean;
  forecast: ForecastDay[];
  updatedAt: string;
}

export interface CityOption {
  id: string;
  name: string;
  country: string;
  fullName: string;
  lat: number;
  lon: number;
  defaultWeather: WeatherData;
}

export interface WeatherTipCard {
  timeLabel: string;
  tagLabel: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestampLabel: string;
  weatherTip?: WeatherTipCard | null;
  recommendedPlaceId?: string | null;
}

export type ThreadGroup = "today" | "yesterday" | "week";

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  group: ThreadGroup;
  cityId: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface UserProfile {
  isAuthenticated: boolean;
  name: string;
  email: string;
  tierLabel: string;
  savedCityIds: string[];
}

export type ThemeMode = "light" | "dark" | "auto";
export type TempUnit = "c" | "f";
export type ChatStyle = "concise" | "detailed" | "friendly";

export interface AppSettings {
  tempUnit: TempUnit;
  autoGps: boolean;
  rainAlerts: boolean;
  chatStyle: ChatStyle;
  theme: ThemeMode;
  language: "ar" | "en";
  cacheMb: number;
}
