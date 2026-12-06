/**
 * Content for "Ruang Jeda": a short, self-guided emotional check-in.
 *
 * Principles (reviewed against the brief):
 * - Psychoeducation and validation only. No scores, labels or diagnoses.
 * - Nothing is stored or sent anywhere; everything runs in the browser.
 * - Always points to professional help and to emergency services when needed.
 */

export type ExerciseKind = "breathing" | "grounding" | "compassion" | "naming";

export type Feeling = {
  id: string;
  emoji: string;
  label: string;
  tone: string; // Tailwind classes
  validation: string;
  insight: string;
  exercise: ExerciseKind;
  journal: string;
};

export const FEELINGS: Feeling[] = [
  {
    id: "cemas",
    emoji: "😰",
    label: "Cemas",
    tone: "bg-lilac-100 text-lilac-800",
    validation: "Wajar banget merasa cemas. Itu tanda tubuhmu sedang berusaha melindungimu dari sesuatu yang terasa mengancam.",
    insight:
      "Saat cemas, napas cenderung jadi pendek dan cepat. Memperlambat napas, terutama embusan, membantu tubuh memberi sinyal bahwa situasi sedang aman.",
    exercise: "breathing",
    journal: "Apa satu hal kecil yang sedang kamu khawatirkan, dan apa satu hal yang masih bisa kamu kendalikan hari ini?",
  },
  {
    id: "overthinking",
    emoji: "🌀",
    label: "Overthinking",
    tone: "bg-butter-100 text-butter-800",
    validation: "Pikiran yang muter terus itu melelahkan. Kamu nggak sendirian; banyak orang mengalaminya, terutama di malam hari.",
    insight:
      "Overthinking sering membawa kita ke masa lalu atau masa depan. Mengarahkan perhatian ke indra saat ini bisa membantu pikiran 'mendarat' sebentar.",
    exercise: "grounding",
    journal: "Kalau pikiran itu bisa kamu tulis jadi satu kalimat, kalimatnya apa?",
  },
  {
    id: "sedih",
    emoji: "🌧️",
    label: "Sedih",
    tone: "bg-lilac-100 text-lilac-800",
    validation: "Sedih itu perasaan yang manusiawi. Kamu nggak harus buru-buru merasa baik; perasaan ini boleh ada dulu.",
    insight:
      "Memperlakukan diri sendiri dengan hangat, seperti kamu memperlakukan teman yang sedang sedih, membantu perasaan berat jadi sedikit lebih bisa ditanggung.",
    exercise: "compassion",
    journal: "Kalau sahabatmu merasakan hal yang sama, kalimat apa yang ingin kamu katakan padanya?",
  },
  {
    id: "capek",
    emoji: "🫠",
    label: "Capek",
    tone: "bg-peach-100 text-peach-800",
    validation: "Capek fisik dan capek mental sama-sama nyata. Kamu sudah berusaha banyak, dan istirahat juga bagian dari berusaha.",
    insight:
      "Kelelahan yang terus menumpuk sering muncul saat kebutuhan diri sendiri ada di urutan paling bawah. Mengenalinya adalah langkah pertama.",
    exercise: "compassion",
    journal: "Apa satu hal yang bisa kamu lepaskan atau tunda hari ini supaya bebanmu sedikit lebih ringan?",
  },
  {
    id: "kesal",
    emoji: "😤",
    label: "Kesal",
    tone: "bg-peach-100 text-peach-800",
    validation: "Kesal itu sinyal penting. Biasanya ada batasan, kebutuhan, atau nilai yang terasa dilanggar.",
    insight:
      "Penelitian menunjukkan, memberi nama yang lebih spesifik pada emosi (misalnya kecewa, tersinggung, atau tidak dihargai) bisa membantu emosi terasa lebih terkelola.",
    exercise: "naming",
    journal: "Apa yang sebenarnya kamu butuhkan dari situasi itu?",
  },
  {
    id: "hampa",
    emoji: "🫥",
    label: "Hampa",
    tone: "bg-mint-100 text-mint-800",
    validation: "Rasa hampa atau mati rasa juga perasaan yang valid, meski sulit dijelaskan ke orang lain.",
    insight:
      "Saat terasa jauh dari diri sendiri, kembali ke hal-hal yang bisa dirasakan tubuh (suara, sentuhan, suhu) bisa membantu terasa sedikit lebih hadir.",
    exercise: "grounding",
    journal: "Kapan terakhir kali kamu merasa sedikit 'hidup'? Apa yang sedang kamu lakukan saat itu?",
  },
  {
    id: "kesepian",
    emoji: "🫂",
    label: "Kesepian",
    tone: "bg-mint-100 text-mint-800",
    validation: "Kesepian bisa muncul bahkan saat dikelilingi banyak orang. Rasa ingin terhubung itu kebutuhan yang wajar.",
    insight: "Koneksi tidak selalu harus besar. Satu percakapan kecil yang tulus sering lebih berarti dari banyak interaksi singkat.",
    exercise: "compassion",
    journal: "Siapa satu orang yang ingin kamu sapa minggu ini, walau hanya lewat pesan singkat?",
  },
  {
    id: "oke",
    emoji: "🙂",
    label: "Lumayan oke",
    tone: "bg-butter-100 text-butter-800",
    validation: "Senang dengarnya! Momen yang lumayan oke juga layak disadari dan dirayakan.",
    insight: "Memperhatikan momen baik, sekecil apa pun, membantu kita lebih mudah mengingatnya saat hari terasa berat.",
    exercise: "breathing",
    journal: "Apa satu hal kecil hari ini yang bikin kamu bersyukur?",
  },
];

export const INTENSITY_LABELS = ["Tipis", "Sedikit", "Lumayan", "Kuat", "Berat banget"] as const;

export const GROUNDING_STEPS = [
  { n: 5, text: "hal yang bisa kamu lihat" },
  { n: 4, text: "hal yang bisa kamu sentuh" },
  { n: 3, text: "suara yang bisa kamu dengar" },
  { n: 2, text: "aroma yang bisa kamu cium" },
  { n: 1, text: "hal baik tentang dirimu" },
] as const;

export const COMPASSION_LINES = [
  "Ini momen yang berat.",
  "Merasa seperti ini adalah bagian dari menjadi manusia.",
  "Semoga aku bisa bersikap lembut pada diriku sendiri saat ini.",
] as const;

export const EMOTION_WORDS = [
  "Kecewa",
  "Tersinggung",
  "Tidak dihargai",
  "Dikhianati",
  "Frustrasi",
  "Diperlakukan tidak adil",
  "Kewalahan",
  "Malu",
] as const;
