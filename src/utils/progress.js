/**
 * Progres belajar (murni, tanpa efek samping, agar mudah diuji).
 * Selesai = semua bagian materi terbaca DAN kuis pernah dikerjakan. Bobot progres: 50% baca, 50% kuis.
 */
export const readKey = (slug) => `learncheck:read:${slug}`;
export const LAST_KEY = "learncheck:last";

export const readRatio = (readIds = [], sectionCount = 0) =>
  sectionCount > 0 ? Math.min(1, new Set(readIds).size / sectionCount) : 0;

/** Entri riwayat terbaru untuk satu materi (riwayat dari server sudah urut terbaru dulu). */
export const latestQuiz = (history = [], slug) =>
  history.find((h) => String(h.tutorialId) === slug && Number(h.level) <= 3) ||
  history.find((h) => String(h.tutorialId) === slug) ||
  null;

export const quizPercent = (entry) => (entry ? Math.round(Number(entry.percentage ?? entry.score) || 0) : null);

export const materialState = ({ ratio = 0, quiz = null }) => {
  const quizDone = Boolean(quiz);
  const status = ratio >= 0.99 && quizDone ? "done" : ratio > 0 || quizDone ? "reading" : "new";
  const score = 0.5 * Math.min(1, ratio) + (quizDone ? 0.5 : 0);
  return { ratio, quizDone, status, score };
};

export const courseProgress = (materials = [], stateBySlug = {}) => {
  const total = materials.length;
  const done = materials.filter((m) => stateBySlug[m.slug]?.status === "done").length;
  const sum = materials.reduce((n, m) => n + (stateBySlug[m.slug]?.score || 0), 0);
  return { total, done, percent: total ? Math.round((sum / total) * 100) : 0 };
};

/** Materi untuk "Lanjutkan belajar": terakhir dibuka bila belum selesai; jika tidak, yang belum selesai berikutnya. */
export const pickContinue = ({ courses = [], stateBySlug = {}, last = null }) => {
  const flat = courses.flatMap((c) => c.materials.map((m) => ({ course: c, material: m })));
  const lastItem = last && flat.find((x) => x.material.slug === last.slug);
  if (lastItem && stateBySlug[lastItem.material.slug]?.status !== "done") {
    return { ...lastItem, reason: "last" };
  }
  const next = flat.find((x) => stateBySlug[x.material.slug]?.status !== "done");
  if (next) return { ...next, reason: stateBySlug[next.material.slug]?.status === "reading" ? "last" : "next" };
  return flat.length ? { ...flat[0], reason: "review" } : null;
};

export const overallStats = ({ courses = [], stateBySlug = {}, history = [], dueCount = 0 }) => {
  const materials = courses.flatMap((c) => c.materials);
  const done = materials.filter((m) => stateBySlug[m.slug]?.status === "done").length;
  const scores = materials
    .map((m) => quizPercent(latestQuiz(history, m.slug)))
    .filter((v) => v !== null);
  return {
    done,
    total: materials.length,
    quizzes: history.length,
    average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    due: dueCount,
  };
};
