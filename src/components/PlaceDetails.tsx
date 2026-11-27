import { useState } from "react";
import type { Place, TempUnit, WeatherData } from "../types";
import { formatDistanceAr, formatTempShort } from "../utils/formatters";
import { PlaceImage } from "./PlaceImage";

interface PlaceDetailsProps {
  place: Place;
  weather: WeatherData;
  tempUnit: TempUnit;
  isFavorite: boolean;
  onToggleFavorite: (placeId: string) => void;
  onAskAiAboutPlace: (place: Place) => void;
}

export function PlaceDetails({
  place,
  weather,
  tempUnit,
  isFavorite,
  onToggleFavorite,
  onAskAiAboutPlace,
}: PlaceDetailsProps) {
  const [copied, setCopied] = useState(false);
  const [showDirectionsInfo, setShowDirectionsInfo] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(place.phone.replace(/\s+/g, ""));
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto pb-12">
      {/* Hero Image & Floating Badges */}
      <div className="relative w-full h-56 sm:h-72 rounded-2xl overflow-hidden shadow-lg border border-outline-variant/25 bg-surface-container">
        <PlaceImage
          src={place.imageUrl}
          alt={place.name}
          category={place.category}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e17] via-[#0c0e17]/40 to-transparent" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Rating */}
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#11131c]/80 backdrop-blur-md border border-white/15 shadow-md">
              <svg className="w-4 h-4 text-[#feb300] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
              <span className="text-sm font-semibold text-white tabular-nums">
                {place.rating}
              </span>
            </div>

            {/* Distance */}
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#11131c]/80 backdrop-blur-md border border-white/15 shadow-md">
              <svg className="w-4 h-4 text-[#bdc2ff] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
              <span className="text-xs font-medium text-white tabular-nums">
                {formatDistanceAr(place.distanceKm)}
              </span>
            </div>
          </div>

          {/* Favorite Toggle */}
          <button
            type="button"
            onClick={() => onToggleFavorite(place.id)}
            aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
            className="w-11 h-11 rounded-full bg-[#11131c]/80 backdrop-blur-md border border-white/15 shadow-md flex items-center justify-center text-white hover:text-error active:scale-90 transition-all"
          >
            <svg
              className={`w-5 h-5 ${
                isFavorite ? "fill-current text-[#ffb4ab]" : "fill-none stroke-current"
              }`}
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </button>
        </div>

        {/* Bottom Place Title */}
        <div className="absolute bottom-3.5 inset-x-4 flex flex-col">
          <h2 className="text-[22px] font-semibold text-white">{place.name}</h2>
          <p className="text-sm text-[#c5c5d8]">{place.subtitle}</p>
        </div>
      </div>

      {/* Smart Weather-Linked Recommendation Card */}
      <div className="mt-4 rounded-2xl bg-surface-container border border-primary/25 p-4 shadow-sm flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 shadow-sm">
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z" />
          </svg>
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-primary">
              توصية طقس وشات الذكية
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold tabular-nums">
              {formatTempShort(weather.tempC, tempUnit)} {weather.condition}
            </span>
          </div>
          <p className="text-sm text-on-surface leading-relaxed">{place.weatherTip}</p>
        </div>
      </div>

      {/* Place Information Card */}
      <div className="mt-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 shadow-sm flex flex-col gap-4">
        {/* Working Hours */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-on-surface-variant">ساعات العمل</span>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-primary font-medium">
                {place.isOpenNow ? "مفتوح الآن" : "مغلق حالياً"}
              </span>
              <span className="text-sm text-on-surface tabular-nums">· {place.hours}</span>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-on-surface-variant">العنوان</span>
            <span className="text-sm text-on-surface">{place.address}</span>
          </div>
        </div>

        {/* Phone Number */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-on-surface-variant">رقم الهاتف</span>
              <a
                href={`tel:${place.phone.replace(/\s+/g, "")}`}
                dir="ltr"
                className="text-sm text-on-surface hover:text-primary transition-colors text-right tabular-nums"
              >
                {place.phone}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyPhone}
            className="px-3.5 py-2 rounded-full bg-surface-container-high text-on-surface text-xs font-medium border border-outline-variant/30 hover:bg-surface-variant hover:text-primary active:scale-95 transition-all shrink-0 min-h-[38px]"
          >
            {copied ? "تم النسخ ✓" : "نسخ"}
          </button>
        </div>

        {/* Mini Location Map */}
        <div className="relative w-full h-36 rounded-xl overflow-hidden border border-outline-variant/30 shadow-sm bg-surface-container">
          <img
            src={place.mapImageUrl}
            alt={`خريطة موقع ${place.name}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0f111a]/40 pointer-events-none" />
          <div className="absolute bottom-2.5 right-3 px-3 py-1 rounded-full bg-[#11131c]/80 backdrop-blur-md text-xs text-white border border-white/15">
            {place.address}
          </div>
        </div>
      </div>

      {/* Directions inline panel if clicked */}
      {showDirectionsInfo && (
        <div className="mt-4 rounded-2xl bg-surface-card border border-primary/30 p-4 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-on-surface">
              المسار إلى {place.name}
            </span>
            <span className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              المسافة المقدرة: {formatDistanceAr(place.distanceKm)} · الوقت المتوقع بالسيارة{" "}
              {Math.max(4, Math.round(place.distanceKm * 2.2))} دقائق
            </span>
          </div>
          <a
            href={`https://maps.google.com/?q=${place.lat},${place.lon}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold whitespace-nowrap shrink-0 hover:brightness-110 transition-all"
          >
            فتح الخرائط
          </a>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setShowDirectionsInfo((prev) => !prev)}
          className="w-full py-3.5 px-6 rounded-full bg-primary-container text-on-primary-container text-sm font-semibold shadow-lg shadow-primary-container/20 flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all min-h-[48px]"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21.71 11.29l-9-9c-.39-.39-1.02-.39-1.41 0l-9 9c-.39.39-.39 1.02 0 1.41l9 9c.39.39 1.02.39 1.41 0l9-9c.39-.38.39-1.01 0-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z" />
          </svg>
          <span>الاتجاهات</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAiAboutPlace(place)}
          className="w-full py-3.5 px-6 rounded-full bg-surface-container-high border border-outline-variant/40 text-on-surface text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-variant hover:text-primary active:scale-[0.98] transition-all min-h-[48px]"
        >
          <svg className="w-5 h-5 fill-primary" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
          </svg>
          <span>اسأل الدردشة الذكية عن المكان</span>
        </button>
      </div>
    </div>
  );
}
