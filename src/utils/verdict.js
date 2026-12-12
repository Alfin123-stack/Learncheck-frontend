/** Nilai satu soal (0..1) -> status: ok (tepat), mid (sebagian), bad (belum tepat). */
export const verdictOf = (fraction) => {
  if (fraction >= 1) return "ok";
  if (fraction > 0) return "mid";
  return "bad";
};

export const VERDICT_LABEL = {
  ok: "Tepat",
  mid: "Sebagian benar",
  bad: "Belum tepat",
};

/** Menilai satu opsi setelah soal dikunci: ok | bad | missed | null. */
export const optionResult = (isSelected, isCorrect) => {
  if (isSelected && isCorrect) return "ok";
  if (isSelected && !isCorrect) return "bad";
  if (!isSelected && isCorrect) return "missed";
  return null;
};

/** Kalimat ringkas untuk skor akhir (0..100). */
export const bandSentence = (percentage) => {
  if (percentage >= 80) return "Pemahamanmu sudah kuat. Lanjutkan ke tantangan berikutnya.";
  if (percentage >= 60) return "Sebagian besar sudah kamu pahami. Beberapa bagian masih bisa diperkuat.";
  return "Ada bagian yang belum menempel. Baca ulang materinya, lalu coba lagi.";
};
