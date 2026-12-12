import React from "react";
import PropTypes from "prop-types";
import Icon from "../ui/Icon";
import RichText from "./RichText";

const COPY = {
  ok: { icon: "check", title: "Tepat" },
  mid: { icon: "minus", title: "Sebagian benar" },
  bad: { icon: "cross", title: "Belum tepat" },
};

export default function Verdict({ verdict, explanation, concept }) {
  const copy = COPY[verdict];

  return (
    <div className={`verdict verdict--${verdict}`} role="status">
      <span className="verdict__icon">
        <Icon name={copy.icon} />
      </span>
      <div>
        <p className="verdict__title">{copy.title}</p>
        {explanation && <p className="verdict__body">
            <RichText text={explanation} />
          </p>}
        {concept && <p className="verdict__concept">Konsep: {concept}</p>}
      </div>
    </div>
  );
}

Verdict.propTypes = {
  verdict: PropTypes.oneOf(["ok", "mid", "bad"]).isRequired,
  explanation: PropTypes.string,
  concept: PropTypes.string,
};
