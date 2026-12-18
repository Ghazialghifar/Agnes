-- Service presentation updates from the practice.
-- CBT is an approach used in counseling, not a separate service.

update public.practice_settings
set practice_address = 'Coworking space di Kota Bekasi dan Kabupaten Bekasi, disepakati bersama klien.'
where id = 1;

update public.services
set
  meeting_platform = 'Zoom, panggilan WhatsApp, atau video call WhatsApp',
  short_description = 'Sesi konseling melalui Zoom, panggilan WhatsApp, atau video call WhatsApp.',
  description = 'Sesi konseling individual selama satu jam melalui Zoom, panggilan WhatsApp, atau video call WhatsApp. Metode konseling disesuaikan dengan kondisi, kebutuhan, dan hasil asesmen awal.'
where slug = 'konseling-online';

update public.services
set
  location = 'Coworking space di Kota Bekasi dan Kabupaten Bekasi',
  short_description = 'Sesi tatap muka di coworking space Kota Bekasi atau Kabupaten Bekasi.',
  description = 'Sesi konseling individual selama satu jam di coworking space yang disepakati bersama di Kota Bekasi atau Kabupaten Bekasi.'
where slug = 'konseling-offline';

update public.services
set
  price_unit = 'mulai dari, menyesuaikan kebutuhan',
  short_description = 'Seminar untuk sekolah dan komunitas, dengan topik dan format yang disesuaikan.',
  description = 'Seminar edukasi untuk sekolah dan komunitas. Topik, format, durasi, jumlah peserta, dan kebutuhan acara dibahas serta disesuaikan bersama. Saat ini belum menerima undangan dari perusahaan.'
where slug = 'seminar';
