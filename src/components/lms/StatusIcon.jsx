import React from "react";
import PropTypes from "prop-types";

const LABEL = { new: "Belum dimulai", reading: "Sedang dipelajari", done: "Selesai" };

/** Status materi: cincin kosong, setengah terisi, atau centang penuh. Selalu ada teks untuk pembaca layar. */
export default function StatusIcon({ status, className = "" }) {
  return (
    <span className={`sicon sicon--${status}${className ? ` ${className}` : ""}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9.25" className="sicon__ring" />
        {status === "reading" && <path d="M12 2.75a9.25 9.25 0 0 1 0 18.5z" className="sicon__half" />}
        {status === "done" && (
          <>
            <circle cx="12" cy="12" r="9.25" className="sicon__fill" />
            <path d="M7.6 12.4l3 3 5.8-6.4" className="sicon__tick" />
          </>
        )}
      </svg>
      <span className="sr-only">{LABEL[status]}</span>
    </span>
  );
}

StatusIcon.propTypes = {
  status: PropTypes.oneOf(["new", "reading", "done"]).isRequired,
  className: PropTypes.string,
};
