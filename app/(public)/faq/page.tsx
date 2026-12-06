import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    question: "Berapa lama durasi sesi konseling?",
    answer: "Setiap sesi konseling berdurasi sekitar 60 menit. Waktu ini digunakan untuk berdiskusi dan mengeksplorasi permasalahan yang kamu hadapi bersama psikolog.",
  },
  {
    question: "Berapa biaya konsultasi?",
    answer: "Biaya konsultasi online adalah Rp150.000 per sesi, sedangkan konsultasi offline (tatap muka) adalah Rp250.000 per sesi. Pembayaran dilakukan secara online melalui Midtrans.",
  },
  {
    question: "Kapan jadwal konsultasi tersedia?",
    answer: "Jadwal tersedia setiap hari Senin–Sabtu, pukul 10.00–18.00 WIB. Kamu dapat melihat slot waktu yang tersedia secara langsung pada halaman booking.",
  },
  {
    question: "Bagaimana cara melakukan booking?",
    answer: "Pilih layanan (online/offline), pilih tanggal dan jam yang tersedia, isi identitas dan formulir screening, lalu lakukan pembayaran. Konfirmasi akan dikirim ke emailmu secara otomatis.",
  },
  {
    question: "Apakah saya harus menghubungi WhatsApp untuk booking?",
    answer: "Tidak. Seluruh proses booking dapat dilakukan melalui website ini. WhatsApp hanya digunakan untuk bantuan teknis atau pertanyaan yang memerlukan komunikasi langsung.",
  },
  {
    question: "Bagaimana cara mengubah jadwal konsultasi?",
    answer: "Kamu dapat mengubah jadwal secara mandiri melalui tautan yang dikirim di email konfirmasi. Perubahan jadwal dapat dilakukan paling lambat 24 jam sebelum sesi dimulai.",
  },
  {
    question: "Bagaimana cara membatalkan booking?",
    answer: "Pembatalan dapat dilakukan melalui tautan di email konfirmasi, paling lambat 24 jam sebelum sesi. Pembatalan yang memenuhi syarat berhak mendapatkan refund.",
  },
  {
    question: "Apakah informasi yang saya sampaikan rahasia?",
    answer: "Ya, informasi yang kamu sampaikan dalam sesi konseling bersifat rahasia dan dilindungi kode etik profesi psikolog. Pengecualian hanya dalam situasi yang melibatkan risiko keselamatan.",
  },
  {
    question: "Apakah layanan ini dapat digunakan dalam keadaan darurat?",
    answer: "Tidak. Layanan ini bukan layanan darurat. Jika kamu sedang mengalami krisis atau membutuhkan bantuan segera, silakan hubungi layanan darurat setempat atau kunjungi IGD rumah sakit terdekat.",
  },
];

export default function FAQPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Pertanyaan Umum</h1>
          
          <Accordion type="single" collapsible className="mt-10 w-full">
            {FAQ_ITEMS.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
