import { useState } from "react";
import type { Place, PlaceCategory } from "../types";
import { formatDistanceAr } from "../utils/formatters";

interface NearbyPlacesProps {
  places: Place[];
  radiusKm: number;
  onRadiusChange: (km: number) => void;
  onSelectPlace: (place: Place) => void;
  favoriteIds: string[];
}

const CATEGORY_FILTERS: { id: "all" | PlaceCategory; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "restaurant", label: "مطاعم" },
  { id: "cafe", label: "مقاهي" },
  { id: "pharmacy", label: "صيدليات" },
  { id: "hospital", label: "مستشفيات" },
];

function CategoryIcon({ category }: { category: PlaceCategory }) {
  if (category === "restaurant") {
    return (
      <div className="w-12 h-12 rounded-2xl bg-[#feb300]/15 text-[#b87b00] dark:text-[#ffd799] border border-[#feb300]/30 flex items-center justify-center shrink-0">
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
        </svg>
      </div>
    );
  }
  if (category === "cafe") {
    return (
      <div className="w-12 h-12 rounded-2xl bg-[#df714e]/20 text-[#b84a27] dark:text-[#ffb59e] border border-[#df714e]/30 flex items-center justify-center shrink-0">
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
        </svg>
      </div>
    );
  }
  if (category === "pharmacy") {
    return (
      <div className="w-12 h-12 rounded-2xl bg-[#7886ff]/20 text-[#3a4bdf] dark:text-[#bdc2ff] border border-[#7886ff]/35 flex items-center justify-center shrink-0">
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 5h-2.64l1.14-3.14L17.62 1l-1.46 4H7.84L6.38 1 4.5 1.86 5.64 5H3c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V11h1c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zM6 19V11h12v8H6zm5-6h2v2h2v2h-2v2h-2v-2H9v-2h2v-2z" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#93000a]/20 dark:bg-[#93000a]/35 text-[#ba1a1a] dark:text-[#ffb4ab] border border-[#ffb4ab]/30 flex items-center justify-center shrink-0">
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z" />
      </svg>
    </div>
  );
}

export function NearbyPlaces({
  places,
  radiusKm,
  onRadiusChange,
  onSelectPlace,
  favoriteIds,
}: NearbyPlacesProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | PlaceCategory>("all");

  const filteredPlaces = places.filter((p) => {
    const withinRadius = p.distanceKm <= radiusKm;
    const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
    return withinRadius && matchesCat;
  });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="w-6 h-6 text-primary fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6.5 17.5l3.31-7.69L17.5 6.5l-3.31 7.69z" />
          </svg>
          <h2 className="text-[22px] font-semibold text-on-surface">أماكن قريبة</h2>
        </div>
        <span className="px-3.5 py-1 rounded-full bg-primary/15 text-primary text-sm font-semibold border border-primary/20 tabular-nums">
          {radiusKm} كم
        </span>
      </div>

      {/* Filter Radius Card */}
      <div className="rounded-2xl bg-surface-container-low p-4 shadow-xs border border-outline-variant/30 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-on-surface" htmlFor="radius-slider">
            نطاق البحث عن الأماكن
          </label>
          <span className="text-xs text-outline tabular-nums">5 - 20 كم</span>
        </div>
        <input
          id="radius-slider"
          type="range"
          min={5}
          max={20}
          step={1}
          value={radiusKm}
          onChange={(e) => onRadiusChange(Number(e.target.value))}
          className="w-full h-2 rounded-full bg-surface-container-high accent-primary-container cursor-pointer"
        />
        <div className="flex justify-between text-xs text-outline tabular-nums">
          <span>5 كم</span>
          <span>10 كم</span>
          <span>15 كم</span>
          <span>20 كم</span>
        </div>
      </div>

      {/* Interactive Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="تصنيف الأماكن"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {CATEGORY_FILTERS.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-all ${
                isActive
                  ? "bg-primary-container text-on-primary-container shadow-sm"
                  : "bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:text-on-surface"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Places List */}
      <div className="flex flex-col gap-2.5">
        {filteredPlaces.length === 0 ? (
          <div className="rounded-2xl bg-surface-card p-6 text-center border border-outline-variant/25">
            <p className="text-sm text-on-surface-variant mb-2">
              لا توجد أماكن ضمن نطاق {radiusKm} كم في هذا التصنيف.
            </p>
            <button
              type="button"
              onClick={() => {
                onRadiusChange(20);
                setSelectedCategory("all");
              }}
              className="px-4 py-2 rounded-full bg-primary/15 text-primary text-xs font-semibold hover:bg-primary/25 transition-colors"
            >
              توسيع النطاق إلى 20 كم
            </button>
          </div>
        ) : (
          filteredPlaces.map((place) => {
            const isFav = favoriteIds.includes(place.id);
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => onSelectPlace(place)}
                className="w-full text-right flex items-center justify-between gap-4 rounded-2xl bg-surface-card p-4 shadow-sm border border-outline-variant/25 hover:border-primary/40 hover:bg-surface-container transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CategoryIcon category={place.category} />
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-semibold text-on-surface truncate">
                        {place.name}
                      </h3>
                      {isFav && (
                        <svg
                          className="w-3.5 h-3.5 text-error fill-current shrink-0"
                          viewBox="0 0 24 24"
                          aria-label="مفضل"
                        >
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                      )}
                    </div>
                    <span className="text-sm text-on-surface-variant truncate">
                      {place.subtitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high/70 text-on-surface-variant shrink-0 border border-outline-variant/25">
                  <svg className="w-3.5 h-3.5 text-primary fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M21 3L3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z" />
                  </svg>
                  <span className="text-xs font-medium tabular-nums">
                    {formatDistanceAr(place.distanceKm)}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
