-- Smoke test for migrations. Runs in CI against a local Supabase database
-- (see .github/workflows/ci.yml). Uses fake data only and rolls back.
\set ON_ERROR_STOP on
begin;

-- 1. Seeded configuration
do $$
begin
  assert (select count(*) from public.services where active) = 5, 'expected 5 active services';
  assert (select price from public.services where slug = 'konseling-online') = 150000, 'online price';
  assert (select price from public.services where slug = 'konseling-chat') = 75000, 'chat price';
  assert (select price from public.services where slug = 'konseling-offline') = 250000, 'offline price';
  assert (select price from public.services where slug = 'konseling-pasangan') = 800000, 'couple price';
  assert (select price from public.services where slug = 'seminar') = 750000, 'seminar price';
  assert (select brand_name from public.practice_settings where id = 1) = 'Psikolog Agnes', 'brand';
end $$;

-- 2. Couple counseling + MCMI add-on (eligible) => 1.000.000
do $$
declare r jsonb;
begin
  r := public.create_consultation_request(
    (select id from public.services where slug = 'konseling-pasangan'),
    '{"full_name":"Klien Uji","email":"Uji@Example.com","phone":"6281200000000","date_of_birth":"1995-01-01"}',
    '{"consultation_categories":["Keluarga"],"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"unsure","daily_activity_impact":"moderate","previous_consultation":"no","consents":{"terms":true}}',
    '{"addon_codes":["mcmi","mcmi"],"relationship_status":"pranikah","preferred_times":["Malam"]}'
  );
  assert (r ->> 'amount')::int = 1000000, 'couple + mcmi should be 1.000.000, got ' || (r ->> 'amount');
  assert jsonb_array_length(r -> 'addons') = 1, 'duplicate addon codes must be ignored';
  assert exists (select 1 from public.intake_responses where request_id = (r ->> 'request_id')::uuid), 'screening linked';
  assert (select email from public.clients where id = (select client_id from public.consultation_requests where id = (r ->> 'request_id')::uuid)) = 'uji@example.com', 'email lowercased';
end $$;

-- 3. Marriage counseling is only for pranikah or marriage <= 2 years
do $$
begin
  perform public.create_consultation_request(
    (select id from public.services where slug = 'konseling-pasangan'),
    '{"full_name":"Klien Uji","email":"uji2@example.com","phone":"6281200000001"}',
    '{"consultation_categories":["Keluarga"],"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"unsure","daily_activity_impact":"moderate","previous_consultation":"no","consents":{}}',
    '{"addon_codes":[],"relationship_status":"menikah_lebih_2_tahun"}'
  );
  -- Wording must not contain the error code, or the assert below would pass on this line.
  raise exception 'married > 2 years was accepted';
exception when others then
  assert sqlerrm like '%SERVICE_NOT_ELIGIBLE%', 'unexpected error: ' || sqlerrm;
end $$;

-- 3b. New form: no email, identity + eight screening answers; same WhatsApp number reuses the client
do $$
declare r1 jsonb; r2 jsonb; c1 uuid; c2 uuid;
begin
  r1 := public.create_consultation_request(
    (select id from public.services where slug = 'konseling-online'),
    '{"full_name":"Klien Baru","phone":"6281299990000","gender":"perempuan","city":"Bekasi","age":24,"marital_status":"belum_menikah"}',
    '{"consultation_categories":[],"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"1_6_months","problem_frequency":"weekly","last_occurrence":"this_week","problem_origin":"Awal mula uji","coping_efforts":"Usaha uji","previous_consultation":"yes","previous_consultation_detail":"Psikolog, 2025","consultation_expectation":"Harapan uji","consents":{"terms":true}}',
    '{"addon_codes":[],"preferred_times":[]}'
  );
  assert (r1 ->> 'amount')::int = 150000, 'online 150k, got ' || (r1 ->> 'amount');
  select client_id into c1 from public.consultation_requests where id = (r1 ->> 'request_id')::uuid;
  assert (select age from public.clients where id = c1) = 24, 'age stored';
  assert (select marital_status from public.clients where id = c1) = 'belum_menikah', 'marital status stored';
  assert (select email from public.clients where id = c1) is null, 'email optional';
  assert (select problem_frequency || '/' || last_occurrence from public.intake_responses where request_id = (r1 ->> 'request_id')::uuid)
    = 'weekly/this_week', 'new screening answers stored';

  r2 := public.create_consultation_request(
    (select id from public.services where slug = 'konseling-chat'),
    '{"full_name":"Klien Baru","phone":"6281299990000","age":25}',
    '{"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"unsure","previous_consultation":"no","consents":{}}',
    '{}'
  );
  select client_id into c2 from public.consultation_requests where id = (r2 ->> 'request_id')::uuid;
  assert c1 = c2, 'same WhatsApp number should reuse the client';
  assert (select age from public.clients where id = c1) = 25, 'age updated';
end $$;

-- 4. Unknown add-on and seminar service are rejected
do $$
begin
  perform public.create_consultation_request(
    (select id from public.services where slug = 'konseling-online'),
    '{"full_name":"Klien Uji","email":"uji3@example.com","phone":"6281200000002"}',
    '{"consultation_categories":["Keluarga"],"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"unsure","daily_activity_impact":"moderate","previous_consultation":"no","consents":{}}',
    '{"addon_codes":["mcmi"]}'
  );
  raise exception 'expected INVALID_ADDON';
exception when others then
  assert sqlerrm like '%INVALID_ADDON%', 'unexpected error: ' || sqlerrm;
end $$;

do $$
begin
  perform public.create_consultation_request(
    (select id from public.services where slug = 'seminar'),
    '{"full_name":"Klien Uji","email":"uji4@example.com","phone":"6281200000003"}',
    '{"consultation_categories":["Keluarga"],"initial_story":"Cerita uji coba minimal sepuluh karakter","problem_duration":"unsure","daily_activity_impact":"moderate","previous_consultation":"no","consents":{}}',
    '{}'
  );
  raise exception 'expected SERVICE_UNAVAILABLE';
exception when others then
  assert sqlerrm like '%SERVICE_UNAVAILABLE%', 'unexpected error: ' || sqlerrm;
end $$;

-- 5. Anonymous visitors can read services but not requests, screening, or the function
set local role anon;
do $$
begin
  assert (select count(*) from public.services) = 5, 'anon should see active services';
  begin
    perform 1 from public.consultation_requests;
    raise exception 'anon could read consultation_requests';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.intake_responses;
    raise exception 'anon could read intake_responses';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.create_consultation_request(gen_random_uuid(), '{}', '{}', '{}');
    raise exception 'anon could execute create_consultation_request';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- 6. A signed-in user without a staff profile sees no requests
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';
do $$
begin
  assert (select count(*) from public.consultation_requests) = 0, 'non-staff must not see requests';
end $$;
reset role;

rollback;
\echo 'smoke test passed'
