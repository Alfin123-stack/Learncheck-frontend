import React, { useEffect, useRef } from "react";

/**
 * Bar progres baca di bawah navigasi. Memakai animasi berbasis scroll CSS (animation-timeline: scroll())
 * yang berjalan di compositor; peramban lama memakai cadangan JavaScript.
 */
export default function ReadingProgress() {
  const ref = useRef(null);

  useEffect(() => {
    if (CSS.supports?.("animation-timeline: scroll()")) return undefined;
    const el = ref.current;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return <div ref={ref} className="readbar" role="presentation" />;
}
