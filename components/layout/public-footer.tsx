import Link from "next/link";
import { Mail, Phone } from "lucide-react";

// Custom Instagram icon (brand icons removed from lucide-react)
function Instagram({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const FOOTER_NAV = [
  { href: "/tentang", label: "Tentang" },
  { href: "/layanan", label: "Layanan" },
  { href: "/faq", label: "FAQ" },
  { href: "/kontak", label: "Kontak" },
  { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  { href: "/syarat-dan-ketentuan", label: "Syarat & Ketentuan" },
  { href: "/kebijakan-pembatalan", label: "Kebijakan Pembatalan" },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border/40 bg-cream">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" className="font-serif text-xl font-semibold">
              [Nama Brand]
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              [Nama Psikolog], {`[S.Psi., M.Psi., Psikolog]`}. Konseling individual secara online dan offline dalam
              ruang yang aman, hangat, dan tanpa penghakiman.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Navigasi</h3>
            <ul className="mt-3 space-y-2">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Kontak</h3>
            <ul className="mt-3 space-y-3">
              <li>
                <a
                  href="mailto:[email@contoh.com]"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Mail className="size-4" />
                  [email@contoh.com]
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/62xxxxxxxxxx"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Phone className="size-4" />
                  [Nomor WhatsApp]
                </a>
              </li>
              <li>
                <a
                  href="[Link Instagram]"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Instagram className="size-4" />
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/40 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} [Nama Brand]. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
