import { useEffect, useState } from "react";

/** id judul yang sedang dibaca: judul terakhir yang melewati sepertiga atas layar. */
export default function useScrollSpy(ids, enabled = true) {
  const [active, setActive] = useState(ids[0] || null);

  useEffect(() => {
    if (!enabled || !ids.length || typeof IntersectionObserver === "undefined") return undefined;

    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        const current = ids.find((id) => visible.has(id));
        if (current) setActive(current);
      },
      { rootMargin: "-72px 0px -62% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids, enabled]);

  return active;
}
