/**
 * "Area Permasalahan yang Dapat Didampingi", written by the psychologist.
 * Keep the wording as provided; `short` is only used for the optional chips in
 * the request form and the home page list.
 */

export type FocusArea = {
  id: string;
  title: string;
  short: string;
  points: string[];
};

export const FOCUS_AREAS_INTRO =
  "Setiap orang memiliki pengalaman, tantangan, dan kebutuhan yang berbeda. Berikut beberapa area permasalahan yang dapat menjadi fokus dalam proses konseling dan pendampingan psikologis.";

export const FOCUS_AREAS: FocusArea[] = [
  {
    id: "kecemasan",
    title: "Kecemasan dan Kekhawatiran",
    short: "Kecemasan dan kekhawatiran",
    points: [
      "Kecemasan berlebihan dan overthinking.",
      "Pikiran yang terus berulang dan sulit dihentikan (rumination).",
      "Ketakutan terhadap masa depan.",
      "Kecemasan sosial dan rasa tidak aman.",
      "Ketegangan emosional akibat tekanan kehidupan.",
    ],
  },
  {
    id: "emosional",
    title: "Permasalahan Emosional",
    short: "Permasalahan emosional",
    points: [
      "Kesulitan mengenali dan mengelola emosi.",
      "Mudah merasa sedih, marah, atau kewalahan.",
      "Perasaan hampa dan kehilangan motivasi.",
      "Kesulitan mengendalikan reaksi emosional.",
      "Kesulitan menghadapi tekanan dan situasi yang tidak menyenangkan.",
    ],
  },
  {
    id: "diri",
    title: "Permasalahan Diri dan Kepercayaan Diri",
    short: "Diri dan kepercayaan diri",
    points: [
      "Self-esteem dan self-worth.",
      "Kesulitan menerima dan menghargai diri sendiri.",
      "Kecenderungan menyalahkan atau mengkritik diri secara berlebihan.",
      "Perasaan tidak cukup baik atau tidak berharga.",
      "Kesulitan menetapkan batasan pribadi (personal boundaries).",
      "Kebingungan dalam mengenali identitas dan arah kehidupan.",
    ],
  },
  {
    id: "relasi",
    title: "Permasalahan Relasi dan Hubungan Interpersonal",
    short: "Relasi dan hubungan",
    points: [
      "Konflik dalam hubungan dengan pasangan.",
      "Kesulitan membangun komunikasi yang sehat.",
      "Ketergantungan emosional dalam hubungan.",
      "Kesulitan membangun dan mempertahankan hubungan interpersonal.",
      "Kesulitan menghadapi perpisahan.",
      "Konflik dengan keluarga maupun lingkungan sosial.",
    ],
  },
  {
    id: "keluarga",
    title: "Permasalahan Keluarga dan Pengalaman Masa Lalu",
    short: "Keluarga dan masa lalu",
    points: [
      "Konflik dan dinamika hubungan keluarga.",
      "Pengalaman penolakan dan pengabaian emosional.",
      "Pengalaman kekerasan emosional (emotional abuse).",
      "Luka emosional dalam hubungan orang tua dan anak.",
      "Pengalaman masa kecil yang masih memengaruhi kehidupan saat ini.",
      "Kesulitan membangun hubungan keluarga yang lebih sehat.",
    ],
  },
  {
    id: "penyesuaian",
    title: "Permasalahan Penyesuaian Diri",
    short: "Penyesuaian diri",
    points: [
      "Kesulitan menghadapi perubahan dalam kehidupan.",
      "Penyesuaian terhadap peran dan tanggung jawab baru.",
      "Transisi menuju masa dewasa.",
      "Kesulitan beradaptasi dengan lingkungan baru.",
      "Penyesuaian setelah kehilangan atau perpisahan.",
      "Stres akibat perubahan situasi kehidupan.",
    ],
  },
  {
    id: "pekerjaan",
    title: "Stres dan Permasalahan Pekerjaan",
    short: "Stres dan pekerjaan",
    points: [
      "Stres pekerjaan dan burnout.",
      "Tekanan akademik dan tuntutan performa.",
      "Kesulitan menjaga keseimbangan kehidupan dan pekerjaan.",
      "Konflik interpersonal di lingkungan kerja.",
      "Kesulitan menghadapi tuntutan dan ekspektasi.",
      "Kesulitan menentukan arah dan pilihan karier.",
    ],
  },
  {
    id: "kehilangan",
    title: "Kehilangan dan Pengalaman yang Menyakitkan",
    short: "Kehilangan dan pengalaman menyakitkan",
    points: [
      "Pengalaman traumatis dan tekanan psikologis.",
      "Pengalaman hubungan yang menyakitkan.",
      "Kesulitan melepaskan pengalaman masa lalu.",
      "Kesulitan beradaptasi setelah mengalami peristiwa besar dalam kehidupan.",
    ],
  },
  {
    id: "pernikahan",
    title: "Konseling Pranikah dan Permasalahan Pernikahan",
    short: "Pranikah dan pernikahan",
    points: [
      "Persiapan psikologis sebelum memasuki pernikahan.",
      "Kesiapan diri dan pasangan dalam membangun kehidupan pernikahan.",
      "Komunikasi dan penyelesaian konflik sebelum menikah.",
      "Penyesuaian diri pada masa awal pernikahan.",
      "Konflik dan dinamika hubungan dalam kehidupan pernikahan.",
      "Penyesuaian terhadap peran dan tanggung jawab sebagai pasangan.",
    ],
  },
  {
    id: "pengembangan-diri",
    title: "Pengembangan dan Pemahaman Diri",
    short: "Pengembangan diri",
    points: [
      "Meningkatkan kesadaran dan pemahaman diri (self-awareness).",
      "Mengenali pola pikir, emosi, dan perilaku.",
      "Mengembangkan keterampilan interpersonal.",
      "Pengambilan keputusan.",
      "Menentukan arah dan tujuan kehidupan.",
      "Mengembangkan strategi koping yang lebih adaptif.",
    ],
  },
];

export const MARRIAGE_SERVICE_NOTE =
  "Layanan konseling pranikah tersedia bagi individu maupun pasangan yang sedang mempersiapkan pernikahan. Untuk konseling permasalahan rumah tangga, layanan saat ini ditujukan bagi pasangan dengan usia pernikahan maksimal 2 tahun.";

export const FOCUS_AREAS_CLOSING = [
  "Tidak semua pengalaman dan permasalahan dapat dirangkum dalam daftar di atas. Apabila kamu belum menemukan permasalahan yang sesuai atau masih kesulitan memahami apa yang sedang kamu alami, kamu tetap dapat menghubungi saya untuk mendiskusikan kebutuhan pendampingan psikologis yang sesuai.",
  "Setiap proses konseling akan disesuaikan dengan kondisi, kebutuhan, dan hasil asesmen awal.",
];
