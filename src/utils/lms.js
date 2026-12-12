import { STANDALONE } from "./config.js";
import { getAnonId, isSafeId } from "./identity.js";

/** Angka positif tetap berupa angka (mode LMS); selain itu teks aman seperti slug atau UUID. */
const toId = (value) => {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();

  if (/^\d+$/.test(s)) {
    const n = Number(s);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return isSafeId(s) ? s : null;
};

/**
 * Membaca ?tutorial=<id|slug>&user=<id>. Pada mode mandiri, user boleh kosong dan
 * diganti ID anonim perangkat; host embed dapat mengirim ?uid= untuk pihak ketiga.
 */
export const parseLmsParams = (
  search = "",
  { standalone = STANDALONE, anonId = getAnonId } = {}
) => {
  const query = new URLSearchParams(search);
  const tutorialId = toId(query.get("tutorial"));
  let userId = toId(query.get("user") ?? query.get("uid"));

  if (userId === null && standalone && tutorialId !== null) userId = anonId();

  return {
    tutorialId,
    userId,
    valid: tutorialId !== null && userId !== null,
    embedded: query.get("embed") === "1",
  };
};

const currentQuery = () => {
  if (typeof window === "undefined") return new URLSearchParams();
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
};

export const isEmbeddedNow = () => currentQuery().get("embed") === "1";

/** Query konteks; menjaga mode embed (dan latar transparan) selama navigasi di dalam iframe. */
export const lmsQuery = (tutorialId, userId) => {
  const q = currentQuery();
  const embed = q.get("embed") === "1" ? "&embed=1" : "";
  const bg = embed && q.get("bg") === "transparent" ? "&bg=transparent" : "";
  return `tutorial=${tutorialId}&user=${userId}${embed}${bg}`;
};

export const resolveTargetOrigin = ({ lmsOrigin, referrer } = {}) => {
  if (lmsOrigin) return lmsOrigin;
  if (!referrer) return null;

  try {
    return new URL(referrer).origin;
  } catch {
    return null;
  }
};

// Halaman induk satu origin dapat dibaca langsung; lintas-origin akan melempar galat.
const sameOriginParent = () => {
  try {
    return window.parent.location.origin;
  } catch {
    return null;
  }
};

export const parentTargetOrigin = () =>
  resolveTargetOrigin({
    lmsOrigin: import.meta.env?.VITE_LMS_ORIGIN,
    referrer: typeof document === "undefined" ? "" : document.referrer,
  }) || sameOriginParent();

/**
 * Mengirim kabar ke halaman induk (bila di-embed lewat iFrame).
 * Tidak mengirim apa pun jika origin tujuan tidak diketahui, agar data tidak bocor ke origin sembarang.
 */
export const notifyParent = (type, payload = {}) => {
  if (typeof window === "undefined" || window.parent === window) return false;

  const target = parentTargetOrigin();
  if (!target) return false;

  window.parent.postMessage({ source: "learncheck", type, ...payload }, target);
  return true;
};
