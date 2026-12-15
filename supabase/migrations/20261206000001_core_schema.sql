-- =============================================================================
-- Core schema: psychologist practice, booking engine, intake/screening,
-- payments, notifications, integrations, audit.
--
-- Design notes
-- * All timestamps are timestamptz (UTC). The practice operates in Asia/Jakarta
--   (WIB, UTC+7, no DST); conversion happens at the edges.
-- * Double booking is prevented at the database level by an exclusion
--   constraint over tstzrange(start_at, block_end_at) for active bookings.
--   block_end_at = end_at + buffer, so buffers between sessions are enforced too.
-- * Sensitive screening content lives only in public.intake_responses and is
--   readable only by staff with the 'psychologist' role (RLS).
-- * Public (anon) users never write tables directly. Booking creation and
--   payment updates run through SECURITY DEFINER functions that are executable
--   only by the service role from trusted server code.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.service_type as enum ('online', 'offline');

create type public.booking_status as enum (
  'pending_payment',
  'confirmed',
  'completed',
  'cancelled_by_client',
  'cancelled_by_psychologist',
  'rescheduled',
  'expired'
);

create type public.payment_status as enum (
  'unpaid',
  'pending',
  'paid',
  'failed',
  'expired',
  'refund_pending',
  'refunded'
);

create type public.staff_role as enum ('psychologist', 'assistant');

create type public.notification_type as enum (
  'booking_received',
  'payment_confirmation',
  'booking_confirmation',
  'reminder_24h',
  'reminder_1h',
  'reschedule_confirmation',
  'cancellation_confirmation',
  'meeting_information',
  'offline_location_information',
  'feedback_request',
  'psychologist_new_booking'
);

create type public.notification_status as enum ('pending', 'sending', 'sent', 'failed', 'cancelled');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Staff profiles (linked to Supabase Auth users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.staff_role not null default 'assistant',
  credentials text,
  profile_image text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()));
$$;

create or replace function public.is_psychologist()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'psychologist'
  );
$$;

-- ---------------------------------------------------------------------------
-- Practice settings (single row, id = 1). Public profile + operational policy.
-- ---------------------------------------------------------------------------
create table public.practice_settings (
  id smallint primary key default 1 check (id = 1),
  brand_name text not null default '[Nama Brand]',
  psychologist_name text not null default '[Nama Psikolog]',
  psychologist_title text not null default '[S.Psi., M.Psi., Psikolog]',
  short_bio text not null default '',
  long_bio text not null default '',
  photo_url text,
  logo_url text,
  education jsonb not null default '[]'::jsonb check (jsonb_typeof(education) = 'array'),
  experience jsonb not null default '[]'::jsonb check (jsonb_typeof(experience) = 'array'),
  focus_areas jsonb not null default '[]'::jsonb check (jsonb_typeof(focus_areas) = 'array'),
  approach text not null default '',
  license_number text,
  contact_email text not null default '[Email Psikolog]',
  whatsapp_number text not null default '[Nomor WhatsApp]',
  instagram_url text,
  practice_address text not null default '[Alamat Praktik]',
  maps_url text,
  maps_embed_url text,
  location_directions text,
  parking_info text,
  access_info text,
  timezone text not null default 'Asia/Jakarta' check (timezone = 'Asia/Jakarta'),
  min_notice_hours integer not null default 24 check (min_notice_hours between 0 and 336),
  max_advance_days integer not null default 30 check (max_advance_days between 1 and 365),
  payment_expiry_minutes integer not null default 15 check (payment_expiry_minutes between 5 and 120),
  reschedule_cutoff_hours integer not null default 24 check (reschedule_cutoff_hours between 0 and 336),
  cancellation_cutoff_hours integer not null default 24 check (cancellation_cutoff_hours between 0 and 336),
  max_reschedules integer not null default 1 check (max_reschedules between 0 and 10),
  min_client_age integer not null default 18 check (min_client_age between 0 and 100),
  cancellation_policy text not null default '',
  reschedule_policy text not null default '',
  refund_policy text not null default '',
  underage_policy text not null default '',
  consent_version text not null default '2026-12-v1',
  intake_retention_months integer not null default 24 check (intake_retention_months between 1 and 240),
  feedback_request_enabled boolean not null default false,
  feedback_url text,
  email_footer_note text not null default '',
  updated_at timestamptz not null default now()
);
create trigger practice_settings_updated_at before update on public.practice_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Services & pricing (single source of truth for prices)
-- ---------------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 3 and 120),
  type public.service_type not null,
  short_description text not null default '',
  description text not null default '',
  duration_minutes integer not null check (duration_minutes between 15 and 240),
  buffer_minutes integer not null default 30 check (buffer_minutes between 0 and 120),
  price integer not null check (price >= 0),
  location text,
  meeting_platform text,
  terms text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Availability
-- ---------------------------------------------------------------------------
-- Weekly working hours. weekday: 0 = Sunday ... 6 = Saturday (JS getDay()).
-- service_type null = applies to both online and offline.
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  service_type public.service_type,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_rules_order check (end_time > start_time)
);
create index availability_rules_weekday_idx on public.availability_rules (weekday) where active;
create trigger availability_rules_updated_at before update on public.availability_rules
  for each row execute function public.set_updated_at();

-- Date-specific schedule. When a date has overrides, they replace weekly rules
-- for that date (for matching service type).
create table public.availability_overrides (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  service_type public.service_type,
  note text,
  created_at timestamptz not null default now(),
  constraint availability_overrides_order check (end_time > start_time)
);
create index availability_overrides_date_idx on public.availability_overrides (date);

-- Leave, holidays and manually blocked slots.
create table public.blocked_periods (
  id uuid primary key default gen_random_uuid(),
  start_at timestamptz not null,
  end_at timestamptz not null,
  reason text,
  service_type public.service_type,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint blocked_periods_order check (end_at > start_at)
);
create index blocked_periods_range_idx on public.blocked_periods using gist (tstzrange(start_at, end_at, '[)'));

-- ---------------------------------------------------------------------------
-- Clients
-- ---------------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  nickname text,
  email text not null unique check (email = lower(email)),
  phone text not null,
  date_of_birth date,
  gender text,
  city text,
  occupation text,
  last_booking_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();
create index clients_name_idx on public.clients (lower(full_name));

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  -- Snapshot of the service at booking time (price/duration may change later).
  service_type public.service_type not null,
  service_name text not null,
  duration_minutes integer not null,
  buffer_minutes integer not null,
  -- Contact snapshot used for this booking's communications.
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  block_end_at timestamptz not null,
  booking_status public.booking_status not null default 'pending_payment',
  payment_status public.payment_status not null default 'unpaid',
  amount integer not null check (amount >= 0),
  amount_paid integer not null default 0 check (amount_paid >= 0),
  payment_reference text,
  hold_expires_at timestamptz,
  meeting_link text,
  meeting_provider text,
  offline_location text,
  google_event_id text,
  reschedule_count integer not null default 0,
  cancellation_reason text,
  cancelled_at timestamptz,
  confirmed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_time_order check (end_at > start_at and block_end_at >= end_at),
  constraint bookings_hold_required check (booking_status <> 'pending_payment' or hold_expires_at is not null),
  -- Core double-booking guarantee (one psychologist => all services share one timeline).
  constraint bookings_no_overlap exclude using gist (
    tstzrange(start_at, block_end_at, '[)') with &&
  ) where (booking_status in ('pending_payment', 'confirmed', 'rescheduled'))
);
create trigger bookings_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();
create index bookings_start_idx on public.bookings (start_at);
create index bookings_client_idx on public.bookings (client_id);
create index bookings_status_idx on public.bookings (booking_status);
create index bookings_hold_idx on public.bookings (hold_expires_at) where booking_status = 'pending_payment';

-- Self-service access tokens (reschedule / cancel / view). Only SHA-256 hashes are stored.
create table public.booking_tokens (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  token_hash text not null unique check (char_length(token_hash) = 64),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);
create index booking_tokens_booking_idx on public.booking_tokens (booking_id);

-- ---------------------------------------------------------------------------
-- Client intake & pre-consultation screening (SENSITIVE)
-- ---------------------------------------------------------------------------
create table public.intake_responses (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  consultation_categories text[] not null check (cardinality(consultation_categories) between 1 and 9),
  other_category text check (other_category is null or char_length(other_category) <= 200),
  initial_story text not null check (char_length(initial_story) between 10 and 3000),
  problem_duration text not null check (problem_duration in ('lt_1_month', '1_6_months', '6_12_months', 'gt_1_year', 'unsure')),
  daily_activity_impact text not null check (daily_activity_impact in ('not_much', 'moderate', 'severe', 'hard_to_tell')),
  previous_consultation text not null check (previous_consultation in ('yes', 'no', 'prefer_not')),
  consultation_expectation text check (consultation_expectation is null or char_length(consultation_expectation) <= 1500),
  extra_answers jsonb not null default '{}'::jsonb,
  consent_version text not null,
  consent_timestamp timestamptz not null,
  consents jsonb not null,
  consent_ip_hash text,
  consent_user_agent text,
  retention_until date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger intake_responses_updated_at before update on public.intake_responses
  for each row execute function public.set_updated_at();
create index intake_responses_client_idx on public.intake_responses (client_id);
create index intake_responses_categories_idx on public.intake_responses using gin (consultation_categories);

-- ---------------------------------------------------------------------------
-- Payments
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  provider text not null default 'midtrans',
  order_id text not null unique,
  transaction_id text,
  amount integer not null check (amount >= 0),
  status public.payment_status not null default 'pending',
  payment_type text,
  snap_token text,
  redirect_url text,
  expires_at timestamptz,
  paid_at timestamptz,
  refunded_at timestamptz,
  refund_amount integer,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();
create index payments_booking_idx on public.payments (booking_id);
create index payments_paid_at_idx on public.payments (paid_at) where status = 'paid';

-- Webhook idempotency ledger.
create table public.payment_events (
  id bigint generated always as identity primary key,
  payment_id uuid references public.payments (id) on delete cascade,
  order_id text not null,
  event_key text not null unique,
  transaction_status text not null,
  status_code text,
  fraud_status text,
  outcome text,
  received_at timestamptz not null default now()
);
create index payment_events_order_idx on public.payment_events (order_id);

-- ---------------------------------------------------------------------------
-- Notifications (outbox)
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete cascade,
  channel text not null default 'email' check (channel in ('email')),
  notification_type public.notification_type not null,
  recipient text not null,
  status public.notification_status not null default 'pending',
  dedupe_key text not null unique,
  scheduled_at timestamptz not null default now(),
  sent_at timestamptz,
  attempts integer not null default 0,
  last_error text,
  provider_message_id text,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger notifications_updated_at before update on public.notifications
  for each row execute function public.set_updated_at();
create index notifications_due_idx on public.notifications (scheduled_at) where status in ('pending', 'failed', 'sending');
create index notifications_booking_idx on public.notifications (booking_id);

-- ---------------------------------------------------------------------------
-- External integrations (Google Calendar). Credentials are AES-256-GCM
-- encrypted by the application before storage.
-- ---------------------------------------------------------------------------
create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  provider text not null unique check (provider in ('google')),
  account_identifier text,
  encrypted_credentials text,
  calendar_id text not null default 'primary',
  scopes text,
  status text not null default 'disconnected' check (status in ('connected', 'error', 'disconnected')),
  last_error text,
  last_synced_at timestamptz,
  connected_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger integrations_updated_at before update on public.integrations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Items that need the psychologist's attention (refunds, sync conflicts, ...)
-- ---------------------------------------------------------------------------
create table public.admin_alerts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete cascade,
  alert_type text not null,
  message text not null,
  dedupe_key text unique,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete set null
);
create index admin_alerts_open_idx on public.admin_alerts (created_at desc) where resolved_at is null;

-- ---------------------------------------------------------------------------
-- Audit log (never contains screening content)
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_type text not null check (actor_type in ('staff', 'client', 'system', 'webhook')),
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- Rate limiting (fixed window, works across serverless instances)
-- ---------------------------------------------------------------------------
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);
