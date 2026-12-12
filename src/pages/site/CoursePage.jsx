import React from "react";
import { Link, useParams } from "react-router-dom";
import StatePanel from "../../components/ui/StatePanel";
import Icon from "../../components/ui/Icon";
import Reveal from "../../components/lms/Reveal";
import ProgressBar from "../../components/lms/ProgressBar";
import StatusIcon from "../../components/lms/StatusIcon";
import Skeleton from "../../components/lms/Skeleton";
import { Vignette, vignetteKind } from "../../components/site/ink";
import useLearning from "../../hooks/useLearning";
import { difficultyMap } from "../../utils/helper";
import { quizPercent } from "../../utils/progress";

const ACTION = { new: "Mulai membaca", reading: "Lanjutkan", done: "Baca lagi" };

export default function CoursePage() {
  const { kelas } = useParams();
  const { loading, error, courses, courseStats, stateBySlug, history, due, userId, reload } = useLearning();

  if (error) {
    return (
      <div className="page container">
        <StatePanel title="Gagal memuat" actions={<button type="button" className="btn btn--primary" onClick={reload}>Coba lagi</button>}>
          {error}
        </StatePanel>
      </div>
    );
  }
  if (loading || !courses) {
    return (
      <div className="page container" aria-busy="true" aria-label="Memuat">
        <Skeleton w="14rem" h="1rem" />
        <Skeleton w="22rem" h="2.5rem" r="10px" className="mt" />
        <div className="coursegrid">
          <div>{[0, 1, 2].map((i) => <Skeleton key={i} h="7.5rem" r="16px" className="mt" />)}</div>
          <Skeleton h="16rem" r="18px" className="mt" />
        </div>
      </div>
    );
  }

  const course = courses.find((c) => c.slug === kelas);
  if (!course) {
    return (
      <div className="page container">
        <StatePanel title="Kelas tidak ditemukan" actions={<Link className="btn btn--primary" to="/">Kembali ke beranda</Link>}>
          Kelas ini tidak ada atau sudah dipindahkan.
        </StatePanel>
      </div>
    );
  }

  const progress = courseStats[course.slug];
  const slugs = new Set(course.materials.map((m) => m.slug));
  const attempts = history.filter((h) => slugs.has(String(h.tutorialId)));
  const minutes = course.materials.reduce((n, m) => n + m.readMinutes, 0);
  const dueHere = due.filter((d) => slugs.has(d.tutorialId)).length;
  const nextItem = course.materials.find((m) => stateBySlug[m.slug]?.status !== "done") || course.materials[0];

  return (
    <div className="page container">
      <Reveal as="nav" className="crumbs" aria-label="Jalur">
        <Link to="/">Beranda</Link>
        <Icon name="arrowRight" />
        <span aria-current="page">{course.title}</span>
      </Reveal>

      <Reveal as="header" className="coursehead" delay={50}>
        <div className="coursehead__text">
          <h1>{course.title}</h1>
          {course.summary && <p className="pagehead__sub">{course.summary}</p>}
        </div>
        <Vignette kind={vignetteKind(course.materials[0]?.slug)} className="coursehead__art" />
      </Reveal>

      <div className="coursegrid">
        <section aria-labelledby="silabus-h">
          <Reveal className="block__head">
            <h2 id="silabus-h" className="t-attribution">Materi</h2>
            <span className="muted">{course.materialCount} materi</span>
          </Reveal>

          <ol className="lessons">
            {course.materials.map((m, i) => {
              const st = stateBySlug[m.slug];
              const quiz = st?.quiz;
              return (
                <Reveal as="li" key={m.slug} className={`lesson lesson--${st?.status || "new"}`} delay={i * 70}>
                  <StatusIcon status={st?.status || "new"} />
                  <div className="lesson__body">
                    <p className="lesson__n nums">Materi {i + 1}</p>
                    <h3 className="lesson__title">
                      <Link to={`/kelas/${course.slug}/${m.slug}`}>{m.title}</Link>
                    </h3>
                    <p className="lesson__sum">{m.summary}</p>
                    <p className="lesson__meta">
                      <span><Icon name="clock" /> {m.readMinutes} menit baca</span>
                      <span><Icon name="book" /> {m.sectionCount} bagian</span>
                      {quiz ? (
                        <span className="tag tag--ok nums">
                          Skor {quizPercent(quiz)}% · {difficultyMap[quiz.level] || "-"}
                        </span>
                      ) : (
                        <span className="tag">Belum dikuis</span>
                      )}
                    </p>
                  </div>
                  <div className="lesson__actions">
                    <Link className={`btn btn--sm ${st?.status === "done" ? "btn--secondary" : "btn--primary"}`} to={`/kelas/${course.slug}/${m.slug}`}>
                      {ACTION[st?.status || "new"]}
                    </Link>
                    <Link className="btn btn--ghost btn--sm" to={`/?tutorial=${m.slug}&user=${userId}`}>
                      Kuis
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </section>

        <Reveal as="aside" className="summary" delay={120} aria-label="Ringkasan kelas">
          <h2 className="t-label">Progres kelas</h2>
          <p className="summary__big nums">{progress.percent}%</p>
          <ProgressBar value={progress.percent} label="Progres kelas" size="lg" />
          <dl className="summary__list">
            <div><dt>Materi selesai</dt><dd className="nums">{progress.done} dari {progress.total}</dd></div>
            <div><dt>Waktu baca</dt><dd className="nums">{minutes} menit</dd></div>
            <div><dt>Kuis dikerjakan</dt><dd className="nums">{attempts.length}</dd></div>
            <div><dt>Perlu diulang</dt><dd className="nums">{dueHere}</dd></div>
          </dl>
          {nextItem && (
            <Link className="btn btn--primary summary__cta" to={`/kelas/${course.slug}/${nextItem.slug}`}>
              {progress.percent > 0 ? "Lanjutkan belajar" : "Mulai belajar"}
              <Icon name="arrowRight" className="btn__icon" />
            </Link>
          )}
        </Reveal>
      </div>
    </div>
  );
}
