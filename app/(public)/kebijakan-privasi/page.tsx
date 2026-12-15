import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Cara data pribadi dan informasi screening dikumpulkan, digunakan, disimpan, dan dilindungi.",
  alternates: { canonical: "/kebijakan-privasi" },
};

export default function KebijakanPrivasiPage() {
  const s = siteConfig;
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl">Kebijakan Privasi</h1>

          <div className="prose-legal mt-10">
            <p>
              Kebijakan ini menjelaskan bagaimana {s.psychologistName}, {s.psychologistTitle} (&quot;kami&quot;) mengelola
              data pribadi yang kamu berikan melalui website {s.brandName}, dengan memperhatikan Undang-Undang Nomor 27
              Tahun 2022 tentang Pelindungan Data Pribadi.
            </p>

            <h2>1. Data yang kami kumpulkan</h2>
            <ul>
              <li>
                <strong>Identitas dan kontak:</strong> nama lengkap, nama panggilan, tanggal lahir, jenis kelamin (opsional),
                nomor WhatsApp, email, domisili (opsional), pekerjaan atau status pendidikan (opsional).
              </li>
              <li>
                <strong>Informasi screening:</strong> kategori kebutuhan konsultasi, gambaran situasi yang kamu ceritakan,
                sejak kapan situasi dialami, pengaruhnya terhadap aktivitas, riwayat konsultasi sebelumnya, dan harapan dari
                sesi. Informasi ini termasuk data pribadi yang bersifat spesifik (data kesehatan).
              </li>
              <li>
                <strong>Data booking dan pembayaran:</strong> layanan, jadwal, nominal, status pembayaran, dan catatan
                konfirmasi pembayaran. Kami tidak menyimpan data kartu atau rekening bank.
              </li>
              <li>
                <strong>Catatan persetujuan:</strong> versi dan waktu persetujuan, serta sidik digital (hash) alamat IP dan
                jenis browser untuk keperluan audit.
              </li>
            </ul>

            <h2>2. Tujuan dan dasar pemrosesan</h2>
            <ul>
              <li>Mengelola booking, jadwal, dan pembayaran sesi (pelaksanaan layanan yang kamu minta).</li>
              <li>Membantu psikolog memahami gambaran awal kebutuhanmu sebelum sesi (berdasarkan persetujuanmu).</li>
              <li>Menghubungimu terkait jadwal, pembayaran, atau perubahan sesi.</li>
              <li>Memenuhi kewajiban hukum dan kode etik profesi psikologi.</li>
            </ul>
            <p>Informasi screening bukan diagnosis dan tidak diolah secara otomatis untuk menghasilkan kesimpulan klinis.</p>

            <h2>3. Siapa yang dapat mengakses</h2>
            <p>
              Informasi screening hanya dapat dibaca oleh psikolog melalui dashboard yang dilindungi login. Data
              administratif (nama, kontak, jadwal) dapat diakses oleh psikolog untuk keperluan layanan.
            </p>
            <p>Pihak ketiga yang memproses data atas nama kami:</p>
            <ul>
              <li>Supabase: penyimpanan database (data tersimpan terenkripsi saat disimpan).</li>
              <li>Vercel: hosting website.</li>
              <li>
                WhatsApp (Meta): komunikasi pembayaran dan bantuan. Pesan WhatsApp dari website hanya berisi nomor booking,
                nama, layanan, jadwal, dan biaya, tanpa isi screening.
              </li>
            </ul>
            <p>Kami tidak menjual data pribadi dan tidak menggunakannya untuk iklan.</p>

            <h2>4. Batas kerahasiaan</h2>
            <p>Kerahasiaan dijaga sesuai kode etik psikologi. Pengecualian terbatas dapat berlaku apabila:</p>
            <ul>
              <li>Ada risiko serius terhadap keselamatan dirimu atau orang lain.</li>
              <li>Ada dugaan kekerasan terhadap anak atau kelompok rentan.</li>
              <li>Diwajibkan oleh peraturan perundang-undangan atau perintah pengadilan.</li>
            </ul>

            <h2>5. Penyimpanan dan penghapusan</h2>
            <ul>
              <li>Informasi screening disimpan paling lama 24 bulan setelah tanggal sesi, lalu dihapus.</li>
              <li>Data booking dan pembayaran disimpan selama diperlukan untuk administrasi dan kewajiban hukum.</li>
              <li>Formulir screening tidak disimpan di perangkatmu (tidak menggunakan penyimpanan lokal browser).</li>
            </ul>

            <h2>6. Hak kamu</h2>
            <p>Kamu dapat meminta untuk:</p>
            <ul>
              <li>Mengakses atau mendapatkan salinan data pribadimu.</li>
              <li>Memperbaiki data yang tidak akurat.</li>
              <li>Menghapus data atau menarik persetujuan, dengan memperhatikan kewajiban pencatatan yang berlaku.</li>
            </ul>
            <p>
              Ajukan permintaan melalui kontak di halaman <Link href="/kontak">Kontak</Link> dengan menyebutkan nama dan nomor
              booking. Kami akan memverifikasi identitasmu sebelum memproses permintaan.
            </p>

            <h2>7. Perubahan kebijakan</h2>
            <p>Perubahan kebijakan akan diumumkan di halaman ini beserta tanggal pembaruannya.</p>

            <p className="mt-8 text-sm text-muted-foreground">Terakhir diperbarui: 6 Desember 2026</p>
          </div>
        </div>
      </div>
    </div>
  );
}
