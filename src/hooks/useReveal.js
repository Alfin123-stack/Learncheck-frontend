import { useEffect, useRef, useState } from "react";

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Satu observer bersama untuk semua elemen: lebih ringan daripada satu per elemen.
let shared = null;
const callbacks = new WeakMap();

const getObserver = () => {
  if (!shared) {
    shared = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          callbacks.get(entry.target)?.();
          callbacks.delete(entry.target);
          shared.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -6% 0px" }
    );
  }
  return shared;
};

/** true setelah elemen pertama kali terlihat (sekali saja). Tanpa gerak bila pengguna memilih reduced motion. */
export default function useReveal() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (seen) return undefined;
    if (reduced() || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return undefined;
    }
    const observer = getObserver();
    callbacks.set(el, () => setSeen(true));
    observer.observe(el);
    return () => {
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [seen]);

  return [ref, seen];
}
