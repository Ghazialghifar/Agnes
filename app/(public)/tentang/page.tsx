import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function TentangPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center font-serif text-3xl md:text-4xl">Tentang</h1>
          
          <div className="mt-10 grid items-start gap-10 md:grid-cols-[280px_1fr]">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
              <div className="flex h-full items-center justify-center text-muted-foreground">
                Foto Psikolog
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl">[Nama Psikolog]</h2>
                <p className="mt-1 text-muted-foreground">[S.Psi., M.Psi., Psikolog]</p>
              </div>
              
              <div className="prose-legal">
                <p>
                  [Deskripsi singkat tentang psikolog. Ganti melalui Dashboard → Pengaturan.]
                </p>
                <p>
                  Saya percaya bahwa setiap orang memiliki kapasitas untuk bertumbuh dan menemukan
                  jalan keluar dari kesulitan yang dihadapi. Peran saya adalah mendampingi dan
                  membantu kamu memahami diri sendiri dengan lebih baik.
                </p>
              </div>
              
              <div>
                <h3 className="mb-3 font-semibold">Bidang yang dapat didampingi</h3>
                <ul className="flex flex-wrap gap-2">
                  {["Hubungan", "Keluarga", "Pekerjaan", "Kecemasan", "Stres", "Self-esteem"].map((area) => (
                    <li key={area}>
                      <Badge variant="outline">{area}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          <Card className="mt-10">
            <CardContent className="p-6">
              <h3 className="mb-4 font-semibold">Pendekatan</h3>
              <p className="text-muted-foreground">
                [Jelaskan pendekatan konseling yang digunakan. Ganti melalui Dashboard → Pengaturan.]
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
