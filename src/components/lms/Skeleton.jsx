import React from "react";
import PropTypes from "prop-types";

/** Penampung bentuk saat memuat: lebih tenang daripada tulisan "Memuat...". */
export default function Skeleton({ w = "100%", h = "1rem", r, className = "" }) {
  return (
    <span
      className={`skeleton${className ? ` ${className}` : ""}`}
      style={{ width: w, height: h, borderRadius: r }}
      aria-hidden="true"
    />
  );
}

Skeleton.propTypes = {
  w: PropTypes.string,
  h: PropTypes.string,
  r: PropTypes.string,
  className: PropTypes.string,
};
