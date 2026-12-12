/**
 * Protokol pesan embed (versi 1). Semua pesan bertanda { source: "learncheck", type }.
 *   kuis -> host : learncheck:ready, learncheck:resize {height},
 *                  learncheck:completed {tutorialId,userId,level,percentage},
 *                  learncheck:goto-section {anchor}
 *   host -> kuis : learncheck:init {uid, theme, fontSize, fontFamily}
 */
export const SOURCE = "learncheck";
export const MIN_HEIGHT = 200;
export const MAX_HEIGHT = 20000;

export const clampHeight = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(Math.max(Math.round(n), MIN_HEIGHT), MAX_HEIGHT);
};

export const sanitizeAnchor = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,60}$/.test(value) ? value : null;

/**
 * Menerima pesan hanya dari iframe yang kita pasang sendiri (event.source) dan dari origin
 * yang diizinkan. Mengembalikan data pesan, atau null bila harus diabaikan.
 */
export const acceptMessage = ({ event, expectedSource, allowedOrigins }) => {
  if (!event || event.source !== expectedSource || !expectedSource) return null;
  if (!allowedOrigins.includes(event.origin)) return null;

  const data = event.data;
  if (!data || typeof data !== "object" || data.source !== SOURCE) return null;
  return typeof data.type === "string" ? data : null;
};

const THEMES = ["light", "dark"];
const SIZES = ["small", "medium", "large"];
const FONTS = ["default", "serif", "open-dyslexic"];

/** Hanya nilai yang dikenal yang diteruskan ke pengaturan tampilan. */
export const parseInit = (data) => {
  const out = {};
  if (THEMES.includes(data?.theme)) out.theme = data.theme;
  if (SIZES.includes(data?.fontSize)) out.fontSize = data.fontSize;
  if (FONTS.includes(data?.fontFamily)) out.fontFamily = data.fontFamily;
  return out;
};
