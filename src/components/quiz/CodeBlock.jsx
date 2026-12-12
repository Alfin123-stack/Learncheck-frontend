import React from "react";
import PropTypes from "prop-types";

/** Blok kode: monospasi, bisa digulir mendatar dan difokus lewat keyboard, berlabel bahasa. */
export default function CodeBlock({ language, text }) {
  const label = language && language !== "text" ? language : "kode";

  return (
    <figure className="codeblock">
      <figcaption className="codeblock__lang">{label}</figcaption>
      <pre className="codeblock__pre" tabIndex={0} aria-label={`Blok ${label}`}>
        <code>{text}</code>
      </pre>
    </figure>
  );
}

CodeBlock.propTypes = {
  language: PropTypes.string,
  text: PropTypes.string.isRequired,
};
