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
              <img 
                src="https://ik.imagekit.io/bvy564cc0/Agnes.HEIC?updatedAt=1782791671705" 
                alt="Gusniar Octora Azhari, M.Psi., Psikolog"
                className="h-full w-full object-cover"
              />
            </div>
            
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl">Gusniar Octora Azhari</h2>
                <p className="mt-1 text-muted-foreground">M.Psi., Psikolog</p>
              </div>
              
              <div className="prose-legal">
                <p className="italic text-lg">
                  "Healing isn't becoming someone new, it's coming home to yourself."
                </p>
                <p>
                  Saya adalah psikolog yang berdedikasi untuk membantu individu menemukan ruang aman 
                  dalam memahami diri dan menghadapi berbagai tantangan hidup. Dengan pendekatan 
                  yang hangat dan tanpa penghakiman, saya mendampingi klien dalam perjalanan 
                  menuju pemulihan dan pertumbuhan pribadi.
                </p>
              </div>
              
              <div>
                <h3 className="mb-3 font-semibold">Bidang Spesialisasi</h3>
                <ul className="flex flex-wrap gap-2">
                  {["Kecemasan", "Depresi", "Gangguan penyesuaian", "Trauma dalam keluarga", "Konflik pasangan", "Gangguan emosional"].map((area) => (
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
              <h3 className="mb-4 font-semibold">Jadwal Praktik</h3>
              <p className="text-muted-foreground">
                Senin s/d Jumat<br />
                09.00 - 11.00 & 13.00 - 16.00
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
