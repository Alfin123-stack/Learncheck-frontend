import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon";

/** Tautan teks dengan panah timur laut: label tebal (bawaan) atau reguler. */
export default function ArrowLink({ to, href, children, regular = false, className = "" }) {
  const cls = `arrow-link${regular ? " arrow-link--regular" : ""}${className ? ` ${className}` : ""}`;
  const inner = (
    <>
      {children}
      <Icon name="arrowUpRight" className="arrow-link__icon" />
    </>
  );

  return to ? (
    <Link className={cls} to={to}>
      {inner}
    </Link>
  ) : (
    <a className={cls} href={href}>
      {inner}
    </a>
  );
}

ArrowLink.propTypes = {
  to: PropTypes.string,
  href: PropTypes.string,
  children: PropTypes.node.isRequired,
  regular: PropTypes.bool,
  className: PropTypes.string,
};
