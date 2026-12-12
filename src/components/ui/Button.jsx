import React from "react";
import PropTypes from "prop-types";
import Icon from "./Icon";

export default function Button({
  variant = "primary",
  icon,
  iconAfter,
  type = "button",
  children,
  ...rest
}) {
  return (
    <button type={type} className={`btn btn--${variant}`} {...rest}>
      {icon && <Icon name={icon} className="btn__icon" />}
      {children}
      {iconAfter && <Icon name={iconAfter} className="btn__icon" />}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(["primary", "secondary", "quiet", "danger"]),
  icon: PropTypes.string,
  iconAfter: PropTypes.string,
  type: PropTypes.string,
  children: PropTypes.node.isRequired,
};
