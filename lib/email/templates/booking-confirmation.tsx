import {
  Body,
  Button,
  Container,
  Font,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "react-email";

import { formatDateTimeWib, formatTimeWib } from "@/lib/datetime";
import { formatRupiah } from "@/lib/utils";

interface BookingConfirmationEmailProps {
  clientName: string;
  bookingNumber: string;
  serviceName: string;
  serviceType: "online" | "offline";
  startAt: string;
  endAt: string;
  amount: number;
  meetingLink?: string | null;
  offlineLocation?: string | null;
  mapsUrl?: string | null;
  rescheduleUrl: string;
  cancellationUrl: string;
  practiceName: string;
  practiceEmail: string;
}

export function BookingConfirmationEmail({
  clientName,
  bookingNumber,
  serviceName,
  serviceType,
  startAt,
  endAt,
  amount,
  meetingLink,
  offlineLocation,
  mapsUrl,
  rescheduleUrl,
  cancellationUrl,
  practiceName,
  practiceEmail,
}: BookingConfirmationEmailProps) {
  const isOnline = serviceType === "online";

  return (
    <Html>
      <Head>
        <Font fontFamily="Plus Jakarta Sans" fallbackFontFamily="sans-serif" />
      </Head>
      <Preview>Konfirmasi booking konsultasi {serviceName} — {formatDateTimeWib(startAt)} WIB</Preview>
      <Tailwind>
        <Body className="bg-[#f4eee4] font-sans text-[#2f2a25]">
          <Container className="mx-auto max-w-xl bg-white rounded-xl my-8 shadow-sm">
            <Section className="px-6 pt-8 pb-6 text-center border-b border-[#e5ded3]">
              <Heading as="h1" className="text-xl font-semibold m-0">
                Booking Terkonfirmasi
              </Heading>
              <Text className="text-sm text-[#625a52] mt-1 mb-0">
                {bookingNumber}
              </Text>
            </Section>

            <Section className="px-6 py-6">
              <Text className="text-[15px] leading-7 mt-0">
                Halo {clientName},
              </Text>
              <Text className="text-[15px] leading-7">
                Terima kasih telah melakukan booking konsultasi. Berikut adalah detail sesi kamu:
              </Text>

              <Section className="bg-[#f3eee6] rounded-lg px-4 py-4 my-4">
                <Text className="text-sm font-medium mb-1">Layanan</Text>
                <Text className="text-base font-semibold mt-0 mb-3">{serviceName}</Text>

                <Text className="text-sm font-medium mb-1">Waktu</Text>
                <Text className="text-base mt-0 mb-3">{formatDateTimeWib(startAt)} – {formatTimeWib(endAt)} WIB</Text>

                <Text className="text-sm font-medium mb-1">Biaya</Text>
                <Text className="text-base font-semibold mt-0">{formatRupiah(amount)}</Text>
              </Section>

              {isOnline && meetingLink ? (
                <Section className="bg-[#e8eef2] rounded-lg px-4 py-4 my-4">
                  <Text className="text-sm font-medium mb-2">Tautan Meeting</Text>
                  <Button
                    href={meetingLink}
                    className="bg-[#48637a] text-white text-sm font-medium px-5 py-2.5 rounded-full no-underline"
                  >
                    Gabung Sesi
                  </Button>
                  <Text className="text-xs text-[#625a52] mt-2 mb-0">
                    Tautan juga dapat digunakan melalui Google Calendar.
                  </Text>
                </Section>
              ) : null}

              {!isOnline && offlineLocation ? (
                <Section className="bg-[#eaf0ea] rounded-lg px-4 py-4 my-4">
                  <Text className="text-sm font-medium mb-1">Lokasi</Text>
                  <Text className="text-base mt-0 mb-2">{offlineLocation}</Text>
                  {mapsUrl ? (
                    <Link href={mapsUrl} className="text-sm text-[#4a6b57] underline">
                      Lihat di Google Maps
                    </Link>
                  ) : null}
                </Section>
              ) : null}

              <Text className="text-[15px] leading-7">
                Jika perlu mengubah jadwal atau membatalkan sesi, silakan gunakan tautan di bawah ini:
              </Text>

              <Section className="my-4">
                <Link href={rescheduleUrl} className="text-sm text-[#4a6b57] underline mr-4">
                  Ubah jadwal
                </Link>
                <Link href={cancellationUrl} className="text-sm text-[#a63d32] underline">
                  Batalkan booking
                </Link>
              </Section>
            </Section>

            <Section className="px-6 py-5 bg-[#f3eee6] rounded-b-xl text-center">
              <Text className="text-sm text-[#625a52] mt-0 mb-1">
                {practiceName}
              </Text>
              <Link href={`mailto:${practiceEmail}`} className="text-sm text-[#4a6b57]">
                {practiceEmail}
              </Link>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
