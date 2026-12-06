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

Status per 6 Desember 2026. "Berfungsi" berarti kode sudah lolos typecheck, lint, dan production build di CI; alur end-to-end dengan database sungguhan belum diuji.

| Area | Status |
|---|---|
| Website publik (beranda, tentang, layanan, FAQ, kontak, legal) | Berfungsi. Identitas dari `config/site.ts`, harga dari tabel `services`. |
| Booking: layanan, kalender slot, data diri, kategori, screening, persetujuan | Berfungsi. Validasi ulang di server (Zod), rate limit, honeypot, cek usia minimum. |
| Penahanan slot & anti double booking | Berfungsi di database (`create_booking_hold` + exclusion constraint). |
| Pembayaran | **Sementara via WhatsApp** (lihat bagian di bawah). Midtrans belum dipakai. |
| Dashboard: ringkasan, daftar booking, detail + screening, konfirmasi bayar, batalkan | Berfungsi. Screening hanya terbaca oleh role `psychologist` (RLS). |
| Email otomatis & pengingat (Resend) | Belum. Antrean `notifications` terisi tapi belum ada pengirim. |
| Reschedule/cancel mandiri via tautan | Belum. Sementara lewat WhatsApp; fungsi database sudah ada. |
| Dashboard: kalender, layanan & harga, jadwal kerja, laporan, pengaturan | Belum. Ubah sementara lewat Supabase Table Editor. |
| Google Calendar / Meet | Belum. |

## Pembayaran sementara via WhatsApp

Alur saat ini:

1. Klien memilih jadwal dan mengisi formulir. Server membuat booking berstatus `pending_payment` dan menahan slot selama `practice_settings.payment_expiry_minutes` (default 180 menit).
2. Klien diarahkan ke WhatsApp dengan pesan terisi otomatis: nomor booking, nama, layanan, jadwal, biaya. **Isi screening tidak pernah dikirim ke WhatsApp.**
3. Psikolog mengirim info rekening/QRIS lewat WhatsApp dan memeriksa transfer.
4. Di **Dashboard → Booking & Screening → (booking) → Konfirmasi pembayaran diterima**. Booking menjadi `confirmed`.

Catatan:
- Konfirmasi memakai fungsi `apply_payment_status` yang sama dengan webhook Midtrans, jadi aman diklik dua kali.
- Jika konfirmasi dilakukan setelah batas tahan slot, sistem tetap mengonfirmasi bila slot masih kosong. Bila slot sudah diambil orang lain, muncul peringatan "Perlu perhatian" di dashboard.
- Set nomor WhatsApp di env `NEXT_PUBLIC_WHATSAPP_NUMBER` (format `62812...`). Tanpa nomor ini tombol WhatsApp disembunyikan dan klien diberi tahu untuk menyimpan nomor booking.
- Untuk sapaan otomatis "Butuh Bantuan?", atur *greeting message* di WhatsApp Business: arahkan booking ke website dan minta klien tidak mengirim cerita detail lewat chat.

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
