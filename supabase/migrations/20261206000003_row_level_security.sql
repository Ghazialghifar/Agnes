-- =============================================================================
-- Row Level Security
--
-- Roles
--   anon           : public website visitors. Can read public practice info and
--                    active services only.
--   authenticated  : any signed-in user. Gets data ONLY if they have a row in
--                    public.profiles (staff). Self sign-up must be disabled in
--                    Supabase Auth settings.
--   psychologist   : staff role with access to screening (intake) data.
--   assistant      : staff role without screening access.
--   service_role   : trusted server code (bypasses RLS). Never exposed to browsers.
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.practice_settings enable row level security;
alter table public.services enable row level security;
alter table public.availability_rules enable row level security;
alter table public.availability_overrides enable row level security;
alter table public.blocked_periods enable row level security;
alter table public.clients enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_tokens enable row level security;
alter table public.intake_responses enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.notifications enable row level security;
alter table public.integrations enable row level security;
alter table public.admin_alerts enable row level security;
alter table public.audit_logs enable row level security;
alter table public.rate_limits enable row level security;

-- Start from zero table privileges for client-facing roles, then grant explicitly.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- helper functions used inside policies
revoke all on function public.is_staff() from public;
revoke all on function public.is_psychologist() from public;
grant execute on function public.is_staff() to authenticated, service_role;
grant execute on function public.is_psychologist() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
grant select on public.profiles to authenticated;
grant update (full_name, credentials, profile_image, phone) on public.profiles to authenticated;

create policy "staff can read staff profiles" on public.profiles
  for select to authenticated using ((select public.is_staff()));
create policy "staff can update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- practice_settings (public information + policies)
-- ---------------------------------------------------------------------------
grant select on public.practice_settings to anon, authenticated;
grant update on public.practice_settings to authenticated;

create policy "anyone can read practice settings" on public.practice_settings
  for select to anon, authenticated using (true);
create policy "psychologist can update practice settings" on public.practice_settings
  for update to authenticated using ((select public.is_psychologist())) with check ((select public.is_psychologist()));

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------
grant select on public.services to anon, authenticated;
grant insert, update on public.services to authenticated;

create policy "public can read active services" on public.services
  for select to anon using (active);
create policy "staff can read all services" on public.services
  for select to authenticated using (active or (select public.is_staff()));
create policy "psychologist can insert services" on public.services
  for insert to authenticated with check ((select public.is_psychologist()));
create policy "psychologist can update services" on public.services
  for update to authenticated using ((select public.is_psychologist())) with check ((select public.is_psychologist()));

-- ---------------------------------------------------------------------------
-- availability (staff managed; public availability is computed server-side)
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public.availability_rules to authenticated;
grant select, insert, update, delete on public.availability_overrides to authenticated;
grant select, insert, update, delete on public.blocked_periods to authenticated;

create policy "staff manage availability rules" on public.availability_rules
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff manage availability overrides" on public.availability_overrides
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff manage blocked periods" on public.blocked_periods
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- ---------------------------------------------------------------------------
-- clients & bookings
-- ---------------------------------------------------------------------------
grant select on public.clients to authenticated;
grant select on public.bookings to authenticated;
grant update (meeting_link, meeting_provider, offline_location) on public.bookings to authenticated;

create policy "staff can read clients" on public.clients
  for select to authenticated using ((select public.is_staff()));
create policy "staff can read bookings" on public.bookings
  for select to authenticated using ((select public.is_staff()));
create policy "staff can update booking meeting details" on public.bookings
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- booking_tokens: no client-facing access at all (server only).

-- ---------------------------------------------------------------------------
-- intake_responses: psychologist ONLY
-- ---------------------------------------------------------------------------
grant select on public.intake_responses to authenticated;
create policy "psychologist can read screening" on public.intake_responses
  for select to authenticated using ((select public.is_psychologist()));

-- ---------------------------------------------------------------------------
-- payments, notifications, alerts, audit
-- ---------------------------------------------------------------------------
grant select on public.payments to authenticated;
create policy "staff can read payments" on public.payments
  for select to authenticated using ((select public.is_staff()));

grant select on public.notifications to authenticated;
create policy "staff can read notifications" on public.notifications
  for select to authenticated using ((select public.is_staff()));

grant select on public.admin_alerts to authenticated;
grant update (resolved_at, resolved_by) on public.admin_alerts to authenticated;
create policy "staff can read alerts" on public.admin_alerts
  for select to authenticated using ((select public.is_staff()));
create policy "staff can resolve alerts" on public.admin_alerts
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

grant select on public.audit_logs to authenticated;
create policy "psychologist can read audit logs" on public.audit_logs
  for select to authenticated using ((select public.is_psychologist()));

-- integrations, payment_events, rate_limits, booking_tokens: no policies =>
-- inaccessible to anon/authenticated; only service_role (server) can use them.
