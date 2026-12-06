import { formatInTimeZone } from "date-fns-tz";
import { format, isToday, isTomorrow } from "date-fns";
import { id } from "date-fns/locale";

const TZ = "Asia/Jakarta";

export function toWib(date: Date | string): Date {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Date(d.toLocaleString("en-US", { timeZone: TZ }));
}

export function formatTimeWib(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "HH.mm", { locale: id });
}

export function formatDateShort(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "d MMM yyyy", { locale: id });
}

export function formatDateLong(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "EEEE, d MMMM yyyy", { locale: id });
}

export function formatDateTimeWib(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "EEEE, d MMMM yyyy 'pukul' HH.mm", { locale: id });
}

export function formatFriendlyDate(iso: string): string {
  const d = toWib(iso);
  if (isToday(d)) return "Hari ini";
  if (isTomorrow(d)) return "Besok";
  return formatDateLong(iso);
}

export function formatDateTimeRangeWib(startIso: string, endIso: string): string {
  const start = formatTimeWib(startIso);
  const end = formatTimeWib(endIso);
  return `${formatDateTimeWib(startIso)} – ${end} WIB`;
}

export function wibDateToIsoDate(wibDate: Date): string {
  return formatInTimeZone(wibDate, TZ, "yyyy-MM-dd");
}

export function isoDateToWibDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function wibStartOfDay(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
}

export function wibEndOfDay(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));
}

export function wibTimeToDate(isoDate: string, time: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh ?? 0, mm ?? 0, 0));
}

export function addDays(isoDate: string, days: number): string {
  const d = isoDateToWibDate(isoDate);
  d.setDate(d.getDate() + days);
  return wibDateToIsoDate(d);
}

export function todayWib(): string {
  return wibDateToIsoDate(toWib(new Date()));
}

export function isPastWib(iso: string): boolean {
  return new Date(iso) < new Date();
}
