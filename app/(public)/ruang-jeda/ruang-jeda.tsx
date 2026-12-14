"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, HeartHandshake, Lock, Pause, Play, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  COMPASSION_LINES,
  EMOTION_WORDS,
  FEELINGS,
  GROUNDING_STEPS,
  INTENSITY_LABELS,
  type ExerciseKind,
  type Feeling,
} from "@/lib/content/ruang-jeda";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

/**
 * Self-guided check-in. Everything stays in component state: nothing is
 * saved, sent, or tracked. Closing or refreshing the page clears it.
 */
export function RuangJeda() {
  const [feeling, setFeeling] = React.useState<Feeling | null>(null);
  const [intensity, setIntensity] = React.useState<number | null>(null);

  const reset = () => {
    setFeeling(null);
    setIntensity(null);
  };

  return (
    <div className="space-y-6">
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Lock className="mt-px size-3.5 shrink-0" aria-hidden />
        Tidak ada yang disimpan atau dikirim. Ini hanya antara kamu dan dirimu sendiri.
      </p>

      {!feeling && (
        <section aria-labelledby="q-feeling" className="animate-pop-in">
          <h2 id="q-feeling" className="font-serif text-2xl font-semibold">
            Hari ini, hatimu terasa lebih dekat dengan…
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FEELINGS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFeeling(f)}
                className={cn(
                  "flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl shadow-none border border-transparent p-4 text-[15px] font-medium transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
                  f.tone,
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {feeling && intensity === null && (
        <section aria-labelledby="q-intensity" className="animate-pop-in space-y-5">
          <BackButton onClick={reset} />
          <h2 id="q-intensity" className="font-serif text-2xl font-semibold">
            Seberapa kuat rasa {feeling.label.toLowerCase()} itu sekarang?
          </h2>
          <div role="group" aria-label="Intensitas" className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {INTENSITY_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setIntensity(i + 1)}
                className="flex flex-col items-center gap-2 rounded-lg border bg-card px-1 py-3 text-center text-[11px] leading-tight font-medium transition-colors hover:border-primary/50 sm:p-3 sm:text-xs"
              >
                <span
                  aria-hidden
                  className="rounded-full bg-primary"
                  style={{ width: 10 + i * 6, height: 10 + i * 6, opacity: 0.35 + i * 0.16 }}
                />
                {label}
              </button>
            ))}
          </div>
        </section>
      )}

      {feeling && intensity !== null && (
        <Result feeling={feeling} intensity={intensity} onRestart={reset} />
      )}
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="ghost" size="sm" className="-ml-3" onClick={onClick}>
      <ArrowLeft className="size-4" /> Pilih perasaan lain
    </Button>
  );
}

function Result({ feeling, intensity, onRestart }: { feeling: Feeling; intensity: number; onRestart: () => void }) {
  const heavy = intensity >= 5;
  return (
    <section className="animate-pop-in space-y-6" aria-live="polite">
      <BackButton onClick={onRestart} />

      <Card className={cn("rounded-xl shadow-none border-0", feeling.tone)}>
        <CardContent className="space-y-3 p-6">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">{feeling.label}</p>
          <p className="font-serif text-xl leading-snug font-semibold">{feeling.validation}</p>
          <p className="text-sm leading-relaxed opacity-90">{feeling.insight}</p>
        </CardContent>
      </Card>

      {heavy && (
        <Alert variant="warning">
          <HeartHandshake aria-hidden />
          <AlertTitle>Terima kasih sudah jujur sama dirimu sendiri</AlertTitle>
          <AlertDescription>
            Kalau perasaan ini terasa begitu berat, kamu layak mendapat dukungan, tidak harus menanggungnya sendirian. Ngobrol dengan orang yang kamu percaya atau dengan psikolog bisa membantu. Kalau kamu merasa tidak aman
            atau punya pikiran menyakiti diri, segera hubungi <strong>112</strong> atau datang ke IGD terdekat.
          </AlertDescription>
        </Alert>
      )}

      <Exercise kind={feeling.exercise} />

      <Card className="rounded-xl shadow-none">
        <CardContent className="space-y-3 p-6">
          <p className="text-sm font-semibold">Pertanyaan refleksi</p>
          <label htmlFor="journal" className="block font-serif text-lg font-semibold">
            {feeling.journal}
          </label>
          <Textarea id="journal" rows={4} placeholder="Tulis bebas di sini. Tidak disimpan ke mana pun." autoComplete="off" />
          <p className="text-xs text-muted-foreground">Tulisanmu hilang saat halaman ditutup.</p>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-none bg-peach-50">
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-lg font-semibold">Ingin bercerita lebih jauh?</p>
            <p className="text-sm text-muted-foreground">Ruang Jeda hanyalah tempat singgah sejenak. Untuk didengar lebih dalam, kamu bisa berkonsultasi.</p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button asChild className="flex-1 sm:flex-none">
              <Link href="/booking">Mulai Konsultasi</Link>
            </Button>
            <Button type="button" variant="outline" onClick={onRestart}>
              <RotateCcw className="size-4" /> Ulangi
            </Button>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Ruang Jeda adalah latihan refleksi singkat, bukan tes psikologi dan tidak menghasilkan diagnosis.
      </p>
    </section>
  );
}

function Exercise({ kind }: { kind: ExerciseKind }) {
  if (kind === "breathing") return <Breathing />;
  if (kind === "grounding") return <Grounding />;
  if (kind === "compassion") return <Compassion />;
  return <Naming />;
}

// ---------------------------------------------------------------------------
// Breathing 4-2-6: longer exhale than inhale.
// ---------------------------------------------------------------------------
const PHASES = [
  { label: "Tarik napas", seconds: 4, scale: 1 },
  { label: "Tahan", seconds: 2, scale: 1 },
  { label: "Embuskan pelan", seconds: 6, scale: 0.55 },
] as const;
const TOTAL_ROUNDS = 5;

function Breathing() {
  const [running, setRunning] = React.useState(false);
  const [phase, setPhase] = React.useState(0);
  const [round, setRound] = React.useState(1);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (!running) return;
    const current = PHASES[phase]!;
    const t = window.setTimeout(() => {
      const next = (phase + 1) % PHASES.length;
      if (next === 0) {
        if (round >= TOTAL_ROUNDS) {
          setRunning(false);
          setDone(true);
          setPhase(0);
          return;
        }
        setRound((r) => r + 1);
      }
      setPhase(next);
    }, current.seconds * 1000);
    return () => window.clearTimeout(t);
  }, [running, phase, round]);

  const p = PHASES[phase]!;
  const scale = running ? p.scale : 0.55;

  return (
    <Card className="rounded-xl shadow-none">
      <CardContent className="flex flex-col items-center gap-5 p-6 text-center">
        <p className="text-sm font-semibold">Napas 4-2-6 · {TOTAL_ROUNDS} putaran (sekitar 1 menit)</p>
        <div className="relative flex size-52 items-center justify-center sm:size-56">
          <div className="absolute inset-0 rounded-full bg-peach-50" aria-hidden />
          <div
            aria-hidden
            className="absolute inset-4 rounded-full bg-gradient-to-br from-peach-200 to-lilac-200 ease-in-out"
            style={{ transform: `scale(${scale})`, transitionProperty: "transform", transitionDuration: `${running ? p.seconds : 0.4}s` }}
          />
          <p className="relative font-serif text-xl font-semibold" aria-live="polite">
            {done ? "Selesai" : running ? p.label : "Siap?"}
          </p>
        </div>
        {running && (
          <p className="text-sm text-muted-foreground">
            Putaran {round} dari {TOTAL_ROUNDS}
          </p>
        )}
        {done && <p className="text-sm text-muted-foreground">Perhatikan tubuhmu sekarang. Ada yang terasa sedikit berbeda?</p>}
        <Button
          type="button"
          variant={running ? "outline" : "default"}
          onClick={() => {
            if (done) {
              setDone(false);
              setRound(1);
            }
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause className="size-4" /> : <Play className="size-4" />}
          {running ? "Jeda" : done ? "Ulangi" : "Mulai"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Grounding 5-4-3-2-1
// ---------------------------------------------------------------------------
function Grounding() {
  const [i, setI] = React.useState(0);
  const step = GROUNDING_STEPS[i];
  return (
    <Card className="rounded-xl shadow-none">
      <CardContent className="space-y-5 p-6 text-center">
        <p className="text-sm font-semibold">Grounding 5-4-3-2-1</p>
        {step ? (
          <>
            <p key={i} className="animate-pop-in font-serif text-2xl font-semibold">
              Sebutkan dalam hati <span className="text-primary">{step.n}</span> {step.text}
            </p>
            <div className="flex justify-center gap-1.5" aria-hidden>
              {GROUNDING_STEPS.map((_, j) => (
                <span key={j} className={cn("h-1.5 w-8 rounded-full", j <= i ? "bg-primary" : "bg-muted")} />
              ))}
            </div>
            <Button type="button" onClick={() => setI(i + 1)}>
              Sudah, lanjut
            </Button>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl font-semibold">Kamu kembali ke saat ini.</p>
            <Button type="button" variant="outline" onClick={() => setI(0)}>
              Ulangi
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Self-compassion break
// ---------------------------------------------------------------------------
function Compassion() {
  const [i, setI] = React.useState(0);
  const line = COMPASSION_LINES[i];
  return (
    <Card className="rounded-xl shadow-none">
      <CardContent className="space-y-5 p-6 text-center">
        <p className="text-sm font-semibold">Jeda welas asih</p>
        <p className="text-sm text-muted-foreground">Letakkan tangan di dada, tarik napas pelan, lalu ucapkan dalam hati:</p>
        {line ? (
          <>
            <p key={i} className="animate-pop-in font-serif text-2xl font-semibold">
              “{line}”
            </p>
            <Button type="button" onClick={() => setI(i + 1)}>
              Lanjut
            </Button>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl font-semibold">Kamu baru saja berbaik hati pada dirimu sendiri.</p>
            <Button type="button" variant="outline" onClick={() => setI(0)}>
              Ulangi
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Name it to tame it
// ---------------------------------------------------------------------------
function Naming() {
  const [picked, setPicked] = React.useState<string[]>([]);
  return (
    <Card className="rounded-xl shadow-none">
      <CardContent className="space-y-5 p-6">
        <p className="text-sm font-semibold">Beri nama perasaanmu</p>
        <p className="font-serif text-lg font-semibold">Di balik rasa kesal itu, mungkin ada rasa…</p>
        <div className="flex flex-wrap gap-2">
          {EMOTION_WORDS.map((w) => {
            const on = picked.includes(w);
            return (
              <button
                key={w}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== w) : [...p, w]))}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  on ? "border-peach-400 bg-peach-100 text-peach-800" : "bg-card hover:border-primary/40",
                )}
              >
                {w}
              </button>
            );
          })}
        </div>
        {picked.length > 0 && (
          <p className="animate-pop-in rounded-2xl bg-muted p-4 text-sm leading-relaxed">
            Kamu merasa <strong>{picked.join(", ").toLowerCase()}</strong>. Masuk akal kalau kamu kesal. Perasaan itu memberi
            tahu ada hal yang penting buatmu.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
