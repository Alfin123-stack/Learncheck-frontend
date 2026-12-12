import React from "react";
import PropTypes from "prop-types";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import CountUp from "./CountUp";

export default function StatTile({ icon, value, suffix, label, hint, delay }) {
  return (
    <Reveal as="li" className="stat" delay={delay}>
      <span className="stat__icon">
        <Icon name={icon} />
      </span>
      <p className="stat__value">{value === null ? "–" : <CountUp value={value} suffix={suffix} />}</p>
      <p className="stat__label">{label}</p>
      {hint && <p className="stat__hint">{hint}</p>}
    </Reveal>
  );
}

StatTile.propTypes = {
  icon: PropTypes.string.isRequired,
  value: PropTypes.number,
  suffix: PropTypes.string,
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  delay: PropTypes.number,
};
