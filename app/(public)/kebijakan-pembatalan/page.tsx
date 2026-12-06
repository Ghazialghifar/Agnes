export default function KebijakanPembatalanPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl">Kebijakan Pembatalan dan Reschedule</h1>
          
          <div className="prose-legal mt-10">
            <h2>Pembatalan</h2>
            <p>
              Pembatalan dapat dilakukan secara mandiri melalui tautan yang dikirim di email konfirmasi
              paling lambat 24 jam sebelum sesi dimulai.
            </p>

            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="py-2 text-left">Waktu Pembatalan</th>
                  <th className="py-2 text-left">Refund</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2">Lebih dari 24 jam sebelum sesi</td>
                  <td className="py-2">Refund penuh</td>
                </tr>
                <tr>
                  <td className="py-2">Kurang dari 24 jam sebelum sesi</td>
                  <td className="py-2">Tidak ada refund</td>
                </tr>
                <tr>
                  <td className="py-2">Tidak hadir tanpa pemberitahuan</td>
                  <td className="py-2">Tidak ada refund</td>
                </tr>
              </tbody>
            </table>

            <p>
              Refund diproses secara manual ke rekening atau metode pembayaran yang disepakati,
              paling lambat 7 hari kerja setelah pembatalan dikonfirmasi.
            </p>

            <h2>Perubahan Jadwal (Reschedule)</h2>
            <p>
              Perubahan jadwal dapat dilakukan secara mandiri satu kali melalui tautan di email,
              paling lambat 24 jam sebelum sesi dimulai, selama slot pengganti tersedia.
            </p>

            <ul>
              <li>Maksimal 1x perubahan jadwal per booking.</li>
              <li>Perubahan jadwal kurang dari 24 jam sebelum sesi tidak dapat dilakukan melalui sistem.</li>
              <li>Jika memerlukan perubahan mendadak, silakan hubungi psikolog melalui WhatsApp.</li>
            </ul>

            <h2>Pembatalan oleh Psikolog</h2>
            <p>
              Dalam kondisi tertentu (darurat, sakit, force majeure), psikolog dapat membatalkan sesi.
              Klien akan dihubungi untuk menjadwalkan ulang atau proses refund penuh.
            </p>

            <h2>Ketentuan Khusus</h2>
            <p>
              Kebijakan ini dapat berubah. Perubahan akan diinformasikan melalui website dan
              berlaku untuk booking yang dilakukan setelah tanggal perubahan.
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
