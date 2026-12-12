import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import ProgressBar from "./ProgressBar";
import StatusIcon from "./StatusIcon";

/** Daftar materi kelas di sisi layar belajar: status tiap materi dan posisi saat ini selalu terlihat. */
export default function Syllabus({ course, current, stateBySlug, progress }) {
  return (
    <nav className="syllabus" aria-label={`Daftar materi ${course.title}`}>
      <Link to={`/kelas/${course.slug}`} className="syllabus__title">
        {course.title}
      </Link>
      <ProgressBar value={progress.percent} label="Progres kelas" size="sm" />
      <p className="syllabus__sub nums">
        {progress.done} dari {progress.total} materi selesai
      </p>
      <ol className="syllabus__list">
        {course.materials.map((m) => (
          <li key={m.slug}>
            <Link
              to={`/kelas/${course.slug}/${m.slug}`}
              className={`syllabus__item${m.slug === current ? " is-current" : ""}`}
              aria-current={m.slug === current ? "page" : undefined}>
              <StatusIcon status={stateBySlug[m.slug]?.status || "new"} />
              <span className="syllabus__name">{m.title}</span>
              <span className="syllabus__min nums">{m.readMinutes} mnt</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

Syllabus.propTypes = {
  course: PropTypes.object.isRequired,
  current: PropTypes.string,
  stateBySlug: PropTypes.object.isRequired,
  progress: PropTypes.object.isRequired,
};
