import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import useReveal from "../../hooks/useReveal";

const easeOut = (t) => 1 - (1 - t) ** 3;

/** Angka yang menghitung naik saat pertama terlihat. Pembaca layar langsung membaca nilai akhirnya. */
export default function CountUp({ value, suffix = "", duration = 800 }) {
  const [ref, seen] = useReveal();
  const [shown, setShown] = useState(0);
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!seen) return undefined;
    if (reduce) {
      setShown(value);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(value * easeOut(t)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration, reduce]);

  return (
    <span ref={ref} className="nums">
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}

CountUp.propTypes = {
  value: PropTypes.number.isRequired,
  suffix: PropTypes.string,
  duration: PropTypes.number,
};
