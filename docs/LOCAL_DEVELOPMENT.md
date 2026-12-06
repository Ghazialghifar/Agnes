# Panduan Menjalankan Website di Komputer Lokal

Panduan lengkap dari awal untuk menjalankan platform psikolog di komputer Anda.

---

## Daftar Isi

1. [Instalasi Software yang Dibutuhkan](#1-instalasi-software-yang-dibutuhkan)
2. [Clone Repository](#2-clone-repository)
3. [Install Dependencies](#3-install-dependencies)
4. [Setup Supabase](#4-setup-supabase)
5. [Konfigurasi Environment Variables](#5-konfigurasi-environment-variables)
6. [Jalankan Migrasi Database](#6-jalankan-migrasi-database)
7. [Jalankan Development Server](#7-jalankan-development-server)
8. [Buat Akun Psikolog Pertama](#8-buat-akun-psikolog-pertama)
9. [Testing](#9-testing)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Instalasi Software yang Dibutuhkan

### 1.1 Cek Apakah Sudah Terinstall

Buka **Command Prompt** (Windows) atau **Terminal** (Mac/Linux), lalu jalankan:

```bash
node --version
npm --version
git --version
```

Jika muncul versi (contoh: `v22.0.0`), berarti sudah terinstall.

### 1.2 Install Jika Belum Ada

#### Node.js (Wajib)
1. Buka https://nodejs.org
2. Download versi **LTS** (Long Term Support)
3. Jalankan installer, klik Next sampai selesai
4. Restart terminal/command prompt
5. Verifikasi: `node --version` harus menampilkan versi

#### Git (Wajib)
1. Buka https://git-scm.com/downloads
2. Download untuk sistem operasi Anda
3. Jalankan installer dengan pengaturan default
4. Restart terminal
5. Verifikasi: `git --version`

#### VS Code (Opsional, tapi direkomendasikan)
1. Buka https://code.visualstudio.com
2. Download dan install
3. Ini akan memudahkan edit file

---

## 2. Clone Repository

### 2.1 Buka Terminal di Folder yang Diinginkan

**Windows:**
- Buka File Explorer
- Navigate ke folder tempat Anda ingin menyimpan project (contoh: `D:\Projects`)
- Klik kanan di area kosong → "Open in Terminal" atau "Git Bash Here"

**Mac/Linux:**
- Buka Terminal
- Navigate ke folder: `cd ~/Projects` (atau folder lain)

### 2.2 Clone Repository

```bash
# Clone dari GitHub
git clone https://github.com/Ghazialghifar/Agnes.git

# Masuk ke folder project
cd Agnes
```

Jika repository private dan meminta login:
- Username: username GitHub Anda
- Password: gunakan Personal Access Token (bukan password)
  - Cara buat token: GitHub → Settings → Developer settings → Personal access tokens → Generate new token

---

## 3. Install Dependencies

### 3.1 Install Semua Package

```bash
npm install
```

Proses ini membutuhkan waktu 2-5 menit tergantung kecepatan internet.

### 3.2 Jika Error

Jika muncul error, coba:

```bash
# Hapus cache npm
npm cache clean --force

# Hapus folder node_modules dan file package-lock.json
rm -rf node_modules package-lock.json

# Install ulang
npm install
```

**Untuk Windows (PowerShell):**
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

---

## 4. Setup Supabase

### 4.1 Buat Akun Supabase

1. Buka https://supabase.com
2. Klik **"Start your project"**
3. Login dengan GitHub atau buat akun baru

### 4.2 Buat Project Baru

1. Klik **"New project"**
2. Isi form:
   - **Name:** `psychologist-platform` (atau nama lain)
   - **Database Password:** Buat password yang kuat, SIMPAN BAIK-BAIK!
   - **Region:** Pilih **Southeast Asia (Singapore)** untuk latency terbaik dari Indonesia
3. Klik **"Create new project"**
4. Tunggu 1-2 menit sampai project selesai dibuat

### 4.3 Dapatkan API Keys

1. Di dashboard Supabase, klik **Settings** (icon gear di sidebar kiri)
2. Klik **API** di menu
3. Copy dan simpan nilai berikut:

```
Project URL: https://xxxxxxxx.supabase.co
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **PENTING:** `service_role` key bersifat rahasia! Jangan share ke siapapun dan jangan commit ke GitHub.

---

## 5. Konfigurasi Environment Variables

### 5.1 Copy File Contoh

```bash
# Di folder project Agnes
cp .env.example .env.local
```

**Windows Command Prompt:**
```cmd
copy .env.example .env.local
```

### 5.2 Edit File .env.local

Buka file `.env.local` dengan text editor (VS Code, Notepad, dll).

Isi dengan nilai dari Supabase:

```env
# =============================================================================
# WAJIB DIISI - Dari Supabase Dashboard
# =============================================================================

# URL dari browser (ganti localhost:3000 jika deploy ke production)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Dari Supabase > Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx

# =============================================================================
# OPTIONAL - Untuk testing, bisa diisi nanti
# =============================================================================

# Midtrans (daftar di midtrans.com, gunakan Sandbox untuk testing)
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxx
MIDTRANS_IS_PRODUCTION=false

# Resend Email (daftar di resend.com)
RESEND_API_KEY=re_xxxxx
EMAIL_FROM="Konsultasi <noreply@yourdomain.com>"

# Cron Jobs (isi dengan string random)
CRON_SECRET=random-string-rahasia-12345
```

### 5.3 Minimal Configuration

Untuk bisa menjalankan website, **minimal** isi:
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Yang lain bisa diisi nanti setelah website berjalan.

---

## 6. Jalankan Migrasi Database

Ada dua cara untuk menjalankan migrasi:

### Cara 1: Melalui Supabase Dashboard (Lebih Mudah)

1. Buka project Supabase Anda
2. Klik **SQL Editor** di sidebar kiri
3. Klik **"New query"**
4. Copy-paste isi file berikut **secara berurutan**:

   **File 1:** `supabase/migrations/20261206000001_core_schema.sql`
   - Buka file di VS Code
   - Copy seluruh isi
   - Paste ke SQL Editor
   - Klik **Run** (atah tekan Ctrl+Enter)

   **File 2:** `supabase/migrations/20261206000002_booking_functions.sql`
   - Ulangi langkah di atas

   **File 3:** `supabase/migrations/20261206000003_row_level_security.sql`
   - Ulangi langkah di atas

   **File 4:** `supabase/migrations/20261206000004_default_configuration.sql`
   - Ulangi langkah di atas

5. Jika berhasil, akan muncul pesan "Success. No rows returned"

### Cara 2: Menggunakan Supabase CLI (Untuk Developer)

```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Link ke project Anda (ganti dengan project ref Anda)
supabase link --project-ref xxxxxxxxx

# Push migrasi
supabase db push
```

---

## 7. Jalankan Development Server

### 7.1 Start Server

```bash
npm run dev
```

Akan muncul output seperti:

```
> psychologist-platform@0.1.0 dev
> next dev

   ▲ Next.js 16.5.0
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Starting...
 ✓ Ready in 3.2s
```

### 7.2 Buka di Browser

Buka browser dan akses:
- **http://localhost:3000**

Anda akan melihat homepage website psikolog.

### 7.3 Hot Reload

Setiap kali Anda mengubah file, browser akan otomatis refresh. Tidak perlu restart server.

### 7.4 Stop Server

Untuk menghentikan server, tekan `Ctrl + C` di terminal.

---

## 8. Buat Akun Psikolog Pertama

Sebelum bisa login ke dashboard, Anda perlu membuat akun psikolog.

### 8.1 Jalankan Script Provision

```bash
npm run provision:psychologist -- email@contoh.com "Password-Yang-Kuat-123!" "Dr. Nama Psikolog"
```

Tanda `--` penting: tanda tersebut meneruskan email, password, dan nama ke script. Script otomatis membaca kredensial Supabase dari file `.env.local`.

Ganti:
- `email@contoh.com` → email Anda
- `Password123!` → password yang kuat
- `"Dr. Nama Psikolog"` → nama lengkap psikolog

### 8.2 Jika Berhasil

Akan muncul:

```
=== Psychologist Account Provisioning ===

Creating psychologist account for: email@contoh.com

✓ Psychologist account created successfully!
  ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  Email: email@contoh.com
  Name: Dr. Nama Psikolog

You can now log in to the dashboard at /login
```

### 8.3 Login ke Dashboard

1. Buka **http://localhost:3000/login**
2. Masukkan email dan password yang tadi dibuat
3. Anda akan diarahkan ke dashboard

---

## 9. Testing

### 9.1 Test Booking Flow

1. Buka **http://localhost:3000/booking**
2. Pilih layanan (Online atau Offline)
3. Pilih tanggal dan waktu
4. Isi formulir identitas
5. Isi screening awal
6. Lihat halaman konfirmasi

**Catatan:** Pembayaran tidak akan berfungsi tanpa konfigurasi Midtrans.

### 9.2 Test Dashboard

1. Login di **http://localhost:3000/login**
2. Lihat overview
3. Cek menu-menu di sidebar

### 9.3 Type Check & Lint

```bash
# Cek error TypeScript
npm run typecheck

# Cek linting
npm run lint

# Build untuk production
npm run build
```

---

## 10. Troubleshooting

### Error: "Module not found"

```bash
# Hapus node_modules dan install ulang
rm -rf node_modules package-lock.json
npm install
```

### Error: "Invalid Supabase URL"

- Pastikan `NEXT_PUBLIC_SUPABASE_URL` di `.env.local` benar
- Format harus: `https://xxxxxxxx.supabase.co`
- Restart server setelah mengubah `.env.local`

### Error: "relation 'public.services' does not exist"

- Migrasi database belum dijalankan
- Ikuti langkah 6 di atas

### Error: "permission denied for table"

- RLS policies belum dijalankan
- Jalankan file migrasi nomor 3 (row_level_security.sql)

### Halaman Kosong / Blank

1. Buka Developer Tools (F12)
2. Lihat tab **Console** untuk error
3. Lihat tab **Network** untuk request yang gagal

### Port 3000 Sudah Digunakan

```bash
# Gunakan port lain
npm run dev -- -p 3001
```

### Error pada npm install

```bash
# Clear cache npm
npm cache clean --force

# Coba install dengan verbose
npm install --verbose
```

---

## Tips Penting

1. **Restart server** setelah mengubah file `.env.local`
2. **Hard refresh** browser (Ctrl+Shift+R) jika ada cache issue
3. **Cek Console** browser jika ada yang tidak berfungsi
4. **Simpan password database** Supabase di tempat aman
5. **Jangan commit file `.env.local`** ke GitHub

---

## File Struktur Penting

```
Agnes/
├── app/                    # Halaman website
│   ├── (public)/          # Halaman publik (homepage, dll)
│   ├── dashboard/         # Halaman dashboard psikolog
│   ├── login/             # Halaman login
│   ├── booking/           # Flow booking
│   └── api/               # API endpoints
├── components/            # Komponen React
│   └── ui/               # Komponen UI (button, card, dll)
├── lib/                   # Library dan utilities
│   ├── supabase/         # Client Supabase
│   ├── payments/         # Integrasi Midtrans
│   └── email/            # Template email
├── supabase/
│   └── migrations/       # File SQL migrasi database
├── .env.local            # Environment variables (DIBUAT SENDIRI)
└── .env.example          # Contoh environment variables
```

---

## Next Steps

Setelah website berjalan:

1. **Daftar Midtrans Sandbox**
   - Buka https://dashboard.sandbox.midtrans.com
   - Daftar dengan email
   - Dapatkan Server Key dan Client Key
   - Masukkan ke `.env.local`

2. **Daftar Resend**
   - Buka https://resend.com
   - Daftar dan verifikasi domain
   - Dapatkan API Key
   - Masukkan ke `.env.local`

3. **Kustomisasi Konten**
   - Edit placeholder `[Nama Psikolog]`, `[Email]`, dll
   - Ganti foto di folder `public/`
   - Sesuaikan harga di dashboard

---

## Butuh Bantuan?

Jika mengalami error yang tidak ada di panduan ini:
1. Copy pesan error lengkap
2. Sertakan langkah yang sudah dilakukan
3. Tanyakan di chat
