import "server-only";

import { createServiceClient } from "@/lib/supabase/server";
import { addDays, todayWib, weekdayOf, wibClockOf, wibStartOfDay, wibTimeToDate } from "@/lib/datetime";
import type { ServiceType } from "@/types/database";

/**
 * Slot generator.
 *
 * For each WIB date in range:
 *   1. Working windows = date-specific overrides if any exist for that date
 *      (and service type), otherwise the weekly availability_rules.
 *   2. Inside each window, candidate starts are spaced by duration + buffer.
 *      A session must END inside the window; its trailing buffer may extend
 *      past it (the buffer only protects the next session).
 *   3. A candidate is dropped if [start, end + buffer) overlaps an existing
 *      active booking (whose busy interval already includes its own buffer),
 *      or [start, end) overlaps a blocked period for this service type.
 *   4. Booking window: start >= now + min_notice_hours and
 *      date <= today + max_advance_days.
 *
 * The database (create_booking_hold + exclusion constraint) re-validates
 * every reservation, so this is a display aid, not the source of truth.
 */

export interface AvailableSlot {
  /** WIB wall-clock start, "HH:mm" */
  time: string;
  startAt: string;
  endAt: string;
}

export interface DayAvailability {
  date: string;
  slots: AvailableSlot[];
}

interface Window {
  start_time: string;
  end_time: string;
  service_type: ServiceType | null;
}

interface Busy {
  start: number;
  end: number;
  kind: string;
  service_type: ServiceType | null;
}

const MAX_RANGE_DAYS = 62;

export async function getAvailableSlots(params: {
  serviceId: string;
  fromDate: string;
  toDate: string;
}): Promise<DayAvailability[]> {
  const supabase = createServiceClient();

  const [{ data: service }, { data: settings }, { data: rules }] = await Promise.all([
    supabase
      .from("services")
      .select("id, type, duration_minutes, buffer_minutes")
      .eq("id", params.serviceId)
      .eq("active", true)
      .maybeSingle(),
    supabase.from("practice_settings").select("min_notice_hours, max_advance_days").eq("id", 1).maybeSingle(),
    supabase.from("availability_rules").select("weekday, start_time, end_time, service_type").eq("active", true),
  ]);

  if (!service || !settings) return [];

  const today = todayWib();
  const lastBookable = addDays(today, settings.max_advance_days);
  const from = params.fromDate < today ? today : params.fromDate;
  let to = params.toDate > lastBookable ? lastBookable : params.toDate;
  if (to > addDays(from, MAX_RANGE_DAYS)) to = addDays(from, MAX_RANGE_DAYS);
  if (from > to) return [];

  const appliesTo = (t: ServiceType | null) => t === null || t === service.type;

  const { data: overrides } = await supabase
    .from("availability_overrides")
    .select("date, start_time, end_time, service_type")
    .gte("date", from)
    .lte("date", to);

  const rangeStart = wibStartOfDay(from);
  const rangeEnd = wibStartOfDay(addDays(to, 1));
  const { data: busyRows } = await supabase.rpc("get_busy_intervals", {
    p_from: rangeStart.toISOString(),
    p_to: rangeEnd.toISOString(),
  });

  const busy: Busy[] = (busyRows ?? []).map((b) => ({
    start: new Date(b.start_at).getTime(),
    end: new Date(b.end_at).getTime(),
    kind: b.kind,
    service_type: b.service_type,
  }));

  const minStart = Date.now() + settings.min_notice_hours * 60 * 60 * 1000;
  const durationMs = service.duration_minutes * 60 * 1000;
  const stepMs = (service.duration_minutes + service.buffer_minutes) * 60 * 1000;

  const days: DayAvailability[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const dayOverrides = (overrides ?? []).filter((o) => o.date === date && appliesTo(o.service_type));
    const windows: Window[] =
      dayOverrides.length > 0
        ? dayOverrides
        : (rules ?? []).filter((r) => r.weekday === weekdayOf(date) && appliesTo(r.service_type));

    const slots: AvailableSlot[] = [];
    for (const w of windows) {
      const windowEnd = wibTimeToDate(date, w.end_time).getTime();
      for (let start = wibTimeToDate(date, w.start_time).getTime(); start + durationMs <= windowEnd; start += stepMs) {
        const end = start + durationMs;
        const blockEnd = start + stepMs;
        if (start < minStart) continue;

        const conflict = busy.some((b) =>
          b.kind === "booking"
            ? start < b.end && blockEnd > b.start
            : appliesTo(b.service_type) && start < b.end && end > b.start,
        );
        if (conflict) continue;

        slots.push({
          time: wibClockOf(new Date(start)),
          startAt: new Date(start).toISOString(),
          endAt: new Date(end).toISOString(),
        });
      }
    }

    slots.sort((a, b) => a.startAt.localeCompare(b.startAt));
    const unique = slots.filter((s, i) => s.startAt !== slots[i - 1]?.startAt);
    if (unique.length > 0) days.push({ date, slots: unique });
  }

  return days;
}
