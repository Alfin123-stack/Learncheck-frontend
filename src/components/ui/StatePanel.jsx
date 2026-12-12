import React from "react";
import PropTypes from "prop-types";

/** Panel untuk keadaan kosong, galat, atau parameter hilang. */
export default function StatePanel({ title, children, actions, detail }) {
  return (
    <section className="panel" role="alert">
      <h1>{title}</h1>
      <p className="panel__text">{children}</p>
      {detail && <pre className="panel__code">{detail}</pre>}
      {actions && <div className="panel__btns">{actions}</div>}
    </section>
  );
}

StatePanel.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  actions: PropTypes.node,
  detail: PropTypes.string,
};
