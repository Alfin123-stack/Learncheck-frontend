import React from "react";
import { Link } from "react-router-dom";
import StatePanel from "../../components/ui/StatePanel";
import Icon from "../../components/ui/Icon";
import Reveal from "../../components/lms/Reveal";
import ProgressBar from "../../components/lms/ProgressBar";
import StatTile from "../../components/lms/StatTile";
import CourseCard from "../../components/lms/CourseCard";
import Skeleton from "../../components/lms/Skeleton";
import { HeroInk } from "../../components/site/ink";
import useLearning from "../../hooks/useLearning";

const REASON = { last: "Lanjutkan belajar", next: "Mulai dari sini", review: "Ulangi materi" };

function HomeSkeleton() {
  return (
    <div className="page container" aria-busy="true" aria-label="Memuat">
      <Skeleton w="18rem" h="2.5rem" r="10px" />
      <div className="dash" style={{ marginTop: "2rem" }}>
        <Skeleton h="14rem" r="18px" />
        <div className="stats">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} h="6.5rem" r="16px" />
          ))}
        </div>
      </div>
      <div className="cards" style={{ marginTop: "3rem" }}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h="20rem" r="18px" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { loading, error, courses, stats, next, courseStats, stateBySlug, due, userId, reload } = useLearning();

  if (error) {
    return (
      <div className="page container">
        <StatePanel title="Gagal memuat" actions={<button type="button" className="btn btn--primary" onClick={reload}>Coba lagi</button>}>
          {error}
        </StatePanel>
      </div>
    );
  }
  if (loading || !courses) return <HomeSkeleton />;

  const titles = new Map(courses.flatMap((c) => c.materials.map((m) => [m.slug, m.title])));
  const quizHref = (slug) => `/?tutorial=${slug}&user=${userId}`;
  const nextState = next ? stateBySlug[next.material.slug] : null;

  return (
    <div className="page container">
      <Reveal as="header" className="pagehead">
        <div>
          <p className="pagehead__crumb">Beranda</p>
          <h1>Lanjutkan belajarmu</h1>
          <p className="pagehead__sub">Baca materi singkat, kerjakan kuis dari AI, lalu ulangi konsep yang masih lemah.</p>
        </div>
        <Link className="btn btn--secondary" to="/catatan">
          <Icon name="notes" className="btn__icon" />
          Catatan jadi kuis
        </Link>
      </Reveal>

      <section className="dash" aria-label="Ringkasan belajar">
        {next ? (
          <Reveal className="continue scope-light" delay={60}>
            <div className="continue__body">
              <span className="chip">{REASON[next.reason]}</span>
              <h2 className="continue__title">{next.material.title}</h2>
              <p className="continue__meta">
                {next.course.title} <span aria-hidden="true">·</span> {next.material.readMinutes} menit baca
              </p>
              <div className="continue__progress">
                <ProgressBar value={(nextState?.ratio || 0) * 100} label="Progres membaca" size="md" tone="ink" />
                <p className="nums">{Math.round((nextState?.ratio || 0) * 100)}% dibaca</p>
              </div>
              <div className="continue__actions">
                <Link className="btn btn--primary" to={`/kelas/${next.course.slug}/${next.material.slug}`}>
                  {nextState?.ratio > 0 ? "Lanjutkan membaca" : "Mulai membaca"}
                  <Icon name="arrowRight" className="btn__icon" />
                </Link>
                <Link className="btn btn--ghost" to={quizHref(next.material.slug)}>
                  Langsung ke kuis
                </Link>
              </div>
            </div>
            <HeroInk className="continue__art" />
          </Reveal>
        ) : (
          <Reveal className="continue scope-light" delay={60}>
            <div className="continue__body">
              <h2 className="continue__title">Belum ada kelas</h2>
              <p className="continue__meta">Tambahkan materi Markdown di folder content/ pada backend.</p>
            </div>
          </Reveal>
        )}

        <ul className="stats" aria-label="Statistik belajar">
          <StatTile icon="book" value={stats.done} label="Materi selesai" hint={`dari ${stats.total} materi`} delay={120} />
          <StatTile icon="target" value={stats.quizzes} label="Kuis dikerjakan" delay={190} />
          <StatTile icon="chart" value={stats.average} suffix="%" label="Rata-rata skor" hint={stats.average === null ? "Belum ada kuis" : undefined} delay={260} />
          <StatTile icon="repeat" value={stats.due} label="Perlu diulang" hint={stats.due ? "jatuh tempo hari ini" : "tidak ada hari ini"} delay={330} />
        </ul>
      </section>

      {due.length > 0 && (
        <section className="block" aria-labelledby="ulang-h">
          <Reveal className="block__head">
            <h2 id="ulang-h" className="t-attribution">Perlu diulang hari ini</h2>
            <span className="muted">{due.length} konsep</span>
          </Reveal>
          <ul className="duelist">
            {due.slice(0, 4).map((d, i) => (
              <Reveal as="li" key={`${d.tutorialId}-${d.concept}`} className="duerow" delay={i * 70}>
                <span className="duerow__icon"><Icon name="repeat" /></span>
                <span className="duerow__text">
                  <strong>{d.concept}</strong>
                  <span className="muted">{titles.get(d.tutorialId) || "Catatanmu"}</span>
                </span>
                <Link className="btn btn--secondary btn--sm" to={quizHref(d.tutorialId)}>
                  Latih
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <section className="block" aria-labelledby="kelas-h">
        <Reveal className="block__head">
          <h2 id="kelas-h" className="t-attribution">Kelas</h2>
          <span className="muted">
            {courses.length} kelas <span aria-hidden="true">·</span> {stats.total} materi
          </span>
        </Reveal>
        {courses.length === 0 ? (
          <StatePanel title="Belum ada kelas">Tambahkan materi Markdown di folder content/ pada backend.</StatePanel>
        ) : (
          <div className="cards">
            {courses.map((c, i) => (
              <CourseCard key={c.slug} course={c} progress={courseStats[c.slug]} delay={i * 80} />
            ))}
          </div>
        )}
      </section>

      <Reveal className="notes-cta scope-light">
        <div>
          <h2 className="t-attribution">Punya catatan sendiri?</h2>
          <p>Tempel ringkasanmu dan AI akan membuat kuis dari isinya, lengkap dengan latihan konsep yang lemah.</p>
        </div>
        <Link className="btn btn--primary" to="/catatan">
          Ubah catatan jadi kuis
          <Icon name="arrowRight" className="btn__icon" />
        </Link>
      </Reveal>
    </div>
  );
}
