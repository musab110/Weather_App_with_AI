import { useState } from "react";
import type { CityOption } from "../types";
import { formatTempShort } from "../utils/formatters";
import type { TempUnit } from "../types";

interface LocationPermissionProps {
  cities: CityOption[];
  selectedCityId: string;
  tempUnit: TempUnit;
  onSelectCity: (city: CityOption) => void;
  onUseCurrentCoords: (lat: number, lon: number) => Promise<void>;
  onDone: () => void;
}

export function LocationPermission({
  cities,
  selectedCityId,
  tempUnit,
  onSelectCity,
  onUseCurrentCoords,
  onDone,
}: LocationPermissionProps) {
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleRequestGps = () => {
    setLocating(true);
    setStatusMessage(null);

    if (!navigator.geolocation) {
      setLocating(false);
      setStatusMessage("المتصفح لا يدعم تحديد الموقع تلقائياً. اختر مدينتك يدوياً.");
      setShowCityPicker(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await onUseCurrentCoords(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        onDone();
      },
      () => {
        setLocating(false);
        setStatusMessage("لم نتمكن من الوصول لموقعك. يمكنك اختيار المدينة يدوياً أدناه.");
        setShowCityPicker(true);
      },
      { timeout: 6000 }
    );
  };

  const filteredCities = cities.filter(
    (c) =>
      c.name.includes(searchQuery.trim()) ||
      c.country.includes(searchQuery.trim()) ||
      c.fullName.includes(searchQuery.trim())
  );

  return (
    <div className="flex flex-col w-full items-center justify-center py-8 px-2 text-center min-h-[calc(100dvh-6rem)]">
      {/* Main Glassmorphic Permission Card (Stitch 14.html) */}
      <div className="w-full max-w-md bg-surface-container-low/95 backdrop-blur-xl border border-outline-variant/30 rounded-[28px] p-6 sm:p-8 shadow-2xl flex flex-col items-center relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-secondary-container/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-primary/10 blur-2xl pointer-events-none" />

        {/* Warm Location Icon with Soft Halo */}
        <div className="relative flex items-center justify-center my-4">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-secondary-container/20 via-tertiary-container/25 to-primary-container/25 blur-md" />
          <div className="absolute w-24 h-24 rounded-full bg-surface-card border border-outline-variant/30 shadow-lg flex items-center justify-center">
            <svg className="w-12 h-12 drop-shadow-md" fill="none" viewBox="0 0 48 48" aria-hidden="true">
              <defs>
                <linearGradient id="warmPinGrad" x1="8" x2="40" y1="4" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#feb300" />
                  <stop offset="55%" stopColor="#df714e" />
                  <stop offset="100%" stopColor="#7886ff" />
                </linearGradient>
              </defs>
              <path
                d="M24 4C15.1634 4 8 11.1634 8 20C8 31.25 22.14 42.68 23.16 43.48C23.65 43.87 24.35 43.87 24.84 43.48C25.86 42.68 40 31.25 40 20C40 11.1634 32.8366 4 24 4Z"
                fill="url(#warmPinGrad)"
              />
              <circle cx="24" cy="20" fill="#11131c" r="6" />
            </svg>
          </div>
          <svg className="absolute top-2 right-2 w-5 h-5 text-secondary" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
          </svg>
        </div>

        <h2 className="text-[22px] font-semibold text-on-surface mt-2 mb-2">
          فعّل خدمة الموقع الجغرافي
        </h2>

        <p className="text-sm text-on-surface-variant leading-relaxed mb-6 px-2">
          نحتاج إلى معرفة موقعك لعرض حالة الطقس الدقيقة في منطقتك واقتراح أفضل الأماكن القريبة منك.
        </p>

        {/* Feature Labels */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-7 text-xs font-medium text-on-surface-variant">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2m-7.07-15.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2m-15.66 5.66-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <span>طقس حي</span>
          </div>
          <span aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-tertiary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>اقتراحات ذكية</span>
          </div>
        </div>

        {statusMessage && (
          <div className="w-full mb-4 px-4 py-2.5 rounded-xl bg-surface-container-high text-xs text-secondary border border-outline-variant/30">
            {statusMessage}
          </div>
        )}

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={handleRequestGps}
          disabled={locating}
          className="w-full bg-primary hover:opacity-95 active:scale-[0.98] text-on-primary text-sm font-semibold py-3.5 px-6 rounded-full shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all min-h-[48px] disabled:opacity-70"
        >
          <span>{locating ? "جاري تحديد موقعك..." : "منح الصلاحية"}</span>
          {!locating && (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          )}
        </button>

        {/* Secondary Manual City Link */}
        <button
          type="button"
          onClick={() => setShowCityPicker((prev) => !prev)}
          className="mt-4 py-2.5 px-4 rounded-full text-sm font-semibold text-primary hover:bg-primary/10 active:scale-95 transition-all"
        >
          {showCityPicker ? "إخفاء قائمة المدن" : "اختيار المدينة يدوياً"}
        </button>

        {/* Manual City Selection List */}
        {showCityPicker && (
          <div className="w-full mt-5 pt-5 border-t border-outline-variant/30 flex flex-col gap-3 text-right">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مدينة (الرياض، جدة، العلا...)"
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/40 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto no-scrollbar">
              {filteredCities.map((city) => {
                const isSelected = city.id === selectedCityId;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onSelectCity(city);
                      onDone();
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border text-right transition-all ${
                      isSelected
                        ? "bg-primary/15 border-primary text-on-surface"
                        : "bg-surface-card border-outline-variant/30 text-on-surface-variant hover:border-primary/40 hover:text-on-surface"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-on-surface truncate">
                        {city.name}
                      </div>
                      <div className="text-[11px] text-outline truncate">
                        {city.defaultWeather.condition}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-primary tabular-nums shrink-0 mr-1">
                      {formatTempShort(city.defaultWeather.tempC, tempUnit)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
