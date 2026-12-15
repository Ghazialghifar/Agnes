import { formatInTimeZone } from "date-fns-tz";
import { id } from "date-fns/locale";

/**
 * The practice runs on WIB (Asia/Jakarta): fixed UTC+7, no daylight saving.
 * Because the offset never changes, conversions below use plain arithmetic
 * and do not depend on the server's or browser's local timezone.
 *
 * Conventions:
 *   - "ISO date"  = "YYYY-MM-DD" calendar date in WIB
 *   - "time"      = "HH:mm" (or "HH:mm:ss" from Postgres `time`) in WIB
 *   - instants    = Date objects / ISO timestamps (UTC)
 */
export const TZ = "Asia/Jakarta";
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function parseIsoDate(isoDate: string): [number, number, number] {
  const [y = NaN, m = NaN, d = NaN] = isoDate.split("-").map(Number);
  return [y, m, d];
}

/** UTC instant for a WIB wall-clock time on a WIB calendar date. */
export function wibTimeToDate(isoDate: string, time: string): Date {
  const [y, m, d] = parseIsoDate(isoDate);
  const [hh = 0, mm = 0] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0) - WIB_OFFSET_MS);
}

/** UTC instant of 00:00 WIB on the given date. */
export function wibStartOfDay(isoDate: string): Date {
  return wibTimeToDate(isoDate, "00:00");
}

/** WIB calendar date ("YYYY-MM-DD") of an instant. */
export function wibDateOf(instant: Date | string): string {
  const t = (typeof instant === "string" ? new Date(instant) : instant).getTime() + WIB_OFFSET_MS;
  return new Date(t).toISOString().slice(0, 10);
}

/** WIB wall-clock "HH:mm" of an instant. */
export function wibClockOf(instant: Date | string): string {
  const t = (typeof instant === "string" ? new Date(instant) : instant).getTime() + WIB_OFFSET_MS;
  return new Date(t).toISOString().slice(11, 16);
}

/** 0 = Sunday … 6 = Saturday, matching availability_rules.weekday. */
export function weekdayOf(isoDate: string): number {
  const [y, m, d] = parseIsoDate(isoDate);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = parseIsoDate(isoDate);
  return new Date(Date.UTC(y, m - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

export function todayWib(): string {
  return wibDateOf(new Date());
}

/** "10:00" → "10.00" (Indonesian time notation). */
export function displayClock(time: string): string {
  return time.slice(0, 5).replace(":", ".");
}

export function formatTimeWib(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "HH.mm", { locale: id });
}

export function formatDateShort(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "d MMM yyyy", { locale: id });
}

/** Accepts an instant or a WIB ISO date ("YYYY-MM-DD"). */
export function formatDateLong(isoOrDate: string): string {
  const instant = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate) ? wibTimeToDate(isoOrDate, "12:00") : new Date(isoOrDate);
  return formatInTimeZone(instant, TZ, "EEEE, d MMMM yyyy", { locale: id });
}

export function formatDateTimeWib(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "EEEE, d MMMM yyyy 'pukul' HH.mm", { locale: id });
}

export function formatDateTimeRangeWib(startIso: string, endIso: string): string {
  return `${formatDateTimeWib(startIso)}–${formatTimeWib(endIso)} WIB`;
}

export function formatFriendlyDate(iso: string): string {
  const date = wibDateOf(iso);
  const today = todayWib();
  if (date === today) return "Hari ini";
  if (date === addDays(today, 1)) return "Besok";
  return formatDateLong(iso);
}

/** Whole years between a date of birth and today (WIB). */
export function ageFromDateOfBirth(dob: string, today: string = todayWib()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [by, bm, bd] = parseIsoDate(dob);
  const [ty, tm, td] = parseIsoDate(today);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age -= 1;
  return age >= 0 && age < 130 ? age : null;
}
