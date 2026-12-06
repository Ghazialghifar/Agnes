/**
 * Service catalog shared by public pages, the request form and the API.
 * Source of truth for prices is the `services` table; nothing here hardcodes a price.
 */

export type Delivery = "video" | "chat" | "offline" | "flexible";

export type ServiceAddon = {
  code: string;
  name: string;
  price: number;
  description: string;
  eligibleRelationshipStatus?: string[];
  eligibilityNote?: string;
};

export type CatalogService = {
  id: string;
  slug: string;
  name: string;
  delivery: Delivery;
  shortDescription: string;
  description: string;
  durationMinutes: number;
  price: number;
  priceUnit: string;
  sessionCount: number;
  highlights: string[];
  addons: ServiceAddon[];
  requestFlow: "counseling" | "seminar";
  meetingPlatform: string | null;
  location: string | null;
  terms: string;
};

export const SERVICE_COLUMNS =
  "id, slug, name, delivery, short_description, description, duration_minutes, price, price_unit, session_count, highlights, addons, request_flow, meeting_platform, location, terms";

type Row = {
  id: string;
  slug: string;
  name: string;
  delivery: Delivery;
  short_description: string;
  description: string;
  duration_minutes: number;
  price: number;
  price_unit: string;
  session_count: number;
  highlights: unknown;
  addons: unknown;
  request_flow: "counseling" | "seminar";
  meeting_platform: string | null;
  location: string | null;
  terms: string;
};

function parseAddons(value: unknown): ServiceAddon[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((a) => {
    if (!a || typeof a !== "object") return [];
    const o = a as Record<string, unknown>;
    if (typeof o.code !== "string" || typeof o.name !== "string" || typeof o.price !== "number") return [];
    return [
      {
        code: o.code,
        name: o.name,
        price: o.price,
        description: typeof o.description === "string" ? o.description : "",
        eligibleRelationshipStatus: Array.isArray(o.eligible_relationship_status)
          ? o.eligible_relationship_status.filter((x): x is string => typeof x === "string")
          : undefined,
        eligibilityNote: typeof o.eligibility_note === "string" ? o.eligibility_note : undefined,
      },
    ];
  });
}

export function toCatalogService(r: Row): CatalogService {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    delivery: r.delivery,
    shortDescription: r.short_description,
    description: r.description,
    durationMinutes: r.duration_minutes,
    price: r.price,
    priceUnit: r.price_unit,
    sessionCount: r.session_count,
    highlights: Array.isArray(r.highlights) ? r.highlights.filter((x): x is string => typeof x === "string") : [],
    addons: parseAddons(r.addons),
    requestFlow: r.request_flow,
    meetingPlatform: r.meeting_platform,
    location: r.location,
    terms: r.terms,
  };
}

export const DELIVERY_LABEL: Record<Delivery, string> = {
  video: "Online · video call",
  chat: "Online · chat",
  offline: "Tatap muka",
  flexible: "Online / tatap muka",
};

/** Tailwind classes for the small "sticker" on each service card. */
export const DELIVERY_TONE: Record<Delivery, string> = {
  video: "bg-lilac-100 text-lilac-800",
  chat: "bg-butter-100 text-butter-800",
  offline: "bg-mint-100 text-mint-800",
  flexible: "bg-peach-100 text-peach-800",
};

export const RELATIONSHIP_OPTIONS = [
  { value: "pranikah", label: "Pranikah (belum menikah)" },
  { value: "menikah_maks_2_tahun", label: "Menikah, maksimal 2 tahun" },
  { value: "menikah_lebih_2_tahun", label: "Menikah, lebih dari 2 tahun" },
] as const;

export const AREA_OPTIONS = [
  { value: "kota_bekasi", label: "Kota Bekasi" },
  { value: "kabupaten_bekasi", label: "Kabupaten Bekasi" },
  { value: "diskusikan", label: "Belum tahu, diskusikan dulu" },
] as const;

export const TIME_PREFERENCES = ["Pagi", "Siang", "Sore", "Malam", "Hari kerja", "Akhir pekan"] as const;

export function labelFrom(options: readonly { value: string; label: string }[], value: string | null | undefined) {
  return options.find((o) => o.value === value)?.label ?? "";
}
