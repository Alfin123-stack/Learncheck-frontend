export const levels = [
  {
    level: 1,
    name: "Mudah",
    blurb: "Pastikan istilah dan konsep dasarnya sudah kamu kuasai.",
    seconds: 60,
    questions: 3,
  },
  {
    level: 2,
    name: "Sedang",
    blurb: "Hubungkan beberapa konsep dan temukan letak salah pahamnya.",
    seconds: 75,
    questions: 3,
  },
  {
    level: 3,
    name: "Sulit",
    blurb: "Terapkan konsep pada situasi baru yang tidak persis ada di materi.",
    seconds: 90,
    questions: 3,
  },
];

export const ITEMS_LIMIT = 5;

/** Level 4 = latihan khusus konsep lemah (tanpa timer, tidak memengaruhi level disarankan). */
export const PRACTICE_LEVEL = 4;
