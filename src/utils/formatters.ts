import type { TempUnit } from "../types";

export function formatTemp(tempC: number, unit: TempUnit): number {
  if (unit === "f") {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTempUnitLabel(unit: TempUnit): string {
  return unit === "f" ? "فهرنهايت" : "مئوية";
}

export function formatTempShort(tempC: number, unit: TempUnit): string {
  return `${formatTemp(tempC, unit)}°`;
}

export function formatDistanceAr(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} م`;
  }
  return `${km.toFixed(1).replace(/\.0$/, "")} كم`;
}

export function formatArabicDayName(dateStr: string, index: number): string {
  if (index === 0) return "اليوم";
  if (index === 1) return "غداً";
  try {
    const date = new Date(dateStr + "T12:00:00");
    return new Intl.DateTimeFormat("ar-SA", { weekday: "short" }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatNowTimeAr(): string {
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "الآن";
  }
}
