# Setup Supabase untuk Local Development

Panduan ini menyiapkan database dan autentikasi agar aplikasi dapat dijalankan dari `http://localhost:3000`.

> Jangan kirim **service role/secret key**, database password, atau isi `.env.local` melalui chat, screenshot, GitHub, maupun WhatsApp.

## Hasil akhir yang diharapkan

Setelah semua langkah selesai, Anda akan memiliki:

- Satu Supabase project aktif di region Singapore.
- Tiga nilai di `.env.local`: URL project, publishable/anon key, dan secret/service-role key.
- Ketujuh migrasi database telah dijalankan.
- Satu akun psikolog untuk login ke `/login`.

## 1. Buat project

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan masuk menggunakan akun GitHub atau email.
2. Pilih organisasi Anda lalu klik **New project**.
3. Isi form:
   - **Name**: `psychologist-platform-local`
   - **Database Password**: buat password kuat dan simpan di password manager. Password ini bukan password login website.
   - **Region**: **Southeast Asia (Singapore)**.
4. Klik **Create new project**.
5. Tunggu sampai status project menunjukkan **Active**.

## 2. Salin API credentials dengan aman

Di dashboard project:

1. Buka **Project Settings** (ikon roda gigi) → **API Keys**. Pada beberapa tampilan lama, namanya **Settings → API**.
2. Cari dan salin tiga nilai berikut:

| Di Supabase | Nama di `.env.local` | Aman dipakai di browser? |
|---|---|---|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` | Ya |
| Publishable key atau legacy `anon` key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya |
| Secret key atau legacy `service_role` key | `SUPABASE_SERVICE_ROLE_KEY` | **Tidak. Server saja.** |

Project terbaru mungkin menampilkan key bernama **Publishable** (`sb_publishable_...`) dan **Secret** (`sb_secret_...`). Keduanya dapat digunakan dengan nama environment variable proyek ini seperti pada tabel di atas.

## 3. Buat `.env.local`

Di folder root project, buat/copy file:

**Command Prompt:**

```cmd
copy .env.example .env.local
```

Kemudian buka `.env.local` di VS Code dan ubah empat nilai pertama menjadi seperti ini:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=https://abcxyzcompany.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_atau_key_anon_anda
SUPABASE_SERVICE_ROLE_KEY=sb_secret_atau_key_service_role_anda
```

Jangan gunakan tanda kutip kecuali nilainya memang memuat spasi. Simpan file. `.env.local` tidak boleh di-commit ke GitHub.

## 4. Jalankan database migration

1. Di dashboard Supabase, pilih **SQL Editor** pada navigasi kiri.
2. Klik **New query**.
3. Pada komputer Anda, buka folder berikut di VS Code:

   ```text
   Agnes-website\supabase\migrations
   ```

4. Jalankan file berikut **satu per satu dan dalam urutan persis ini**:

   1. `20261206000001_core_schema.sql`
   2. `20261206000002_booking_functions.sql`
   3. `20261206000003_row_level_security.sql`
   4. `20261206000004_default_configuration.sql`
   5. `20261206000005_manual_whatsapp_payment.sql`
   6. `20261207000006_consultation_requests.sql`
   7. `20261213000007_intake_v2_and_pricing.sql`

Kalau database Anda sudah pernah menjalankan file 1 sampai 6, cukup jalankan **file 7 saja**. File 7 berisi
harga per jam, pertanyaan keluhan dan data diri yang baru dari Bu Agnes, aturan layanan pernikahan maksimal 2 tahun,
dan fungsi `keep_alive` untuk mencegah project Supabase Free dijeda.

Untuk setiap file:

1. Buka file.
2. Tekan `Ctrl+A`, lalu `Ctrl+C` untuk menyalin seluruh isi.
3. Tempel pada SQL Editor Supabase.
4. Klik **Run** atau tekan `Ctrl+Enter`.
5. Pastikan muncul pesan sukses sebelum membuka file berikutnya.

Jika satu migration berwarna merah/gagal, jangan lanjut ke file berikutnya. Salin **pesan error saja**, tanpa menyalin API key atau password, lalu kirim ke chat ini.

## 5. Verifikasi tabel dan data awal

Pada SQL Editor, jalankan query berikut:

```sql
select slug, name, type, price, active
from public.services
order by sort_order;
```

Hasil yang benar memiliki dua baris:

| slug | layanan | harga |
|---|---|---:|
| `konseling-online` | Konseling Individual Online | 150000 |
| `konseling-offline` | Konseling Individual Offline | 250000 |

Kemudian jalankan:

```sql
select brand_name, timezone, min_notice_hours, max_advance_days
from public.practice_settings
where id = 1;
```

Satu baris dengan `Asia/Jakarta`, `24`, dan `30` berarti konfigurasi awal berhasil.

## 6. Konfigurasi Auth untuk development

1. Buka **Authentication** → **URL Configuration**.
2. Isi **Site URL** dengan:

   ```text
   http://localhost:3000
   ```

3. Tambahkan ke **Redirect URLs**:

   ```text
   http://localhost:3000/auth/callback
   ```

4. Buka **Authentication** → **Providers** → **Email**.
5. Nonaktifkan public sign-up bila tersedia. Aplikasi ini membuat akun staff secara terkontrol; pengguna publik tidak perlu membuat akun.

## 7. Jalankan aplikasi dan buat akun psikolog pertama

Terminal 1:

```cmd
cd /d "D:\Porto Kiro\Agnes-website"
npm run dev
```

Biarkan terminal ini tetap berjalan.

Terminal 2 (buka Command Prompt baru):

```cmd
cd /d "D:\Porto Kiro\Agnes-website"
npm run provision:psychologist -- namaanda@contoh.com "Gunakan-Password-Panjang-dan-Unik" "Nama Psikolog"
```

Jangan gunakan password contoh di atas. Buat password unik yang panjang.

Jika berhasil, buka:

```text
http://localhost:3000/login
```

Login dengan email dan password yang baru dibuat.

## Setelah Supabase berhasil

Saat website sudah tersambung, langkah selanjutnya adalah menambah Midtrans Sandbox dan Resend. Tanpa keduanya, Anda masih dapat menguji halaman publik, login, layanan, database, dan sebagian flow booking; checkout pembayaran dan email belum dapat diselesaikan.
