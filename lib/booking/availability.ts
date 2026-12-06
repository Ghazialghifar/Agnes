import { createServiceClient } from "@/lib/supabase/server";
import { wibDateToIsoDate, wibTimeToDate, addDays, todayWib } from "@/lib/datetime";
import type { ServicesRow, AvailabilityRulesRow, ServiceType } from "@/types/database";

interface BusyInterval {
  start_at: string;
  end_at: string;
  kind: string;
  service_type: ServiceType | null;
}

interface RawRule {
  weekday: number;
  start_time: string;
  end_time: string;
  service_type: ServiceType | null;
}

export interface AvailableSlot {
  start: Date;
  end: Date;
  startWib: string;
  endWib: string;
}

export interface DayAvailability {
  date: string;
  weekday: number;
  slots: AvailableSlot[];
}

/**
 * Compute available slots for a given date range and service type.
 * Rules are fetched once; busy intervals are fetched per-day window.
 */
export async function getAvailableSlots(params: {
  serviceId: string;
  fromDate: string;
  toDate: string;
}): Promise<DayAvailability[]> {
  const supabase = createServiceClient();

  const { data: service, error: svcErr } = await supabase
    .from("services")
    .select("id, type, duration_minutes, buffer_minutes")
    .eq("id", params.serviceId)
    .eq("active", true)
    .single<ServicesRow>();

  if (svcErr || !service) return [];

  const { data: rules, error: rulesErr } = await supabase
    .from("availability_rules")
    .select("weekday, start_time, end_time, service_type")
    .eq("active", true)
    .returns<RawRule[]>();

  if (rulesErr || !rules?.length) return [];

  const applicableRules = rules.filter(
    (r) => r.service_type === null || r.service_type === service.type,
  );

  if (!applicableRules.length) return [];

  const days: DayAvailability[] = [];
  const minNoticeMs = 60 * 60 * 1000;
  const now = new Date();

  let cursor = params.fromDate;
  while (cursor <= params.toDate) {
    const d = new Date(cursor + "T00:00:00Z");
    const weekday = d.getDay();

    const dayRules = applicableRules.filter((r) => r.weekday === weekday);
    if (dayRules.length === 0) {
      cursor = addDays(cursor, 1);
      continue;
    }

    const dayStart = new Date(d);
    const dayEnd = new Date(d);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    const { data: busy } = await supabase.rpc("get_busy_intervals", {
      p_from: dayStart.toISOString(),
      p_to: dayEnd.toISOString(),
    });

    const slots = generateDaySlots({
      date: cursor,
      rules: dayRules,
      busy: busy ?? [],
      durationMinutes: service.duration_minutes,
      bufferMinutes: service.buffer_minutes,
      minStart: new Date(now.getTime() + minNoticeMs),
    });

    days.push({ date: cursor, weekday, slots });
    cursor = addDays(cursor, 1);
  }

  return days;
}

function generateDaySlots(params: {
  date: string;
  rules: RawRule[];
  busy: BusyInterval[];
  durationMinutes: number;
  bufferMinutes: number;
  minStart: Date;
}): AvailableSlot[] {
  const { date, rules, busy, durationMinutes, bufferMinutes, minStart } = params;
  const slots: AvailableSlot[] = [];
  const slotLength = durationMinutes + bufferMinutes;

  for (const rule of rules) {
    const [sh, sm] = rule.start_time.split(":").map(Number);
    const [eh, em] = rule.end_time.split(":").map(Number);

    let cursor = wibTimeToDate(date, rule.start_time);
    const endLimit = wibTimeToDate(date, rule.end_time);

    while (cursor < endLimit) {
      const slotEnd = new Date(cursor.getTime() + durationMinutes * 60 * 1000);
      const blockEnd = new Date(cursor.getTime() + slotLength * 60 * 1000);

      if (blockEnd > endLimit) break;

      const overlaps = busy.some((b) => {
        const bStart = new Date(b.start_at);
        const bEnd = new Date(b.end_at);
        return (
          (b.service_type === null || b.service_type === rule.service_type) &&
          ((cursor >= bStart && cursor < bEnd) ||
            (blockEnd > bStart && blockEnd <= bEnd) ||
            (cursor <= bStart && blockEnd >= bEnd))
        );
      });

      if (!overlaps && cursor >= minStart) {
        const startWib = `${String(sh).padStart(2, "0")}:${String(sm).padStart(2, "0")}`;
        const endHour = Math.floor(slotEnd.getTime() / (60 * 60 * 1000)) % 24;
        const endMin = Math.floor(slotEnd.getTime() / (60 * 1000)) % 60;
        slots.push({
          start: cursor,
          end: slotEnd,
          startWib: `${String(sh).padStart(2, "0")}.${String(sm).padStart(2, "0")}`,
          endWib: `${String(endHour).padStart(2, "0")}.${String(endMin).padStart(2, "0")}`,
        });
      }

      cursor = new Date(cursor.getTime() + slotLength * 60 * 1000);
    }
  }

  slots.sort((a, b) => a.start.getTime() - b.start.getTime());
  return slots;
}
