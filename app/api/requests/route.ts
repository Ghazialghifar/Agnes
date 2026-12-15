import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { createServiceClient } from "@/lib/supabase/server";
import { consultationRequestSchema } from "@/lib/validations/intake";
import { toWhatsAppNumber } from "@/lib/utils";
import { requestWhatsappUrl } from "@/lib/booking/whatsapp";
import { OUTDATED_DB_HINT } from "@/lib/services/query";
import {
  AREA_OPTIONS,
  SERVICE_COLUMNS,
  isRelationshipEligible,
  labelFrom,
  needsRelationshipStatus,
  toCatalogService,
} from "@/lib/services/catalog";

/**
 * Create a consultation request (service + personal data + screening), then
 * hand the client over to WhatsApp to agree on a time and arrange payment.
 * No time slot is reserved: the schedule is not fixed yet.
 */

const RPC_ERRORS: Record<string, { status: number; message: string }> = {
  SERVICE_UNAVAILABLE: { status: 400, message: "Layanan ini sedang tidak tersedia." },
  INVALID_ADDON: { status: 400, message: "Pilihan tambahan tidak tersedia untuk layanan ini." },
  ADDON_NOT_ELIGIBLE: {
    status: 400,
    message: "Tes kepribadian hanya untuk pasangan pranikah atau usia pernikahan maksimal 2 tahun.",
  },
  INVALID_CLIENT: { status: 400, message: "Data diri tidak valid." },
  SERVICE_NOT_ELIGIBLE: {
    status: 400,
    message:
      "Untuk permasalahan rumah tangga, layanan ini saat ini khusus usia pernikahan maksimal 2 tahun. Silakan hubungi kami lewat WhatsApp untuk berdiskusi.",
  },
};

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = consultationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Beberapa data belum lengkap atau tidak valid. Periksa kembali formulir." },
      { status: 400 },
    );
  }
  const { serviceId, request: details, client, intake, website } = parsed.data;
  if (website) return NextResponse.json({ error: "Permintaan ditolak." }, { status: 400 });

  let supabase: ReturnType<typeof createServiceClient>;
  try {
    supabase = createServiceClient();
  } catch {
    return NextResponse.json({ error: "Sistem pendaftaran belum terhubung ke database." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = hash(`request:${ip}`);
  const { data: allowed, error: rlError } = await supabase.rpc("rate_limit_hit", {
    p_key: `request:${ipHash}`,
    p_limit: 5,
    p_window_seconds: 600,
  });
  if (rlError) {
    console.error("rate_limit_hit failed", rlError.code);
    return NextResponse.json({ error: "Sistem sedang bermasalah. Silakan coba lagi." }, { status: 500 });
  }
  if (!allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Silakan tunggu beberapa menit lalu coba lagi." },
      { status: 429 },
    );
  }

  const [{ data: settings }, { data: serviceRow, error: serviceError }] = await Promise.all([
    supabase.from("practice_settings").select("min_client_age, underage_policy").eq("id", 1).maybeSingle(),
    supabase.from("services").select(SERVICE_COLUMNS).eq("id", serviceId).eq("active", true).maybeSingle(),
  ]);
  if (serviceError?.code === "42703") {
    console.error(OUTDATED_DB_HINT);
    return NextResponse.json(
      { error: "Sistem pendaftaran sedang diperbarui. Silakan coba lagi nanti atau hubungi kami lewat WhatsApp." },
      { status: 503 },
    );
  }
  if (!serviceRow) return NextResponse.json({ error: RPC_ERRORS.SERVICE_UNAVAILABLE!.message }, { status: 400 });
  const service = toCatalogService(serviceRow);

  const minAge = settings?.min_client_age ?? 18;
  if (client.age < minAge) {
    return NextResponse.json(
      {
        error:
          settings?.underage_policy ||
          `Pendaftaran online diperuntukkan bagi klien berusia ${minAge} tahun ke atas. Silakan hubungi psikolog terlebih dahulu.`,
      },
      { status: 400 },
    );
  }

  const needsRelationship = needsRelationshipStatus(service);
  if (needsRelationship && !details.relationship_status) {
    return NextResponse.json({ error: "Pilih status pernikahan terlebih dahulu." }, { status: 400 });
  }
  if (!isRelationshipEligible(service, details.relationship_status)) {
    return NextResponse.json({ error: RPC_ERRORS.SERVICE_NOT_ELIGIBLE!.message }, { status: 400 });
  }
  const isInPerson = service.delivery === "offline" || service.delivery === "flexible";

  const { data: result, error: rpcError } = await supabase.rpc("create_consultation_request", {
    p_service_id: serviceId,
    p_client: {
      full_name: client.full_name,
      email: client.email || null,
      phone: toWhatsAppNumber(client.phone),
      gender: client.gender,
      city: client.city,
      age: client.age,
      marital_status: client.marital_status,
    },
    p_intake: {
      consultation_categories: intake.categories.categories,
      initial_story: intake.screening.initial_story,
      problem_duration: intake.screening.problem_duration,
      problem_frequency: intake.screening.problem_frequency,
      last_occurrence: intake.screening.last_occurrence,
      problem_origin: intake.screening.problem_origin || null,
      coping_efforts: intake.screening.coping_efforts || null,
      previous_consultation: intake.screening.previous_consultation,
      previous_consultation_detail:
        intake.screening.previous_consultation === "yes" ? intake.screening.previous_consultation_detail || null : null,
      consultation_expectation: intake.screening.consultation_expectation,
      consents: { ...intake.consents, agreed_at: new Date().toISOString() },
      consent_ip_hash: ipHash,
      consent_user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
    },
    p_request: {
      addon_codes: details.addon_codes,
      relationship_status: needsRelationship ? details.relationship_status : null,
      preferred_area: isInPerson ? (details.preferred_area ?? null) : null,
      preferred_times: details.preferred_times,
      preferred_note: details.preferred_note || null,
    },
  });

  if (rpcError) {
    const code = Object.keys(RPC_ERRORS).find((k) => rpcError.message?.includes(k));
    const known = code ? RPC_ERRORS[code] : undefined;
    if (known) return NextResponse.json({ error: known.message, code }, { status: known.status });
    // Never log request bodies: they contain screening content.
    console.error("create_consultation_request failed", rpcError.code);
    return NextResponse.json({ error: "Gagal mengirim formulir. Silakan coba lagi." }, { status: 500 });
  }

  const r = result as {
    request_number: string;
    service_name: string;
    addons: { code: string; name: string; price: number }[];
    amount: number;
  };

  return NextResponse.json({
    requestNumber: r.request_number,
    serviceName: r.service_name,
    addons: r.addons,
    amount: r.amount,
    whatsappUrl: requestWhatsappUrl({
      requestNumber: r.request_number,
      clientName: client.full_name,
      serviceName: r.service_name,
      addons: r.addons,
      amount: r.amount,
      preferredTimes: details.preferred_times,
      preferredArea: isInPerson ? labelFrom(AREA_OPTIONS, details.preferred_area) : undefined,
      preferredNote: details.preferred_note,
    }),
  });
}
