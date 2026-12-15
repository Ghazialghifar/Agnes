-- =============================================================================
-- Transactional business functions.
-- All are SECURITY DEFINER with an empty search_path and are executable only by
-- service_role (trusted server code). Errors are raised with stable codes in
-- the message (e.g. 'SLOT_TAKEN') so the application can map them to UI text.
-- =============================================================================

-- Active statuses that occupy the timeline.
create or replace function public.booking_is_active(s public.booking_status)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select s in ('confirmed'::public.booking_status, 'rescheduled'::public.booking_status);
$$;

-- ---------------------------------------------------------------------------
-- Rate limiting: returns true when the request is allowed.
-- ---------------------------------------------------------------------------
create or replace function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_count integer;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_count <= p_limit;
end;
$$;

-- ---------------------------------------------------------------------------
-- Notification outbox helpers
-- ---------------------------------------------------------------------------
create or replace function public.enqueue_notification(
  p_booking_id uuid,
  p_type public.notification_type,
  p_recipient text,
  p_scheduled_at timestamptz,
  p_dedupe_key text
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (booking_id, notification_type, recipient, scheduled_at, dedupe_key)
  values (p_booking_id, p_type, p_recipient, p_scheduled_at, p_dedupe_key)
  on conflict (dedupe_key) do nothing;
$$;

-- Reminders for the booking's current start time. Keys include the start epoch,
-- so a reschedule produces fresh reminders while duplicates are impossible.
create or replace function public.enqueue_session_reminders(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.bookings%rowtype;
  s public.practice_settings%rowtype;
  v_epoch text;
begin
  select * into b from public.bookings where id = p_booking_id;
  select * into s from public.practice_settings where id = 1;
  v_epoch := floor(extract(epoch from b.start_at))::bigint::text;

  if b.start_at - interval '24 hours' > now() then
    perform public.enqueue_notification(b.id, 'reminder_24h', b.client_email,
      b.start_at - interval '24 hours', 'reminder_24h:' || b.id || ':' || v_epoch);
  end if;

  if b.start_at - interval '1 hour' > now() then
    perform public.enqueue_notification(b.id, 'reminder_1h', b.client_email,
      b.start_at - interval '1 hour', 'reminder_1h:' || b.id || ':' || v_epoch);
  end if;

  if coalesce(s.feedback_request_enabled, false) and s.feedback_url is not null then
    perform public.enqueue_notification(b.id, 'feedback_request', b.client_email,
      b.end_at + interval '3 hours', 'feedback_request:' || b.id);
  end if;
end;
$$;

create or replace function public.cancel_pending_notifications(p_booking_id uuid, p_types public.notification_type[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications
     set status = 'cancelled', last_error = null
   where booking_id = p_booking_id
     and status in ('pending', 'failed')
     and (p_types is null or notification_type = any (p_types));
$$;

-- Atomically claim due notifications (SKIP LOCKED => safe for concurrent cron runs).
-- Retries failed sends with linear backoff (5, 10, 15, 20 minutes), max 5 attempts.
-- Rows stuck in 'sending' for > 10 minutes (crashed worker) are reclaimed.
create or replace function public.claim_due_notifications(p_limit integer default 25)
returns setof public.notifications
language sql
security definer
set search_path = ''
as $$
  update public.notifications n
     set status = 'sending', locked_at = now(), attempts = n.attempts + 1
   where n.id in (
     select id from public.notifications
      where attempts < 5
        and (
          (status = 'pending' and scheduled_at <= now())
          or (status = 'failed' and updated_at <= now() - make_interval(mins => 5 * attempts))
          or (status = 'sending' and locked_at <= now() - interval '10 minutes')
        )
      order by scheduled_at
      limit p_limit
      for update skip locked
   )
  returning n.*;
$$;

-- ---------------------------------------------------------------------------
-- Release expired payment holds. Called lazily before reservations and by cron.
-- ---------------------------------------------------------------------------
create or replace function public.expire_stale_holds()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with expired as (
    update public.bookings
       set booking_status = 'expired',
           payment_status = case when payment_status in ('unpaid', 'pending') then 'expired' else payment_status end
     where booking_status = 'pending_payment'
       and hold_expires_at <= now()
    returning id
  ), pay as (
    update public.payments p
       set status = 'expired'
      from expired e
     where p.booking_id = e.id and p.status = 'pending'
    returning p.id
  ), notif as (
    update public.notifications n
       set status = 'cancelled'
      from expired e
     where n.booking_id = e.id and n.status in ('pending', 'failed')
    returning n.id
  )
  select count(*) into v_count from expired;

  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Create a temporary reservation (pending_payment) together with the client
-- record and intake/screening answers, in a single transaction.
-- ---------------------------------------------------------------------------
create or replace function public.create_booking_hold(
  p_service_id uuid,
  p_start_at timestamptz,
  p_client jsonb,
  p_intake jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_service public.services%rowtype;
  v_settings public.practice_settings%rowtype;
  v_end timestamptz;
  v_block_end timestamptz;
  v_client_id uuid;
  v_booking public.bookings%rowtype;
  v_number text;
  v_email text := lower(trim(p_client ->> 'email'));
  v_today_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_start_wib date := (p_start_at at time zone 'Asia/Jakarta')::date;
begin
  -- Serialise reservations: one practitioner, low volume; keeps blocked-period
  -- checks race-free. The exclusion constraint remains the final guarantee.
  perform pg_advisory_xact_lock(hashtext('public.bookings.reservation'));
  perform public.expire_stale_holds();

  select * into v_settings from public.practice_settings where id = 1;
  if not found then
    raise exception 'SETTINGS_MISSING';
  end if;

  select * into v_service from public.services where id = p_service_id and active;
  if not found then
    raise exception 'SERVICE_UNAVAILABLE';
  end if;

  if p_start_at < now() + make_interval(hours => v_settings.min_notice_hours) then
    raise exception 'SLOT_TOO_SOON';
  end if;
  if v_start_wib > v_today_wib + v_settings.max_advance_days then
    raise exception 'SLOT_TOO_FAR';
  end if;

  v_end := p_start_at + make_interval(mins => v_service.duration_minutes);
  v_block_end := v_end + make_interval(mins => v_service.buffer_minutes);

  if exists (
    select 1 from public.blocked_periods bp
     where tstzrange(bp.start_at, bp.end_at, '[)') && tstzrange(p_start_at, v_end, '[)')
       and (bp.service_type is null or bp.service_type = v_service.type)
  ) then
    raise exception 'SLOT_BLOCKED';
  end if;

  if v_email is null or v_email = '' then
    raise exception 'INVALID_CLIENT';
  end if;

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

  -- Human-friendly, non-sequential booking number, e.g. BK-261207-7F3A9C
  loop
    v_number := 'BK-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
      || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.bookings where booking_number = v_number);
  end loop;

  begin
    insert into public.bookings (
      booking_number, client_id, service_id, service_type, service_name,
      duration_minutes, buffer_minutes, client_name, client_email, client_phone,
      start_at, end_at, block_end_at, booking_status, payment_status, amount,
      hold_expires_at, offline_location, meeting_provider
    ) values (
      v_number, v_client_id, v_service.id, v_service.type, v_service.name,
      v_service.duration_minutes, v_service.buffer_minutes, p_client ->> 'full_name', v_email, p_client ->> 'phone',
      p_start_at, v_end, v_block_end, 'pending_payment', 'unpaid', v_service.price,
      now() + make_interval(mins => v_settings.payment_expiry_minutes),
      case when v_service.type = 'offline' then coalesce(v_service.location, v_settings.practice_address) end,
      case when v_service.type = 'online' then v_service.meeting_platform end
    )
    returning * into v_booking;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN';
  end;

  insert into public.intake_responses (
    booking_id, client_id, consultation_categories, other_category, initial_story,
    problem_duration, daily_activity_impact, previous_consultation, consultation_expectation,
    extra_answers, consent_version, consent_timestamp, consents, consent_ip_hash, consent_user_agent,
    retention_until
  ) values (
    v_booking.id,
    v_client_id,
    array(select jsonb_array_elements_text(p_intake -> 'consultation_categories')),
    nullif(p_intake ->> 'other_category', ''),
    p_intake ->> 'initial_story',
    p_intake ->> 'problem_duration',
    p_intake ->> 'daily_activity_impact',
    p_intake ->> 'previous_consultation',
    nullif(p_intake ->> 'consultation_expectation', ''),
    coalesce(p_intake -> 'extra_answers', '{}'::jsonb),
    v_settings.consent_version,
    now(),
    p_intake -> 'consents',
    p_intake ->> 'consent_ip_hash',
    left(p_intake ->> 'consent_user_agent', 300),
    (v_end at time zone 'Asia/Jakarta')::date + make_interval(months => v_settings.intake_retention_months)
  );

  perform public.enqueue_notification(v_booking.id, 'booking_received', v_email, now(),
    'booking_received:' || v_booking.id);

  insert into public.audit_logs (actor_type, action, entity_type, entity_id, metadata)
  values ('client', 'booking.hold_created', 'booking', v_booking.id::text,
    jsonb_build_object('service_type', v_service.type, 'start_at', p_start_at));

  return jsonb_build_object(
    'booking_id', v_booking.id,
    'booking_number', v_booking.booking_number,
    'amount', v_booking.amount,
    'start_at', v_booking.start_at,
    'end_at', v_booking.end_at,
    'hold_expires_at', v_booking.hold_expires_at,
    'service_name', v_booking.service_name
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Apply a verified payment status (from Midtrans webhook / status API).
-- Idempotent per event_key; never downgrades a paid payment.
-- Returns jsonb { outcome, booking_id }.
-- outcome: duplicate | confirmed | already_confirmed | updated | released |
--          amount_mismatch | late_payment_conflict | ignored
-- ---------------------------------------------------------------------------
create or replace function public.apply_payment_status(
  p_order_id text,
  p_status public.payment_status,
  p_gross_amount integer,
  p_event_key text,
  p_transaction_status text,
  p_status_code text,
  p_fraud_status text,
  p_transaction_id text,
  p_payment_type text,
  p_paid_at timestamptz,
  p_metadata jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment public.payments%rowtype;
  v_booking public.bookings%rowtype;
  v_event_id bigint;
  v_outcome text := 'updated';
begin
  select * into v_payment from public.payments where order_id = p_order_id for update;
  if not found then
    raise exception 'PAYMENT_NOT_FOUND';
  end if;

  insert into public.payment_events (payment_id, order_id, event_key, transaction_status, status_code, fraud_status)
  values (v_payment.id, p_order_id, p_event_key, p_transaction_status, p_status_code, p_fraud_status)
  on conflict (event_key) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    return jsonb_build_object('outcome', 'duplicate', 'booking_id', v_payment.booking_id);
  end if;

  if p_gross_amount <> v_payment.amount then
    insert into public.admin_alerts (booking_id, alert_type, message, dedupe_key)
    values (v_payment.booking_id, 'payment_amount_mismatch',
      'Nominal pembayaran dari payment gateway tidak sesuai dengan tagihan. Periksa transaksi secara manual.',
      'amount_mismatch:' || p_order_id)
    on conflict (dedupe_key) do nothing;
    update public.payment_events set outcome = 'amount_mismatch' where id = v_event_id;
    return jsonb_build_object('outcome', 'amount_mismatch', 'booking_id', v_payment.booking_id);
  end if;

  -- Never downgrade a settled payment (webhooks can arrive out of order).
  if v_payment.status in ('paid', 'refund_pending', 'refunded') and p_status in ('pending', 'failed', 'expired') then
    update public.payment_events set outcome = 'ignored' where id = v_event_id;
    return jsonb_build_object('outcome', 'ignored', 'booking_id', v_payment.booking_id);
  end if;

  update public.payments
     set status = p_status,
         transaction_id = coalesce(p_transaction_id, transaction_id),
         payment_type = coalesce(p_payment_type, payment_type),
         paid_at = case when p_status = 'paid' then coalesce(p_paid_at, paid_at, now()) else paid_at end,
         refunded_at = case when p_status = 'refunded' then now() else refunded_at end,
         metadata = metadata || coalesce(p_metadata, '{}'::jsonb)
   where id = v_payment.id;

  select * into v_booking from public.bookings where id = v_payment.booking_id for update;

  if p_status = 'paid' then
    if v_booking.booking_status = 'pending_payment' then
      update public.bookings
         set booking_status = 'confirmed', payment_status = 'paid', amount_paid = p_gross_amount,
             payment_reference = p_order_id, confirmed_at = now(), hold_expires_at = null
       where id = v_booking.id;
      v_outcome := 'confirmed';
    elsif v_booking.booking_status = 'expired' then
      -- Paid after the hold lapsed: confirm only if the slot is still free.
      begin
        update public.bookings
           set booking_status = 'confirmed', payment_status = 'paid', amount_paid = p_gross_amount,
               payment_reference = p_order_id, confirmed_at = now(), hold_expires_at = null
         where id = v_booking.id;
        v_outcome := 'confirmed';
      exception when exclusion_violation then
        update public.bookings set payment_status = 'refund_pending', amount_paid = p_gross_amount,
               payment_reference = p_order_id
         where id = v_booking.id;
        insert into public.admin_alerts (booking_id, alert_type, message, dedupe_key)
        values (v_booking.id, 'late_payment_conflict',
          'Pembayaran diterima setelah batas waktu dan slot sudah terisi. Hubungi klien untuk jadwal pengganti atau refund.',
          'late_payment:' || v_booking.id)
        on conflict (dedupe_key) do nothing;
        v_outcome := 'late_payment_conflict';
      end;
    elsif public.booking_is_active(v_booking.booking_status) then
      v_outcome := 'already_confirmed';
    else
      update public.bookings set payment_status = 'refund_pending', amount_paid = p_gross_amount
       where id = v_booking.id;
      insert into public.admin_alerts (booking_id, alert_type, message, dedupe_key)
      values (v_booking.id, 'payment_on_inactive_booking',
        'Pembayaran diterima untuk booking yang sudah tidak aktif. Proses refund atau jadwalkan ulang secara manual.',
        'paid_inactive:' || v_booking.id)
      on conflict (dedupe_key) do nothing;
      v_outcome := 'late_payment_conflict';
    end if;

    if v_outcome = 'confirmed' then
      perform public.enqueue_notification(v_booking.id, 'payment_confirmation', v_booking.client_email, now(),
        'payment_confirmation:' || v_booking.id);
      perform public.enqueue_notification(v_booking.id, 'booking_confirmation', v_booking.client_email, now(),
        'booking_confirmation:' || v_booking.id);
      perform public.enqueue_notification(v_booking.id, 'psychologist_new_booking',
        (select contact_email from public.practice_settings where id = 1), now(),
        'psychologist_new_booking:' || v_booking.id);
      perform public.enqueue_session_reminders(v_booking.id);
      insert into public.audit_logs (actor_type, action, entity_type, entity_id, metadata)
      values ('webhook', 'booking.confirmed', 'booking', v_booking.id::text, jsonb_build_object('order_id', p_order_id));
    end if;

  elsif p_status in ('failed', 'expired') then
    if v_booking.booking_status = 'pending_payment' then
      update public.bookings
         set booking_status = 'expired', payment_status = p_status
       where id = v_booking.id;
      perform public.cancel_pending_notifications(v_booking.id, null);
      v_outcome := 'released';
    end if;

  elsif p_status = 'pending' then
    if v_booking.payment_status in ('unpaid', 'pending') then
      update public.bookings set payment_status = 'pending' where id = v_booking.id;
    end if;

  elsif p_status = 'refunded' then
    update public.bookings set payment_status = 'refunded' where id = v_booking.id;
  end if;

  update public.payment_events set outcome = v_outcome where id = v_event_id;
  return jsonb_build_object('outcome', v_outcome, 'booking_id', v_booking.id);
end;
$$;

-- ---------------------------------------------------------------------------
-- Reschedule an active booking to a new start time (atomic slot swap).
-- ---------------------------------------------------------------------------
create or replace function public.reschedule_booking(
  p_booking_id uuid,
  p_new_start timestamptz,
  p_actor_type text,
  p_actor_id uuid,
  p_enforce_policy boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.bookings%rowtype;
  s public.practice_settings%rowtype;
  v_new_end timestamptz;
  v_new_block_end timestamptz;
  v_old_start timestamptz;
begin
  perform pg_advisory_xact_lock(hashtext('public.bookings.reservation'));
  perform public.expire_stale_holds();

  select * into s from public.practice_settings where id = 1;
  select * into b from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'BOOKING_NOT_FOUND';
  end if;
  if not public.booking_is_active(b.booking_status) then
    raise exception 'NOT_RESCHEDULABLE';
  end if;

  if p_enforce_policy then
    if now() > b.start_at - make_interval(hours => s.reschedule_cutoff_hours) then
      raise exception 'RESCHEDULE_WINDOW_CLOSED';
    end if;
    if b.reschedule_count >= s.max_reschedules then
      raise exception 'RESCHEDULE_LIMIT_REACHED';
    end if;
    if p_new_start < now() + make_interval(hours => s.min_notice_hours) then
      raise exception 'SLOT_TOO_SOON';
    end if;
    if (p_new_start at time zone 'Asia/Jakarta')::date > (now() at time zone 'Asia/Jakarta')::date + s.max_advance_days then
      raise exception 'SLOT_TOO_FAR';
    end if;
  elsif p_new_start < now() then
    raise exception 'SLOT_TOO_SOON';
  end if;

  if p_new_start = b.start_at then
    raise exception 'SAME_SLOT';
  end if;

  v_new_end := p_new_start + make_interval(mins => b.duration_minutes);
  v_new_block_end := v_new_end + make_interval(mins => b.buffer_minutes);

  if exists (
    select 1 from public.blocked_periods bp
     where tstzrange(bp.start_at, bp.end_at, '[)') && tstzrange(p_new_start, v_new_end, '[)')
       and (bp.service_type is null or bp.service_type = b.service_type)
  ) then
    raise exception 'SLOT_BLOCKED';
  end if;

  v_old_start := b.start_at;

  begin
    update public.bookings
       set start_at = p_new_start, end_at = v_new_end, block_end_at = v_new_block_end,
           booking_status = 'rescheduled', reschedule_count = reschedule_count + 1
     where id = b.id;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN';
  end;

  perform public.cancel_pending_notifications(b.id,
    array['reminder_24h', 'reminder_1h', 'feedback_request']::public.notification_type[]);
  perform public.enqueue_notification(b.id, 'reschedule_confirmation', b.client_email, now(),
    'reschedule_confirmation:' || b.id || ':' || floor(extract(epoch from p_new_start))::bigint);
  perform public.enqueue_session_reminders(b.id);

  update public.booking_tokens
     set expires_at = greatest(expires_at, v_new_end + interval '7 days')
   where booking_id = b.id and revoked_at is null;

  insert into public.audit_logs (actor_id, actor_type, action, entity_type, entity_id, metadata)
  values (p_actor_id, p_actor_type, 'booking.rescheduled', 'booking', b.id::text,
    jsonb_build_object('from', v_old_start, 'to', p_new_start));

  return jsonb_build_object(
    'booking_id', b.id,
    'old_start_at', v_old_start,
    'start_at', p_new_start,
    'end_at', v_new_end,
    'google_event_id', b.google_event_id
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Cancel a booking (by client via token, or by psychologist).
-- ---------------------------------------------------------------------------
create or replace function public.cancel_booking(
  p_booking_id uuid,
  p_cancelled_by text,
  p_reason text,
  p_actor_id uuid,
  p_enforce_policy boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.bookings%rowtype;
  s public.practice_settings%rowtype;
  v_refund_eligible boolean := false;
  v_new_payment_status public.payment_status;
begin
  if p_cancelled_by not in ('client', 'psychologist') then
    raise exception 'INVALID_ACTOR';
  end if;

  select * into s from public.practice_settings where id = 1;
  select * into b from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'BOOKING_NOT_FOUND';
  end if;
  if not (public.booking_is_active(b.booking_status) or b.booking_status = 'pending_payment') then
    raise exception 'NOT_CANCELLABLE';
  end if;

  if p_cancelled_by = 'client' and p_enforce_policy and public.booking_is_active(b.booking_status)
     and now() > b.start_at - make_interval(hours => s.cancellation_cutoff_hours) then
    raise exception 'CANCELLATION_WINDOW_CLOSED';
  end if;

  v_new_payment_status := b.payment_status;
  if b.payment_status = 'paid' then
    v_refund_eligible := true;
    v_new_payment_status := 'refund_pending';
  elsif b.payment_status in ('unpaid', 'pending') then
    v_new_payment_status := 'expired';
  end if;

  update public.bookings
     set booking_status = case when p_cancelled_by = 'client' then 'cancelled_by_client'::public.booking_status
                               else 'cancelled_by_psychologist'::public.booking_status end,
         payment_status = v_new_payment_status,
         cancelled_at = now(),
         cancellation_reason = left(p_reason, 500),
         hold_expires_at = null
   where id = b.id;

  update public.payments set status = 'expired' where booking_id = b.id and status = 'pending';

  perform public.cancel_pending_notifications(b.id, null);
  if public.booking_is_active(b.booking_status) then
    perform public.enqueue_notification(b.id, 'cancellation_confirmation', b.client_email, now(),
      'cancellation_confirmation:' || b.id);
  end if;

  if v_refund_eligible then
    insert into public.admin_alerts (booking_id, alert_type, message, dedupe_key)
    values (b.id, 'refund_required',
      'Booking yang sudah dibayar dibatalkan. Proses refund sesuai kebijakan, lalu tandai sebagai sudah direfund.',
      'refund_required:' || b.id)
    on conflict (dedupe_key) do nothing;
  end if;

  insert into public.audit_logs (actor_id, actor_type, action, entity_type, entity_id, metadata)
  values (p_actor_id, case when p_cancelled_by = 'client' then 'client' else 'staff' end,
    'booking.cancelled', 'booking', b.id::text,
    jsonb_build_object('by', p_cancelled_by, 'previous_status', b.booking_status, 'refund_eligible', v_refund_eligible));

  return jsonb_build_object(
    'booking_id', b.id,
    'previous_status', b.booking_status,
    'refund_eligible', v_refund_eligible,
    'google_event_id', b.google_event_id,
    'payment_reference', b.payment_reference
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Mark sessions as completed some hours after they end (cron).
-- ---------------------------------------------------------------------------
create or replace function public.complete_past_sessions(p_grace_hours integer default 3)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with done as (
    update public.bookings
       set booking_status = 'completed', completed_at = now()
     where booking_status in ('confirmed', 'rescheduled')
       and end_at < now() - make_interval(hours => p_grace_hours)
    returning id
  )
  select count(*) into v_count from done;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Busy intervals for availability calculation (no personal data).
-- ---------------------------------------------------------------------------
create or replace function public.get_busy_intervals(p_from timestamptz, p_to timestamptz)
returns table (start_at timestamptz, end_at timestamptz, kind text, service_type public.service_type)
language sql
stable
security definer
set search_path = ''
as $$
  select b.start_at, b.block_end_at, 'booking'::text, null::public.service_type
    from public.bookings b
   where tstzrange(b.start_at, b.block_end_at, '[)') && tstzrange(p_from, p_to, '[)')
     and (
       b.booking_status in ('confirmed', 'rescheduled')
       or (b.booking_status = 'pending_payment' and b.hold_expires_at > now())
     )
  union all
  select bp.start_at, bp.end_at, 'blocked'::text, bp.service_type
    from public.blocked_periods bp
   where tstzrange(bp.start_at, bp.end_at, '[)') && tstzrange(p_from, p_to, '[)');
$$;

-- ---------------------------------------------------------------------------
-- Privileges: business functions are server-only.
-- ---------------------------------------------------------------------------
do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.rate_limit_hit(text, integer, integer)',
    'public.enqueue_notification(uuid, public.notification_type, text, timestamptz, text)',
    'public.enqueue_session_reminders(uuid)',
    'public.cancel_pending_notifications(uuid, public.notification_type[])',
    'public.claim_due_notifications(integer)',
    'public.expire_stale_holds()',
    'public.create_booking_hold(uuid, timestamptz, jsonb, jsonb)',
    'public.apply_payment_status(text, public.payment_status, integer, text, text, text, text, text, text, timestamptz, jsonb)',
    'public.reschedule_booking(uuid, timestamptz, text, uuid, boolean)',
    'public.cancel_booking(uuid, text, text, uuid, boolean)',
    'public.complete_past_sessions(integer)',
    'public.get_busy_intervals(timestamptz, timestamptz)'
  ]
  loop
    execute format('revoke all on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to service_role', fn);
  end loop;
end;
$$;
