import React from "react";
import PropTypes from "prop-types";
import useReveal from "../../hooks/useReveal";

const MAX_STAGGER = 420;

/**
 * Kemunculan saat di-scroll: naik ~20px sambil memudar, sekali saja, 650ms keluar-pelan.
 * `delay` (ms) untuk stagger; total stagger dibatasi agar halaman cepat "tenang".
 */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, seen] = useReveal();
  return (
    <Tag
      ref={ref}
      className={`reveal${seen ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--d": `${Math.min(delay, MAX_STAGGER)}ms` }}
      {...rest}>
      {children}
    </Tag>
  );
}

Reveal.propTypes = {
  as: PropTypes.elementType,
  delay: PropTypes.number,
  className: PropTypes.string,
  children: PropTypes.node,
};
