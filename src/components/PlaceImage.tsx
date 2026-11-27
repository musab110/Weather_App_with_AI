import { useState } from "react";
import type { PlaceCategory } from "../types";

interface PlaceImageProps {
  src: string;
  alt: string;
  category: PlaceCategory;
  className?: string;
}

export function PlaceImage({ src, alt, category, className = "" }: PlaceImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    const gradient =
      category === "cafe"
        ? "from-[#df714e]/35 via-[#232530] to-[#feb300]/20"
        : category === "restaurant"
        ? "from-[#feb300]/35 via-[#232530] to-[#df714e]/20"
        : category === "pharmacy"
        ? "from-[#7886ff]/35 via-[#232530] to-[#bdc2ff]/20"
        : "from-[#93000a]/45 via-[#232530] to-[#ffb4ab]/20";

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${gradient} text-on-surface ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg className="w-8 h-8 opacity-80 mb-1" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
        </svg>
        <span className="text-xs font-medium opacity-80 px-2 text-center truncate max-w-full">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
