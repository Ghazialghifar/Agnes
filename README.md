# Platform Psikolog Profesional

Website psikolog profesional dengan sistem booking konsultasi otomatis, screening awal klien, pembayaran online, dan dashboard pengelolaan.

## Teknologi

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js Route Handlers, Supabase (PostgreSQL, Auth, RLS)
- **Pembayaran**: Midtrans Snap (redirect mode)
- **Email**: Resend + React Email
- **Kalender**: Google Calendar API (opsional)
- **Deployment**: Vercel

## Pengembangan Lokal

### Prasyarat

- Node.js 22+
- pnpm 9+ (disarankan) atau npm
- Akun Supabase (database + auth)
- Akun Midtrans (sandbox untuk development)
- Akun Resend (email)

### Langkah-langkah

1. **Clone repository**

```bash
git clone https://github.com/your-username/psychologist-platform.git
cd psychologist-platform
pnpm install
```

2. **Buat project Supabase**

   - Buat project baru di [supabase.com](https://supabase.com)
   - Catat `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dari Settings > API
   - Buat `SUPABASE_SERVICE_ROLE_KEY` dari Settings > API (rahasia)

3. **Jalankan migrasi database**

```bash
# Install Supabase CLI
npm install -g supabase

# Link ke project
supabase link --project-ref your-project-ref

# Push migrasi
supabase db push
```

4. **Konfigurasi environment**

```bash
cp .env.example .env.local
# Isi semua nilai yang diperlukan
```

5. **Buat akun psikolog pertama**

```bash
pnpm run provision:psychologist -- psikolog@contoh.com "password-kuat-yang-panjang" "Nama Psikolog"
```

Perintah ini membaca kredensial Supabase dari `.env.local` dan membuat satu akun staff dengan peran `psychologist`.

6. **Jalankan development server**

```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Struktur Proyek

```
├── app/                    # Next.js App Router
│   ├── (public)/          # Halaman publik
│   ├── (auth)/            # Autentikasi
│   ├── dashboard/         # Dashboard psikolog
│   ├── booking/           # Flow booking
│   └── api/               # API routes
├── components/
│   ├── ui/                # Komponen dasar shadcn/ui
│   ├── layout/            # Layout publik
│   ├── home/              # Komponen homepage
│   └── booking/           # Komponen booking
├── lib/
│   ├── supabase/          # Client Supabase
│   ├── payments/          # Integrasi Midtrans
│   ├── email/             # Template & pengiriman email
│   ├── booking/           # Logika booking
│   └── validations/       # Skema Zod
├── supabase/
│   └── migrations/        # SQL migrations
└── types/                 # TypeScript types
```

## Status fitur

Status per 7 Desember 2026. CI menjalankan typecheck, lint, production build, semua migrasi di Supabase lokal, dan `supabase/tests/smoke.sql`. Alur di browser dengan project Supabase sungguhan belum diuji.

| Area | Status |
|---|---|
| Website publik: Beranda, Profil Psikolog, Layanan & Harga, Ruang Jeda, Tanya Jawab, Hubungi Kami, Undang Seminar, halaman legal | Berfungsi. Identitas di `config/site.ts`, layanan & harga di tabel `services`. |
| Pendaftaran konsultasi: layanan → data diri → cerita → WhatsApp | Berfungsi. Tersimpan di `consultation_requests` + `intake_responses`. Validasi server (Zod), rate limit, honeypot, cek usia. |
| Konseling pasangan + tes MCMI | Berfungsi. Harga tambahan & syarat (pranikah / ≤ 2 tahun menikah) dicek di database. |
| Seminar | Form langsung ke WhatsApp, tidak disimpan di database. |
| Ruang Jeda | Berfungsi di browser saja; tidak ada data yang disimpan. |
| Dashboard: ringkasan, permintaan, detail + screening, catat jadwal & pembayaran | Berfungsi. Screening hanya terbaca role `psychologist` (RLS). |
| Pemilihan slot jadwal otomatis | Ditunda sampai jadwal final. Mesin slot (`bookings`, `create_booking_hold`, `lib/booking/availability.ts`) masih ada tapi tidak dipakai. |
| Email otomatis, Google Calendar, Midtrans | Belum. |
| Edit layanan, harga, profil dari dashboard | Belum. Sementara lewat Supabase Table Editor (`services`) dan `config/site.ts`. |

## Alur pendaftaran (sementara, tanpa jadwal otomatis)

1. Klien memilih layanan (plus opsi: status hubungan & tes MCMI untuk pasangan, area Bekasi untuk tatap muka, preferensi waktu).
2. Klien mengisi data diri, lalu cerita/screening, lalu persetujuan.
3. Server membuat `consultation_requests` (nomor `KA-YYMMDD-XXXXX`) dan membuka WhatsApp dengan pesan berisi nomor pendaftaran, nama, layanan, total biaya, dan preferensi waktu. **Isi screening tidak pernah dikirim ke WhatsApp.**
4. Psikolog mencocokkan jadwal & pembayaran di WhatsApp, lalu mencatatnya di **Dashboard → Permintaan Konsultasi**.

Nomor WhatsApp default ada di `config/site.ts` dan bisa diganti lewat env `NEXT_PUBLIC_WHATSAPP_NUMBER`.

## Deployment

### Vercel

1. Push kode ke GitHub
2. Import project di Vercel
3. Tambahkan environment variables
4. Deploy

### Supabase Production

1. Buat project production di Supabase
2. Jalankan migrasi
3. Update environment variables di Vercel
4. Disable sign-up di Auth settings

### Midtrans Production (belum aktif)

Saat Midtrans siap, `app/api/bookings/route.ts` perlu kembali memanggil `createMidtransTransaction`. Webhook di `app/api/webhooks/midtrans` sudah ada.

1. Verifikasi akun merchant
2. Ganti `MIDTRANS_IS_PRODUCTION=true`
3. Update credentials
4. Set webhook URL production

## Lisensi

Private - All rights reserved.
