-- =============================================================================
-- Consultation requests (no slot picking yet).
--
-- The schedule is not final, so clients now: choose a service -> fill personal
-- data -> fill screening -> continue on WhatsApp to agree on a time and pay.
-- A request stores who asked for what; the psychologist tracks it in the
-- dashboard (new -> contacted -> scheduled -> completed / cancelled).
--
-- The slot-based booking engine (bookings, create_booking_hold, ...) stays in
-- place, unused, for when a fixed schedule is introduced.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Practice identity
-- ---------------------------------------------------------------------------
update public.practice_settings
   set brand_name = 'Psikolog Agnes',
       psychologist_name = 'Gusniar Octora Azhari',
       psychologist_title = 'M.Psi., Psikolog',
       contact_email = 'agnesgusniar28@gmail.com',
       whatsapp_number = '6285845496371',
       instagram_url = 'https://instagram.com/agnira_',
       practice_address = 'Lokasi fleksibel di Kota Bekasi dan Kabupaten Bekasi, disepakati bersama klien.'
 where id = 1;

-- ---------------------------------------------------------------------------
-- Services: presentation fields for non-standard services
-- ---------------------------------------------------------------------------
alter table public.services
  add column if not exists delivery text not null default 'video'
    check (delivery in ('video', 'chat', 'offline', 'flexible')),
  add column if not exists price_unit text not null default 'per sesi',
  add column if not exists session_count integer not null default 1 check (session_count between 1 and 20),
  add column if not exists highlights jsonb not null default '[]'::jsonb check (jsonb_typeof(highlights) = 'array'),
  add column if not exists addons jsonb not null default '[]'::jsonb check (jsonb_typeof(addons) = 'array'),
  add column if not exists request_flow text not null default 'counseling'
    check (request_flow in ('counseling', 'seminar'));

comment on column public.services.addons is
  'Optional paid extras: [{code, name, price, description, eligible_relationship_status?: text[]}]. Prices are read from here, never from the client.';

insert into public.services
  (slug, name, type, delivery, short_description, description, duration_minutes, buffer_minutes, price, price_unit,
   session_count, highlights, addons, request_flow, meeting_platform, location, terms, sort_order, active)
values
  ('konseling-online', 'Konseling Online', 'online', 'video',
   'Ngobrol tatap muka lewat video call dari tempat yang nyaman buatmu.',
   'Sesi konseling individual lewat video call untuk membantu kamu mengurai pikiran, perasaan, dan situasi yang sedang dihadapi, dari tempat yang nyaman buatmu.',
   60, 0, 150000, 'per sesi', 1, '[]'::jsonb, '[]'::jsonb, 'counseling', 'Google Meet / Zoom', null,
   'Pastikan koneksi internet stabil dan kamu berada di ruang yang privat selama sesi.', 1, true),

  ('konseling-chat', 'Konseling Chat', 'online', 'chat',
   'Belum siap video call? Mulai dulu lewat chat.',
   'Sesi konseling individual melalui chat selama 1 jam. Cocok kalau kamu lebih nyaman menulis atau belum siap bicara lewat suara dan video.',
   60, 0, 75000, 'per jam', 1, '[]'::jsonb, '[]'::jsonb, 'counseling', 'Chat', null,
   'Sesi berlangsung 1 jam pada waktu yang disepakati. Pastikan kamu bisa fokus selama sesi.', 2, true),

  ('konseling-offline', 'Konseling Tatap Muka', 'offline', 'offline',
   'Ketemu langsung di area Kota Bekasi atau Kabupaten Bekasi.',
   'Sesi konseling individual secara tatap muka. Lokasi fleksibel di area Kota Bekasi dan Kabupaten Bekasi, dan bisa didiskusikan bersama supaya kamu tetap nyaman dan privasimu terjaga.',
   60, 0, 250000, 'per sesi', 1, '[]'::jsonb, '[]'::jsonb, 'counseling', null,
   'Kota Bekasi & Kabupaten Bekasi (lokasi disepakati bersama)',
   'Lokasi dan jam dikonfirmasi lewat WhatsApp. Harap datang tepat waktu; keterlambatan tidak menambah durasi sesi.', 3, true),

  ('konseling-pasangan', 'Konseling Pasangan & Pranikah', 'offline', 'flexible',
   'Paket 3 sesi untuk pasangan menikah atau yang sedang bersiap menikah.',
   'Paket konseling pernikahan dalam 3 sesi di hari yang berbeda, supaya tiap pihak punya ruang aman untuk bercerita sebelum duduk bersama.',
   60, 0, 800000, 'paket 3 sesi', 3,
   '["Sesi 1: konseling individual bersama istri", "Sesi 2: konseling individual bersama suami", "Sesi 3: konseling bersama sebagai pasangan"]'::jsonb,
   '[{"code": "mcmi", "name": "Tes kepribadian (MCMI)", "price": 200000, "description": "Membantu kamu dan pasangan mengenali karakter dan pola kepribadian masing-masing, cara menghadapi masalah, pola komunikasi, dan hal-hal yang dapat memengaruhi hubungan pernikahan.", "eligible_relationship_status": ["pranikah", "menikah_maks_2_tahun"], "eligibility_note": "Khusus pasangan pranikah atau usia pernikahan maksimal 2 tahun."}]'::jsonb,
   'counseling', null, null,
   'Ketiga sesi dijadwalkan di hari yang berbeda dan disepakati lewat WhatsApp.', 4, true),

  ('seminar', 'Seminar & Edukasi', 'offline', 'flexible',
   'Untuk sekolah dan komunitas: kesehatan mental, parenting, pendidikan, pengembangan diri.',
   'Seminar edukasi seputar kesehatan mental, parenting, pendidikan, dan pengembangan diri. Saat ini hanya menerima undangan dari sekolah dan komunitas (tidak untuk perusahaan).',
   60, 0, 750000, 'per seminar', 1,
   '["Kesehatan mental", "Parenting", "Pendidikan", "Pengembangan diri"]'::jsonb,
   '[]'::jsonb, 'seminar', null, 'Kota/Kabupaten Bekasi dan sekitarnya (disepakati)',
   'Hanya untuk sekolah dan komunitas. Detail acara dibahas lewat WhatsApp.', 5, true)
on conflict (slug) do update set
  name = excluded.name,
  type = excluded.type,
  delivery = excluded.delivery,
  short_description = excluded.short_description,
  description = excluded.description,
  duration_minutes = excluded.duration_minutes,
  price = excluded.price,
  price_unit = excluded.price_unit,
  session_count = excluded.session_count,
  highlights = excluded.highlights,
  addons = excluded.addons,
  request_flow = excluded.request_flow,
  meeting_platform = excluded.meeting_platform,
  location = excluded.location,
  terms = excluded.terms,
  sort_order = excluded.sort_order,
  active = excluded.active;

-- ---------------------------------------------------------------------------
-- Consultation requests
-- ---------------------------------------------------------------------------
create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  -- Snapshot at request time (price may change later).
  service_name text not null,
  service_delivery text not null,
  base_price integer not null check (base_price >= 0),
  addons jsonb not null default '[]'::jsonb check (jsonb_typeof(addons) = 'array'),
  amount integer not null check (amount >= 0),
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  relationship_status text check (relationship_status in ('pranikah', 'menikah_maks_2_tahun', 'menikah_lebih_2_tahun')),
  preferred_area text check (preferred_area in ('kota_bekasi', 'kabupaten_bekasi', 'diskusikan')),
  preferred_times text[] not null default '{}' check (cardinality(preferred_times) <= 6),
  preferred_note text check (preferred_note is null or char_length(preferred_note) <= 300),
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  scheduled_at timestamptz,
  paid_at timestamptz,
  -- Administrative note only. Never clinical content.
  admin_note text check (admin_note is null or char_length(admin_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger consultation_requests_updated_at before update on public.consultation_requests
  for each row execute function public.set_updated_at();
create index consultation_requests_status_idx on public.consultation_requests (status, created_at desc);
create index consultation_requests_client_idx on public.consultation_requests (client_id);

-- Screening can belong to a slot booking (old flow) or to a request (new flow).
alter table public.intake_responses alter column booking_id drop not null;
alter table public.intake_responses
  add column request_id uuid unique references public.consultation_requests (id) on delete cascade;
alter table public.intake_responses
  add constraint intake_responses_owner check (num_nonnulls(booking_id, request_id) = 1);

-- ---------------------------------------------------------------------------
-- RLS: staff can read requests; all writes go through trusted server code.
-- ---------------------------------------------------------------------------
alter table public.consultation_requests enable row level security;
revoke all on public.consultation_requests from anon, authenticated;
grant select on public.consultation_requests to authenticated;
create policy "staff can read requests" on public.consultation_requests
  for select to authenticated using ((select public.is_staff()));

-- ---------------------------------------------------------------------------
-- Create a request + client + screening in one transaction.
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
  v_email text := lower(trim(p_client ->> 'email'));
  v_relationship text := nullif(p_request ->> 'relationship_status', '');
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

  if v_email is null or v_email = '' then
    raise exception 'INVALID_CLIENT';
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

  insert into public.clients as c (full_name, nickname, email, phone, date_of_birth, gender, city, occupation, last_booking_at)
  values (
    p_client ->> 'full_name',
    nullif(p_client ->> 'nickname', ''),
    v_email,
    p_client ->> 'phone',
    nullif(p_client ->> 'date_of_birth', '')::date,
    nullif(p_client ->> 'gender', ''),
    nullif(p_client ->> 'city', ''),
    nullif(p_client ->> 'occupation', ''),
    now()
  )
  on conflict (email) do update set
    full_name = excluded.full_name,
    nickname = coalesce(excluded.nickname, c.nickname),
    phone = excluded.phone,
    date_of_birth = coalesce(excluded.date_of_birth, c.date_of_birth),
    gender = coalesce(excluded.gender, c.gender),
    city = coalesce(excluded.city, c.city),
    occupation = coalesce(excluded.occupation, c.occupation),
    last_booking_at = now()
  returning c.id into v_client_id;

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
    p_client ->> 'full_name', v_email, p_client ->> 'phone', v_relationship,
    nullif(p_request ->> 'preferred_area', ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_request -> 'preferred_times', '[]'::jsonb))), '{}'),
    nullif(left(p_request ->> 'preferred_note', 300), '')
  )
  returning id into v_request_id;

  insert into public.intake_responses (
    request_id, client_id, consultation_categories, other_category, initial_story,
    problem_duration, daily_activity_impact, previous_consultation, consultation_expectation,
    extra_answers, consent_version, consent_timestamp, consents, consent_ip_hash, consent_user_agent,
    retention_until
  ) values (
    v_request_id,
    v_client_id,
    array(select jsonb_array_elements_text(p_intake -> 'consultation_categories')),
    nullif(p_intake ->> 'other_category', ''),
    p_intake ->> 'initial_story',
    p_intake ->> 'problem_duration',
    p_intake ->> 'daily_activity_impact',
    p_intake ->> 'previous_consultation',
    nullif(p_intake ->> 'consultation_expectation', ''),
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
