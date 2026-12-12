import React from "react";
import PropTypes from "prop-types";
import Icon from "../ui/Icon";
import RichText from "./RichText";

const MARK = {
  ok: { icon: "check", label: "Jawabanmu benar." },
  bad: { icon: "cross", label: "Jawabanmu belum tepat." },
  missed: { icon: "check", label: "Ini jawaban yang benar." },
};

/**
 * Satu opsi jawaban. `result` (setelah dikunci): ok | bad | missed | null.
 * Memakai input bawaan sehingga keyboard dan pembaca layar bekerja tanpa ARIA tambahan.
 */
export default function OptionRow({
  name,
  type,
  optionKey,
  text,
  selected,
  result,
  note,
  locked,
  onSelect,
}) {
  const mark = result ? MARK[result] : null;
  const state = result ? ` is-${result}` : selected ? " is-selected" : "";

  return (
    <li className={`opt${state}`}>
      <label className="opt__row">
        <input
          className="opt__input"
          type={type === "multiple_answer" ? "checkbox" : "radio"}
          name={name}
          checked={selected}
          disabled={locked}
          onChange={() => onSelect && onSelect(optionKey)}
        />
        <span className="opt__key" aria-hidden="true">
          {optionKey}
        </span>
        <span className="opt__text">
          <span className="sr-only">Opsi {optionKey}. </span>
          <RichText text={text} />
        </span>
        <span className="opt__mark">
          {mark && (
            <>
              <Icon name={mark.icon} />
            </>
          )}
        </span>
      </label>
      {mark && (
        <p className="opt__note">
          <strong>{mark.label}</strong> {note}
        </p>
      )}
    </li>
  );
}

OptionRow.propTypes = {
  name: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  optionKey: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  selected: PropTypes.bool,
  result: PropTypes.oneOf(["ok", "bad", "missed", null]),
  note: PropTypes.string,
  locked: PropTypes.bool,
  onSelect: PropTypes.func,
};
