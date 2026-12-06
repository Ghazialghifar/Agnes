export default function KebijakanPrivasiPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl">Kebijakan Privasi</h1>
          
          <div className="prose-legal mt-10">
            <p>
              Kebijakan Privasi ini menjelaskan bagaimana [Nama Brand] ("kami") mengumpulkan, menggunakan,
              dan melindungi informasi pribadi Anda saat menggunakan layanan konseling kami.
            </p>

            <h2>1. Informasi yang Kami Kumpulkan</h2>
            <p>Kami mengumpulkan informasi berikut:</p>
            <ul>
              <li><strong>Identitas:</strong> nama lengkap, nama panggilan, tanggal lahir, jenis kelamin, domisili, pekerjaan/status pendidikan.</li>
              <li><strong>Kontak:</strong> alamat email, nomor telepon/WhatsApp.</li>
              <li><strong>Informasi konsultasi:</strong> kategori permasalahan, gambaran awal situasi, durasi masalah, dampak terhadap aktivitas harian, riwayat konsultasi sebelumnya, dan harapan terhadap sesi.</li>
              <li><strong>Data transaksi:</strong> metode pembayaran, status pembayaran, dan informasi transaksi dari payment gateway.</li>
            </ul>

            <h2>2. Tujuan Pengumpulan</h2>
            <p>Informasi tersebut digunakan untuk:</p>
            <ul>
              <li>Memproses dan mengonfirmasi booking konsultasi.</li>
              <li>Mempersiapkan sesi konsultasi oleh psikolog.</li>
              <li>Mengirimkan pengingat dan informasi terkait sesi.</li>
              <li>Memenuhi kewajiban hukum dan kepatuhan profesional.</li>
            </ul>

            <h2>3. Kerahasiaan Informasi</h2>
            <p>
              Informasi yang Anda sampaikan dalam sesi konseling dan formulir screening bersifat rahasia.
              Akses dibatasi hanya kepada psikolog yang bertanggung jawab. Kami tidak membagikan informasi
              tersebut kepada pihak ketiga tanpa persetujuan Anda, kecuali:
            </p>
            <ul>
              <li>Diwajibkan oleh hukum.</li>
              <li>Terdapat risiko keselamatan terhadap diri sendiri atau orang lain.</li>
              <li>Terdapat dugaan kekerasan terhadap anak atau kelompok rentan.</li>
            </ul>

            <h2>4. Penyimpanan dan Keamanan</h2>
            <p>
              Data disimpan di infrastruktur cloud yang aman dengan enkripsi. Kami menerapkan langkah-langkah
              keamanan teknis dan organisatoris untuk melindungi data Anda. Data screening disimpan selama
              periode retensi yang ditetapkan dan akan dihapus setelahnya.
            </p>

            <h2>5. Hak Anda</h2>
            <p>Anda berhak untuk:</p>
            <ul>
              <li>Mengakses informasi pribadi yang kami simpan tentang Anda.</li>
              <li>Meminta perbaikan atau penghapusan data.</li>
              <li>Menarik persetujuan atas pemrosesan data.</li>
            </ul>

            <h2>6. Perubahan Kebijakan</h2>
            <p>
              Kebijakan ini dapat diperbarui. Perubahan akan diumumkan di halaman ini dengan tanggal efektif.
            </p>

            <h2>7. Kontak</h2>
            <p>
              Untuk pertanyaan terkait privasi, hubungi kami melalui email yang tercantum di halaman Kontak.
            </p>

            <p className="text-sm text-muted-foreground mt-8">
              Terakhir diperbarui: Desember 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
