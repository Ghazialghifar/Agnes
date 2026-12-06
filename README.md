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

## Fitur

### Website Publik
- Homepage dengan informasi psikolog
- Halaman layanan dengan harga
- FAQ
- Halaman kontak
- Halaman legal (privasi, syarat, kebijakan pembatalan)

### Booking
- Pemilihan layanan (online/offline)
- Kalender ketersediaan real-time
- Pemilihan slot waktu
- Formulir identitas klien
- Screening awal (intake)
- Persetujuan kebijakan
- Pembayaran via Midtrans
- Konfirmasi otomatis email

### Dashboard Psikolog
- Overview booking
- Kalender konsultasi
- Manajemen booking
- Data klien dan screening
- Pengaturan layanan & harga
- Pengaturan jadwal
- Laporan

### Keamanan
- Row Level Security (RLS) di Supabase
- Service role hanya di server
- Validasi server-side dengan Zod
- Signature verification webhook
- Token untuk akses mandiri (reschedule/cancel)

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

### Midtrans Production

1. Verifikasi akun merchant
2. Ganti `MIDTRANS_IS_PRODUCTION=true`
3. Update credentials
4. Set webhook URL production

## Lisensi

Private - All rights reserved.
