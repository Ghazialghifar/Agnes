-- =============================================================================
-- Temporary payment flow: manual confirmation via WhatsApp.
--
-- Until Midtrans is activated, clients arrange payment over WhatsApp and the
-- psychologist confirms it in the dashboard. A 15-minute hold is too short for
-- a human to verify a transfer, so the hold window is widened.
--
-- Late confirmations stay safe: apply_payment_status() re-confirms an expired
-- hold only if the slot is still free (exclusion constraint), otherwise it
-- raises a "late_payment_conflict" admin alert.
-- =============================================================================

alter table public.practice_settings
  drop constraint if exists practice_settings_payment_expiry_minutes_check;

alter table public.practice_settings
  add constraint practice_settings_payment_expiry_minutes_check
  check (payment_expiry_minutes between 5 and 1440);

alter table public.practice_settings
  alter column payment_expiry_minutes set default 180;

-- Only change the value if it is still the original default.
update public.practice_settings
   set payment_expiry_minutes = 180
 where id = 1 and payment_expiry_minutes = 15;
