import { useEffect, useState } from "react";

const key = (slug) => `learncheck:read:${slug}`;

const load = (slug) => {
  try {
    const list = JSON.parse(localStorage.getItem(key(slug)) || "[]");
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/** Penanda bagian yang sudah terbaca (hanya penanda, bukan penghalang). */
export default function useReadProgress(slug, ids, ready) {
  const [read, setRead] = useState(() => new Set(load(slug)));

  useEffect(() => {
    setRead(new Set(load(slug)));
  }, [slug]);

  useEffect(() => {
    if (!ready || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
        if (!seen.length) return;

        setRead((prev) => {
          const next = new Set([...prev, ...seen]);
          if (next.size === prev.size) return prev;
          try {
            localStorage.setItem(key(slug), JSON.stringify([...next]));
          } catch {
            /* penyimpanan penuh atau diblokir: abaikan */
          }
          return next;
        });
      },
      { rootMargin: "0px 0px -60% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [slug, ids, ready]);

  return read;
}
