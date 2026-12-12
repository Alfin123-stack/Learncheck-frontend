import React from "react";
import PropTypes from "prop-types";

const STATE_LABEL = {
  current: "sedang dikerjakan",
  ok: "tepat",
  mid: "sebagian benar",
  bad: "belum tepat",
  todo: "belum dikerjakan",
};

/** Rel per soal. `states`: current | ok | mid | bad | todo. */
export default function Rail({ states, size = "md", animate = false }) {
  return (
    <ol className={`rail rail--${size}${animate ? " rail--animate" : ""}`}>
      {states.map((state, i) => (
        <li
          key={i}
          className={`rail__seg is-${state}`}
          style={{ "--i": i }}
          aria-label={`Soal ${i + 1}: ${STATE_LABEL[state]}`}
        />
      ))}
    </ol>
  );
}

Rail.propTypes = {
  states: PropTypes.arrayOf(
    PropTypes.oneOf(["current", "ok", "mid", "bad", "todo"])
  ).isRequired,
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  animate: PropTypes.bool,
};
