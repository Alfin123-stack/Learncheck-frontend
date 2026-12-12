import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import useReveal from "../../hooks/useReveal";

/** Bar progres: terisi dari 0 saat pertama terlihat (transform, bukan width, agar mulus). */
export default function ProgressBar({ value, label, size = "md", tone = "accent" }) {
  const [ref, seen] = useReveal();
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!seen) return undefined;
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, [seen]);

  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      ref={ref}
      className={`pbar pbar--${size} pbar--${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}>
      <span className="pbar__fill" style={{ transform: `scaleX(${on ? pct / 100 : 0})` }} />
    </div>
  );
}

ProgressBar.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  tone: PropTypes.oneOf(["accent", "ink"]),
};
