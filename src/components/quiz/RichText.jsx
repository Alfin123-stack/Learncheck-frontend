import React from "react";
import PropTypes from "prop-types";
import { splitInlineCode } from "../../utils/inlineCode";

/** Teks dengan kode inline (`...`) sebagai elemen <code>. Dirender sebagai simpul React, bukan HTML. */
export default function RichText({ text = "" }) {
  return (
    <>
      {splitInlineCode(text).map((part, i) =>
        part.type === "code" ? (
          <code key={i} className="inline-code">
            {part.value}
          </code>
        ) : (
          <React.Fragment key={i}>{part.value}</React.Fragment>
        )
      )}
    </>
  );
}

RichText.propTypes = { text: PropTypes.string };
