import { siteConfig } from "@/config/site";

export default function SyaratKetentuanPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl">Syarat dan Ketentuan</h1>
          
          <div className="prose-legal mt-10">
            <p>
              Dengan menggunakan layanan konseling {siteConfig.psychologistName}, Anda menyetujui syarat dan ketentuan berikut.
            </p>

            <h2>1. Layanan</h2>
            <p>
              Layanan konseling individual disediakan oleh psikolog berlisensi. Sesi dapat dilakukan secara
              online melalui video meeting atau offline di lokasi praktik yang ditentukan.
            </p>

            <h2>2. Booking dan Pembayaran</h2>
            <ul>
              <li>Booking dilakukan melalui sistem online yang tersedia di website.</li>
              <li>Setelah formulir dikirim, slot ditahan sementara dan informasi pembayaran diberikan melalui WhatsApp.</li>
              <li>Booking terkonfirmasi setelah pembayaran diverifikasi oleh psikolog.</li>
              <li>Jika pembayaran belum diterima sampai batas waktu tahan slot, slot dapat dilepas dan dipilih orang lain.</li>
              <li>Harga layanan dapat berubah dan akan diinformasikan melalui website.</li>
            </ul>

            <h2>3. Kewajiban Klien</h2>
            <ul>
              <li>Memberikan informasi yang benar dan akurat dalam formulir booking dan screening.</li>
              <li>Hadir tepat waktu pada sesi yang telah dijadwalkan.</li>
              <li>Menjaga kerahasiaan informasi yang dibagikan dalam sesi konseling.</li>
              <li>Tidak merekam sesi konseling tanpa persetujuan psikolog.</li>
            </ul>

            <h2>4. Perubahan dan Pembatalan</h2>
            <ul>
              <li>Perubahan jadwal dapat dilakukan paling lambat 24 jam sebelum sesi melalui WhatsApp dengan menyebutkan nomor booking.</li>
              <li>Pembatalan dengan pemberitahuan lebih dari 24 jam berhak mendapatkan refund penuh.</li>
              <li>Pembatalan kurang dari 24 jam atau ketidakhadiran tanpa pemberitahuan tidak mendapatkan refund.</li>
            </ul>

            <h2>5. Batasan Layanan</h2>
            <p>
              Layanan ini bukan layanan darurat. Jika Anda mengalami krisis atau membutuhkan bantuan segera,
              hubungi layanan darurat setempat atau kunjungi IGD rumah sakit terdekat.
            </p>

            <h2>6. Kerahasiaan</h2>
            <p>
              Informasi yang dibagikan dalam sesi konseling dilindungi kerahasiaan sesuai kode etik profesi
              psikolog, dengan pengecualian yang diwajibkan oleh hukum atau melibatkan risiko keselamatan.
            </p>

            <h2>7. Hak Kekayaan Intelektual</h2>
            <p>
              Seluruh konten di website ini dilindungi hak cipta dan tidak boleh direproduksi tanpa izin.
            </p>

            <h2>8. Perubahan Ketentuan</h2>
            <p>
              Kami berhak mengubah syarat dan ketentuan ini. Perubahan akan diumumkan di halaman ini.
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
