/** Memecah teks menjadi potongan teks dan kode inline (`...`). Tanpa HTML. */
export const splitInlineCode = (text = "") => {
  const parts = [];
  let last = 0;

  for (const m of String(text).matchAll(/`([^`\n]+)`/g)) {
    if (m.index > last) parts.push({ type: "text", value: text.slice(last, m.index) });
    parts.push({ type: "code", value: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
};
