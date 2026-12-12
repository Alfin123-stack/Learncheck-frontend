import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import ProgressBar from "./ProgressBar";
import { Vignette, vignetteKind } from "../site/ink";

export default function CourseCard({ course, progress, delay }) {
  const minutes = course.materials.reduce((n, m) => n + m.readMinutes, 0);
  const started = progress.percent > 0;

  return (
    <Reveal as="article" className="ccard" delay={delay}>
      <Link to={`/kelas/${course.slug}`} className="ccard__link">
        <Vignette kind={vignetteKind(course.materials[0]?.slug)} className="ccard__media" />
        <div className="ccard__body">
          <h3 className="ccard__title">{course.title || course.slug}</h3>
          {course.summary && <p className="ccard__sum">{course.summary}</p>}
          <p className="ccard__meta">
            <span>
              <Icon name="book" /> {course.materialCount} materi
            </span>
            <span>
              <Icon name="clock" /> {minutes} menit
            </span>
          </p>
          <ProgressBar value={progress.percent} label={`Progres kelas ${course.title}`} size="sm" />
          <p className="ccard__foot">
            <span className="nums">
              {progress.done} dari {progress.total} materi selesai
            </span>
            <span className="ccard__cta">
              {started ? "Lanjutkan" : "Mulai"}
              <Icon name="arrowRight" />
            </span>
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

CourseCard.propTypes = {
  course: PropTypes.object.isRequired,
  progress: PropTypes.shape({ done: PropTypes.number, total: PropTypes.number, percent: PropTypes.number }).isRequired,
  delay: PropTypes.number,
};
