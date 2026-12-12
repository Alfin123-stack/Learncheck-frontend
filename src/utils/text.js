const ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
};

const clean = (value) =>
  String(value)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (m) => ENTITIES[m] ?? m);

/**
 * Mengubah teks yang mungkin berisi HTML menjadi teks biasa satu paragraf.
 * Kode inline di antara backtick dibiarkan utuh, supaya soal tentang tag
 * (mis. `<p>`) tidak kehilangan isinya.
 */
export const toPlainText = (value) => {
  if (value === null || value === undefined) return "";

  return String(value)
    .split(/(`[^`\n]+`)/g)
    .map((part, i) => (i % 2 ? part : clean(part)))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
};
