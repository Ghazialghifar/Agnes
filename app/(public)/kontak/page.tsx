import { Mail, Phone, Instagram, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function KontakPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Kontak</h1>
          <p className="mt-4 text-center text-muted-foreground">
            Ada pertanyaan atau memerlukan bantuan? Jangan ragu untuk menghubungi.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-sage-100">
                    <Mail className="size-5 text-sage-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <a href="mailto:[email@contoh.com]" className="font-medium hover:underline">
                      [email@contoh.com]
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-dusty-100">
                    <Phone className="size-5 text-dusty-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">WhatsApp</p>
                    <a href="https://wa.me/62xxxxxxxxxx" className="font-medium hover:underline">
                      [Nomor WhatsApp]
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-earth-100">
                    <Instagram className="size-5 text-earth-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Instagram</p>
                    <a href="[Link Instagram]" className="font-medium hover:underline">
                      @[username]
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-sage-100">
                    <MapPin className="size-5 text-sage-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lokasi Praktik</p>
                    <p className="font-medium">[Alamat Praktik]</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 rounded-lg bg-muted p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Untuk booking konsultasi, silakan gunakan sistem booking online agar jadwal dapat terkonfirmasi secara otomatis.
            </p>
            <Button asChild className="mt-4">
              <a href="/booking">Booking Konsultasi</a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
