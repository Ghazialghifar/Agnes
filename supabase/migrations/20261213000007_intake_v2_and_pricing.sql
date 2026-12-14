-- =============================================================================
-- Intake v2, per-hour pricing and marriage-service eligibility.
--
-- Requested by the psychologist (Desember 2026):
-- - Identity: nama lengkap, jenis kelamin, domisili, usia, status perkawinan.
--   Email is no longer asked; WhatsApp is the contact channel.
-- - Screening: eight questions (see lib/validations/intake.ts). Answers that
--   did not exist before get their own columns.
-- - Prices: online 150k/jam, tatap muka 250k/jam, chat 75k/jam, seminar 750k
--   (sekolah & komunitas only).
-- - Konseling pranikah: individu maupun pasangan. Permasalahan rumah tangga:
--   hanya usia pernikahan maksimal 2 tahun.
--
-- Safe to run once on a database that already has migrations 1-6.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Clients
-- ---------------------------------------------------------------------------
alter table public.clients alter column email drop not null;
alter table public.clients
  add column if not exists age smallint check (age is null or age between 10 and 100),
  add column if not exists marital_status text
    check (marital_status is null or marital_status in ('belum_menikah', 'menikah', 'cerai_hidup', 'cerai_mati'));
create index if not exists clients_phone_idx on public.clients (phone);

alter table public.consultation_requests alter column client_email drop not null;

-- ---------------------------------------------------------------------------
-- Screening answers
-- ---------------------------------------------------------------------------
-- No longer asked in the new form; old rows keep their values.
alter table public.intake_responses alter column daily_activity_impact drop not null;

-- Category chips are now optional and follow the ten "Area Pendampingan".
alter table public.intake_responses alter column consultation_categories set default '{}';
alter table public.intake_responses drop constraint if exists intake_responses_consultation_categories_check;
alter table public.intake_responses
  add constraint intake_responses_consultation_categories_check check (cardinality(consultation_categories) <= 10);

alter table public.intake_responses
  add column if not exists problem_frequency text
    check (problem_frequency is null or problem_frequency in ('daily', 'weekly', 'monthly', 'rarely')),
  add column if not exists last_occurrence text
    check (last_occurrence is null or last_occurrence in ('today', 'this_week', 'this_month', 'over_month')),
  add column if not exists problem_origin text
    check (problem_origin is null or char_length(problem_origin) <= 2000),
  add column if not exists coping_efforts text
    check (coping_efforts is null or char_length(coping_efforts) <= 2000),
  add column if not exists previous_consultation_detail text
    check (previous_consultation_detail is null or char_length(previous_consultation_detail) <= 500);

-- ---------------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------------
alter table public.services add column if not exists eligible_relationship_status text[];
comment on column public.services.eligible_relationship_status is
  'If set, the request form only accepts these relationship_status values for this service.';

update public.services set
  price = 150000,
  price_unit = 'per jam',
  short_description = 'Sesi video call dari tempat yang paling nyaman untukmu.',
  description = 'Sesi konseling individual melalui video call selama satu jam. Ruang untuk mengurai pikiran dan perasaan bersama psikolog, tanpa harus keluar rumah.'
where slug = 'konseling-online';

update public.services set
  price = 75000,
  price_unit = 'per jam',
  short_description = 'Bercerita lewat tulisan, bila kamu belum siap untuk bicara.',
  description = 'Sesi konseling individual melalui chat selama satu jam pada waktu yang disepakati. Cocok bila kamu lebih nyaman menuangkan perasaan lewat tulisan.'
where slug = 'konseling-chat';

update public.services set
  price = 250000,
  price_unit = 'per jam',
  short_description = 'Bertemu langsung di area Kota dan Kabupaten Bekasi.',
  description = 'Sesi konseling individual secara tatap muka selama satu jam. Lokasi disepakati bersama di area Kota Bekasi atau Kabupaten Bekasi, agar kamu tetap nyaman dan privasimu terjaga.'
where slug = 'konseling-offline';

-- Price of the couple package is unchanged on purpose.
update public.services set
  name = 'Konseling Pranikah & Pernikahan',
  short_description = 'Untuk yang sedang bersiap menikah, atau pasangan di dua tahun pertama pernikahan.',
  description = 'Konseling pranikah tersedia bagi individu maupun pasangan yang sedang mempersiapkan pernikahan. Untuk permasalahan rumah tangga, layanan saat ini ditujukan bagi pasangan dengan usia pernikahan maksimal 2 tahun.',
  eligible_relationship_status = array['pranikah', 'menikah_maks_2_tahun']
where slug = 'konseling-pasangan';

update public.services set
  price = 750000,
  price_unit = 'per seminar',
  short_description = 'Edukasi kesehatan mental, parenting, pendidikan, dan pengembangan diri.',
  description = 'Seminar edukasi seputar kesehatan mental, parenting, pendidikan, dan pengembangan diri. Saat ini hanya menerima undangan dari sekolah dan komunitas.'
where slug = 'seminar';

-- ---------------------------------------------------------------------------
-- create_consultation_request: same signature, new fields.
-- Clients are matched by email when given, otherwise by WhatsApp number.
-- ---------------------------------------------------------------------------
create or replace function public.create_consultation_request(
  p_service_id uuid,
  p_client jsonb,
  p_intake jsonb,
  p_request jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_service public.services%rowtype;
  v_settings public.practice_settings%rowtype;
  v_email text := nullif(lower(trim(coalesce(p_client ->> 'email', ''))), '');
  v_phone text := nullif(trim(coalesce(p_client ->> 'phone', '')), '');
  v_relationship text := nullif(p_request ->> 'relationship_status', '');
  v_age smallint := nullif(p_client ->> 'age', '')::smallint;
  v_client_id uuid;
  v_number text;
  v_code text;
  v_addon jsonb;
  v_addons jsonb := '[]'::jsonb;
  v_amount integer;
  v_request_id uuid;
begin
  select * into v_settings from public.practice_settings where id = 1;
  if not found then
    raise exception 'SETTINGS_MISSING';
  end if;

  select * into v_service from public.services
   where id = p_service_id and active and request_flow = 'counseling';
  if not found then
    raise exception 'SERVICE_UNAVAILABLE';
  end if;

  if v_phone is null or coalesce(trim(p_client ->> 'full_name'), '') = '' then
    raise exception 'INVALID_CLIENT';
  end if;

  if v_service.eligible_relationship_status is not null
     and not (coalesce(v_relationship, '') = any (v_service.eligible_relationship_status)) then
    raise exception 'SERVICE_NOT_ELIGIBLE';
  end if;

  -- Add-ons: only codes defined on the service; prices come from the database.
  v_amount := v_service.price;
  for v_code in
    select distinct c from jsonb_array_elements_text(coalesce(p_request -> 'addon_codes', '[]'::jsonb)) as t(c)
  loop
    v_addon := null;
    select e.value into v_addon
      from jsonb_array_elements(v_service.addons) as e(value)
     where e.value ->> 'code' = v_code;
    if v_addon is null then
      raise exception 'INVALID_ADDON';
    end if;
    if v_addon ? 'eligible_relationship_status'
       and not ((v_addon -> 'eligible_relationship_status') ? coalesce(v_relationship, '')) then
      raise exception 'ADDON_NOT_ELIGIBLE';
    end if;
    v_addons := v_addons || jsonb_build_array(jsonb_build_object(
      'code', v_code, 'name', v_addon ->> 'name', 'price', (v_addon ->> 'price')::integer));
    v_amount := v_amount + (v_addon ->> 'price')::integer;
  end loop;

  if v_email is not null then
    select id into v_client_id from public.clients where email = v_email;
  end if;
  if v_client_id is null then
    select id into v_client_id from public.clients where phone = v_phone order by updated_at desc limit 1;
  end if;

  if v_client_id is null then
    insert into public.clients (full_name, nickname, email, phone, date_of_birth, gender, city, occupation, age,
                                marital_status, last_booking_at)
    values (
      p_client ->> 'full_name',
      nullif(p_client ->> 'nickname', ''),
      v_email,
      v_phone,
      nullif(p_client ->> 'date_of_birth', '')::date,
      nullif(p_client ->> 'gender', ''),
      nullif(p_client ->> 'city', ''),
      nullif(p_client ->> 'occupation', ''),
      v_age,
      nullif(p_client ->> 'marital_status', ''),
      now()
    )
    returning id into v_client_id;
  else
    update public.clients c set
      full_name = p_client ->> 'full_name',
      nickname = coalesce(nullif(p_client ->> 'nickname', ''), c.nickname),
      email = coalesce(v_email, c.email),
      phone = v_phone,
      date_of_birth = coalesce(nullif(p_client ->> 'date_of_birth', '')::date, c.date_of_birth),
      gender = coalesce(nullif(p_client ->> 'gender', ''), c.gender),
      city = coalesce(nullif(p_client ->> 'city', ''), c.city),
      occupation = coalesce(nullif(p_client ->> 'occupation', ''), c.occupation),
      age = coalesce(v_age, c.age),
      marital_status = coalesce(nullif(p_client ->> 'marital_status', ''), c.marital_status),
      last_booking_at = now()
    where c.id = v_client_id;
  end if;

  loop
    v_number := 'KA-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
      || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
    exit when not exists (select 1 from public.consultation_requests where request_number = v_number);
  end loop;

  insert into public.consultation_requests (
    request_number, client_id, service_id, service_name, service_delivery, base_price, addons, amount,
    client_name, client_email, client_phone, relationship_status, preferred_area, preferred_times, preferred_note
  ) values (
    v_number, v_client_id, v_service.id, v_service.name, v_service.delivery, v_service.price, v_addons, v_amount,
    p_client ->> 'full_name', v_email, v_phone, v_relationship,
    nullif(p_request ->> 'preferred_area', ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_request -> 'preferred_times', '[]'::jsonb))), '{}'),
    nullif(left(p_request ->> 'preferred_note', 300), '')
  )
  returning id into v_request_id;

  insert into public.intake_responses (
    request_id, client_id, consultation_categories, other_category, initial_story,
    problem_duration, daily_activity_impact, previous_consultation, consultation_expectation,
    problem_frequency, last_occurrence, problem_origin, coping_efforts, previous_consultation_detail,
    extra_answers, consent_version, consent_timestamp, consents, consent_ip_hash, consent_user_agent,
    retention_until
  ) values (
    v_request_id,
    v_client_id,
    coalesce(array(select jsonb_array_elements_text(coalesce(p_intake -> 'consultation_categories', '[]'::jsonb))), '{}'),
    nullif(p_intake ->> 'other_category', ''),
    p_intake ->> 'initial_story',
    p_intake ->> 'problem_duration',
    nullif(p_intake ->> 'daily_activity_impact', ''),
    p_intake ->> 'previous_consultation',
    nullif(p_intake ->> 'consultation_expectation', ''),
    nullif(p_intake ->> 'problem_frequency', ''),
    nullif(p_intake ->> 'last_occurrence', ''),
    nullif(p_intake ->> 'problem_origin', ''),
    nullif(p_intake ->> 'coping_efforts', ''),
    nullif(p_intake ->> 'previous_consultation_detail', ''),
    '{}'::jsonb,
    v_settings.consent_version,
    now(),
    p_intake -> 'consents',
    p_intake ->> 'consent_ip_hash',
    left(p_intake ->> 'consent_user_agent', 300),
    ((now() at time zone 'Asia/Jakarta')::date + make_interval(months => v_settings.intake_retention_months))::date
  );

  insert into public.audit_logs (actor_type, action, entity_type, entity_id, metadata)
  values ('client', 'request.created', 'consultation_request', v_request_id::text,
    jsonb_build_object('service', v_service.slug, 'addons', v_addons));

  return jsonb_build_object(
    'request_id', v_request_id,
    'request_number', v_number,
    'service_name', v_service.name,
    'addons', v_addons,
    'amount', v_amount
  );
end;
$$;

revoke all on function public.create_consultation_request(uuid, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.create_consultation_request(uuid, jsonb, jsonb, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- Keep-alive for the Supabase Free plan (called once a day by a cron job).
-- A real query is needed: Supabase pauses free projects with too little
-- database activity over a week.
-- ---------------------------------------------------------------------------
create or replace function public.keep_alive()
returns integer
language sql
security definer
set search_path = ''
as $$
  select count(*)::integer from public.services where active;
$$;

revoke all on function public.keep_alive() from public, anon, authenticated;
grant execute on function public.keep_alive() to service_role;
