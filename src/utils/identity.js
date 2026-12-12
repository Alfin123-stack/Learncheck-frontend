const KEY = "learncheck:uid";
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

export const isSafeId = (value) => SAFE_ID.test(String(value ?? ""));

export const newId = () => {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();

  const bytes = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else bytes.forEach((_, i) => (bytes[i] = Math.floor(Math.random() * 256)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
};

let memoryId = null;

/**
 * ID anonim per perangkat. Acak dan tidak bisa ditebak, jadi ia berfungsi seperti
 * kunci: siapa pun yang tahu ID ini bisa membaca riwayatnya. Perlakukan seperti kata sandi.
 */
export const getAnonId = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (isSafeId(saved)) return saved;

    const id = newId();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    // Penyimpanan diblokir (mis. iframe lintas-situs): pakai ID sementara.
    return (memoryId ??= newId());
  }
};

/** Memakai kode pemulihan dari perangkat lain. */
export const restoreAnonId = (code) => {
  const clean = String(code ?? "").trim();
  if (!isSafeId(clean)) return false;

  try {
    localStorage.setItem(KEY, clean);
    return true;
  } catch {
    return false;
  }
};
