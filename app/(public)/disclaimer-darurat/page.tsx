import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

export default function DisclaimerDaruratPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl">Disclaimer Darurat</h1>
          
          <Alert variant="warning" className="mt-10">
            <AlertTriangle className="size-5" />
            <AlertTitle>Penting</AlertTitle>
            <AlertDescription>
              Layanan konseling ini BUKAN layanan darurat. Jika Anda sedang mengalami krisis atau
              membutuhkan bantuan segera, jangan menunggu sesi konsultasi.
            </AlertDescription>
          </Alert>

          <div className="prose-legal mt-8">
            <h2>Kapan Mencari Bantuan Segera?</h2>
            <p>Hubungi layanan darurat atau kunjungi IGD rumah sakit terdekat jika:</p>
            <ul>
              <li>Anda memiliki pikiran untuk menyakiti diri sendiri atau mengakhiri hidup.</li>
              <li>Anda memiliki pikiran untuk menyakiti orang lain.</li>
              <li>Anda mengalami halusinasi atau episode psikotik.</li>
              <li>Anda berada dalam situasi kekerasan atau bahaya fisik.</li>
              <li>Anda merasa tidak bisa menjamin keselamatan diri sendiri.</li>
            </ul>

            <h2>Kontak Darurat di Indonesia</h2>
            <ul>
              <li><strong> ambulans dan keadaan darurat: 119</strong></li>
              <li><strong>Into The Light Indonesia (pencegahan bunuh diri):</strong> 119 ext 8</li>
              <li><strong>Yayasan Pulih:</strong> (021) 788-42580</li>
              <li><strong>LSM Jangan Bunuh Diri:</strong> 0811-896-979</li>
            </ul>

            <h2>Layanan Kami</h2>
            <p>
              Layanan konseling kami dirancang untuk mendampingi Anda dalam mengeksplorasi dan
              memahami berbagai situasi hidup, bukan untuk menangani krisis akut. Formulir booking
              dan screening tidak dipantau secara real-time.
            </p>

            <p>
              Jika Anda sedang dalam kondisi krisis, mohon untuk tidak menunggu sesi konsultasi.
              Keselamatan Anda adalah prioritas utama.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
