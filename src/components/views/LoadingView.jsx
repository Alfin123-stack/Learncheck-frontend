import React from "react";
import PropTypes from "prop-types";

export default function LoadingView({ title, children }) {
  return (
    <section className="panel" role="status" aria-live="polite">
      <h1>{title}</h1>
      <p className="panel__text">{children}</p>
      <div className="waiting" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}

LoadingView.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
