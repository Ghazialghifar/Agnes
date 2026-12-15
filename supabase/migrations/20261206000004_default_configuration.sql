-- =============================================================================
-- Default configuration (NOT client data). Everything here is editable from the
-- dashboard. Placeholders in [brackets] must be replaced by the psychologist.
-- =============================================================================

insert into public.practice_settings (
  id,
  short_bio,
  long_bio,
  approach,
  focus_areas,
  cancellation_policy,
  reschedule_policy,
  refund_policy,
  underage_policy
) values (
  1,
  '[Deskripsi singkat tentang psikolog. Ganti melalui Dashboard → Pengaturan.]',
  '[Perkenalan lengkap psikolog. Ganti melalui Dashboard → Pengaturan.]',
  '[Jelaskan pendekatan konseling yang digunakan. Ganti melalui Dashboard → Pengaturan.]',
  '["Hubungan dan keluarga", "Pekerjaan dan pendidikan", "Kecemasan dan stres", "Kepercayaan diri", "Kehilangan dan duka", "Pengembangan diri"]'::jsonb,
  'Pembatalan dapat dilakukan secara mandiri melalui tautan di email paling lambat 24 jam sebelum sesi dimulai. Pembatalan kurang dari 24 jam sebelum sesi tidak dapat dilakukan melalui sistem.',
  'Perubahan jadwal dapat dilakukan secara mandiri satu kali melalui tautan di email, paling lambat 24 jam sebelum sesi dimulai, selama slot pengganti tersedia.',
  'Pembatalan yang memenuhi ketentuan berhak atas pengembalian dana penuh. Refund diproses secara manual ke rekening atau metode pembayaran yang disepakati, paling lambat 7 hari kerja setelah pembatalan dikonfirmasi. Pembatalan kurang dari 24 jam atau ketidakhadiran tanpa pemberitahuan tidak mendapatkan refund.',
  'Layanan konseling individual melalui sistem booking ini diperuntukkan bagi klien berusia 18 tahun ke atas. Untuk klien di bawah usia tersebut, silakan hubungi psikolog terlebih dahulu agar dapat didiskusikan bersama orang tua atau wali.'
)
on conflict (id) do nothing;

insert into public.services (slug, name, type, short_description, description, duration_minutes, buffer_minutes, price, meeting_platform, location, terms, sort_order)
values
  (
    'konseling-online',
    'Konseling Individual Online',
    'online',
    'Sesi konseling individual melalui video meeting dari tempat yang nyaman bagimu.',
    'Sesi konseling individual yang dilakukan secara online untuk membantu kamu mengeksplorasi pikiran, perasaan, dan situasi yang sedang dihadapi dari tempat yang nyaman bagimu.',
    60, 30, 150000,
    'Google Meet',
    null,
    'Pastikan koneksi internet stabil dan kamu berada di ruang yang privat selama sesi. Tautan meeting dikirim melalui email setelah pembayaran terkonfirmasi.',
    1
  ),
  (
    'konseling-offline',
    'Konseling Individual Offline',
    'offline',
    'Sesi konseling individual secara tatap muka di ruang praktik.',
    'Sesi konseling individual secara tatap muka dalam ruang yang privat dan nyaman.',
    60, 30, 250000,
    null,
    null,
    'Harap datang 5–10 menit sebelum sesi dimulai. Keterlambatan tidak menambah durasi sesi.',
    2
  )
on conflict (slug) do nothing;

-- Default working hours: Monday–Saturday, 10.00–18.00 WIB, both service types.
insert into public.availability_rules (weekday, start_time, end_time, service_type)
select d, time '10:00', time '18:00', null
  from generate_series(1, 6) as d
 where not exists (select 1 from public.availability_rules);
