import type { CityOption, TempUnit, WeatherData } from "../types";
import {
  formatArabicDayName,
  formatTemp,
  formatTempShort,
  formatTempUnitLabel,
} from "../utils/formatters";

interface WeatherHeroProps {
  city: CityOption;
  weather: WeatherData;
  tempUnit: TempUnit;
  isLoading: boolean;
  onOpenLocation: () => void;
  onRefreshWeather: () => void;
}

export function WeatherHero({
  city,
  weather,
  tempUnit,
  isLoading,
  onOpenLocation,
  onRefreshWeather,
}: WeatherHeroProps) {
  const isRainy = weather.weatherCode >= 51;
  const isCloudy = weather.weatherCode >= 2 && weather.weatherCode < 51;

  return (
    <div className="flex flex-col gap-4">
      {/* Main Weather Hero Card (Matches Stitch 8.html warm golden-amber hero) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#feb300]/95 via-[#ffdeac] to-[#ffd285] p-5 sm:p-6 shadow-lg shadow-black/25 text-[#281900]">
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-8 w-44 h-44 rounded-full bg-amber-400/25 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-start justify-between gap-4">
          {/* Text Info */}
          <div className="flex flex-col gap-1 min-w-0">
            <button
              type="button"
              onClick={onOpenLocation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11131c]/20 hover:bg-[#11131c]/30 backdrop-blur-md w-fit border border-black/10 transition-colors min-h-[36px] active:scale-95"
              title="تغيير المدينة أو تفعيل الموقع"
            >
              <svg
                className="w-4 h-4 text-[#604100] shrink-0 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
              <span className="text-xs text-[#281900] font-semibold truncate">
                {city.fullName}
              </span>
              <svg
                className="w-3.5 h-3.5 text-[#604100] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-[48px] sm:text-[54px] font-bold tracking-tight text-[#281900] leading-none tabular-nums">
                {formatTemp(weather.tempC, tempUnit)}°
              </span>
              <span className="text-base text-[#604100] font-semibold">
                {formatTempUnitLabel(tempUnit)}
              </span>
            </div>

            <p className="text-lg font-semibold text-[#281900] mt-1">
              {weather.condition}
            </p>
            <p className="text-sm text-[#604100] font-medium tabular-nums">
              العظمى {formatTempShort(weather.highC, tempUnit)} · الصغرى{" "}
              {formatTempShort(weather.lowC, tempUnit)}
            </p>
          </div>

          {/* Animated Weather Visual Graphic */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="relative flex items-center justify-center w-24 h-24 mt-1">
              <div className="absolute inset-0 rounded-full bg-amber-400/35 blur-xl" />
              {isRainy ? (
                <svg aria-hidden="true" className="w-24 h-24 drop-shadow-md" viewBox="0 0 100 100">
                  <path
                    d="M28 58h44a14 14 0 0 0 2-27.8A18 18 0 0 0 39 24a15 15 0 0 0-11 34Z"
                    fill="#3a4bdf"
                  />
                  <line x1="36" y1="66" x2="32" y2="78" stroke="#192dc8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="50" y1="66" x2="46" y2="80" stroke="#192dc8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="64" y1="66" x2="60" y2="78" stroke="#192dc8" strokeWidth="4" strokeLinecap="round" />
                </svg>
              ) : isCloudy ? (
                <svg aria-hidden="true" className="w-24 h-24 drop-shadow-md" viewBox="0 0 100 100">
                  <circle cx="62" cy="36" r="16" fill="#f59e0b" />
                  <path
                    d="M26 68h46a13 13 0 0 0 2-25.8A17 17 0 0 0 41 36a14 14 0 0 0-15 32Z"
                    fill="#fff8eb"
                    opacity="0.92"
                  />
                </svg>
              ) : (
                <svg aria-hidden="true" className="w-24 h-24 drop-shadow-md" viewBox="0 0 100 100">
                  <g transform="translate(50,50)">
                    <g>
                      <animateTransform
                        attributeName="transform"
                        dur="30s"
                        from="0"
                        repeatCount="indefinite"
                        to="360"
                        type="rotate"
                      />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="0" x2="0" y1="-42" y2="-32" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="0" x2="0" y1="32" y2="42" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="-42" x2="-32" y1="0" y2="0" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="32" x2="42" y1="0" y2="0" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="-30" x2="-23" y1="-30" y2="-23" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="23" x2="30" y1="23" y2="30" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="-30" x2="-23" y1="30" y2="23" />
                      <line stroke="#7e5700" strokeLinecap="round" strokeWidth="4.5" x1="23" x2="30" y1="-23" y2="-30" />
                    </g>
                    <circle cx="0" cy="0" fill="#f59e0b" r="21" />
                    <circle cx="-5" cy="-5" fill="#fde68a" opacity="0.6" r="7" />
                  </g>
                </svg>
              )}
            </div>

            <button
              type="button"
              onClick={onRefreshWeather}
              disabled={isLoading}
              aria-label="تحديث بيانات الطقس"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#11131c]/15 hover:bg-[#11131c]/25 text-xs font-medium text-[#281900] transition-colors disabled:opacity-50"
            >
              <svg
                className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span>{isLoading ? "تحديث..." : "تحديث"}</span>
            </button>
          </div>
        </div>

        {/* Weather Stats Strip */}
        <div className="relative z-10 mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-[#11131c]/75 backdrop-blur-md p-3 text-[#e1e1ef] border border-white/10 shadow-xs">
          {/* Humidity */}
          <div className="flex flex-col items-center justify-center gap-1 py-1">
            <svg className="w-5 h-5 text-[#bdc2ff] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
            <span className="text-xs text-[#c5c5d8]">الرطوبة</span>
            <span className="text-sm font-semibold text-white tabular-nums">
              {weather.humidity}%
            </span>
          </div>

          {/* Wind */}
          <div className="flex flex-col items-center justify-center gap-1 py-1 border-x border-white/15">
            <svg className="w-5 h-5 text-[#bdc2ff] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14.5 17c0 1.65-1.35 3-3 3s-3-1.35-3-3h2c0 .55.45 1 1 1s1-.45 1-1-.45-1-1-1H2v-2h9.5c1.65 0 3 1.35 3 3zm4.5-9c0 1.65-1.35 3-3 3H2v-2h14c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1h-2c0-1.65 1.35-3 3-3s3 1.35 3 3zm-2.5 4c1.38 0 2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5H2v-2h14.5c.28 0 .5-.22.5-.5s-.22-.5-.5-.5H9v-2h7.5z" />
            </svg>
            <span className="text-xs text-[#c5c5d8]">الرياح</span>
            <span className="text-sm font-semibold text-white tabular-nums">
              {weather.windKmh} كم/س
            </span>
          </div>

          {/* UV Index */}
          <div className="flex flex-col items-center justify-center gap-1 py-1">
            <svg className="w-5 h-5 text-[#ffd799] fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z" />
            </svg>
            <span className="text-xs text-[#c5c5d8]">الأشعة</span>
            <span className="text-sm font-semibold text-white">{weather.uvLabel}</span>
          </div>
        </div>
      </section>

      {/* Compact 5-Day Forecast Strip */}
      {weather.forecast.length > 0 && (
        <section className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-on-surface">توقعات الأيام القادمة</h2>
            <span className="text-xs text-outline">محدثة لحظياً</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {weather.forecast.slice(0, 5).map((day, idx) => (
              <div
                key={day.date}
                className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-1.5 text-center transition-colors ${
                  idx === 0
                    ? "bg-primary/15 border border-primary/25"
                    : "bg-surface-card/70 border border-outline-variant/20"
                }`}
              >
                <span className="text-xs font-medium text-on-surface-variant mb-1">
                  {formatArabicDayName(day.date, idx)}
                </span>
                <span className="text-sm font-bold text-on-surface tabular-nums">
                  {formatTempShort(day.highC, tempUnit)}
                </span>
                <span className="text-xs text-outline tabular-nums">
                  {formatTempShort(day.lowC, tempUnit)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
