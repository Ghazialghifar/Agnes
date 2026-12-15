"use client";

import * as React from "react";
import { MessageCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { whatsappLink } from "@/config/site";
import { buildSeminarWhatsappMessage } from "@/lib/booking/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioCard } from "@/components/ui/radio-group";

const TOPICS = ["Kesehatan mental", "Parenting", "Pendidikan", "Pengembangan diri"] as const;
const TYPES = [
  { value: "Sekolah", label: "Sekolah" },
  { value: "Komunitas", label: "Komunitas" },
] as const;
const FORMATS = [
  { value: "Tatap muka", label: "Tatap muka" },
  { value: "Online", label: "Online" },
  { value: "Belum tahu", label: "Belum tahu" },
] as const;

/**
 * Seminar invitations go straight to WhatsApp (no database record):
 * the data is institutional, not personal health data.
 */
export function SeminarForm() {
  const [v, setV] = React.useState({
    contactName: "",
    institution: "",
    institutionType: "",
    topics: [] as string[],
    format: "",
    preferredDate: "",
    participants: "",
    location: "",
    note: "",
  });
  const [error, setError] = React.useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value.slice(0, 300) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.contactName.trim() || !v.institution.trim()) return setError("Isi nama dan nama instansi, ya.");
    if (!v.institutionType) return setError("Pilih jenis instansi.");
    if (v.topics.length === 0) return setError("Pilih minimal satu topik.");
    if (!v.format) return setError("Pilih format acara.");
    setError(null);
    const url = whatsappLink(buildSeminarWhatsappMessage(v));
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    else setError("Nomor WhatsApp belum diatur. Silakan hubungi lewat halaman Hubungi Kami.");
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="s-name" label="Nama kamu (PIC)">
          <Input id="s-name" value={v.contactName} onChange={set("contactName")} autoComplete="name" required />
        </Field>
        <Field id="s-inst" label="Nama sekolah / komunitas">
          <Input id="s-inst" value={v.institution} onChange={set("institution")} autoComplete="organization" required />
        </Field>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Jenis instansi</legend>
        <RadioGroup value={v.institutionType} onValueChange={(x) => setV((s) => ({ ...s, institutionType: x }))} className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => (
            <RadioCard key={t.value} value={t.value} id={`type-${t.value}`} label={t.label} />
          ))}
        </RadioGroup>
        <p className="text-xs text-muted-foreground">Saat ini belum menerima undangan seminar dari perusahaan.</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Topik</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const on = v.topics.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setV((s) => ({ ...s, topics: on ? s.topics.filter((x) => x !== t) : [...s.topics, t] }))}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  on ? "border-peach-400 bg-peach-100 text-peach-800" : "bg-card hover:border-primary/40",
                )}
              >
                {t}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Format</legend>
        <RadioGroup value={v.format} onValueChange={(x) => setV((s) => ({ ...s, format: x }))} className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-3">
          {FORMATS.map((t) => (
            <RadioCard key={t.value} value={t.value} id={`format-${t.value}`} label={t.label} className="p-3" />
          ))}
        </RadioGroup>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="s-date" label="Perkiraan tanggal" optional>
          <Input id="s-date" value={v.preferredDate} onChange={set("preferredDate")} placeholder="Contoh: akhir Januari" />
        </Field>
        <Field id="s-ppl" label="Perkiraan peserta" optional>
          <Input id="s-ppl" value={v.participants} onChange={set("participants")} inputMode="numeric" placeholder="Contoh: 100" />
        </Field>
        <Field id="s-loc" label="Lokasi" optional>
          <Input id="s-loc" value={v.location} onChange={set("location")} placeholder="Kota / alamat" />
        </Field>
      </div>

      <Field id="s-note" label="Catatan" optional>
        <Textarea id="s-note" value={v.note} onChange={set("note")} rows={3} placeholder="Tema acara, sasaran peserta, dll." />
      </Field>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto">
        <MessageCircle className="size-5" />
        Kirim lewat WhatsApp
      </Button>
    </form>
  );
}

function Field({ id, label, optional, children }: { id: string; label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {optional ? <span className="text-xs font-normal text-muted-foreground">(opsional)</span> : null}
      </Label>
      {children}
    </div>
  );
}
