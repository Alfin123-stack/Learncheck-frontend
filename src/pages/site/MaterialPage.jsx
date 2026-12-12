import React, { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link, useLocation, useParams } from "react-router-dom";
import StatePanel from "../../components/ui/StatePanel";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Markdown from "../../components/site/Markdown";
import QuizEmbed from "../../components/site/QuizEmbed";
import Reveal from "../../components/lms/Reveal";
import Syllabus from "../../components/lms/Syllabus";
import StatusIcon from "../../components/lms/StatusIcon";
import Skeleton from "../../components/lms/Skeleton";
import ReadingProgress from "../../components/lms/ReadingProgress";
import useLearning, { rememberVisit } from "../../hooks/useLearning";
import useReadProgress from "../../hooks/useReadProgress";
import useScrollSpy from "../../hooks/useScrollSpy";
import { fetchMaterial } from "../../services/contentApi";
import { difficultyMap } from "../../utils/helper";
import { materialState, readRatio } from "../../utils/progress";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const scrollToAnchor = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  el.focus?.({ preventScroll: true });
  window.history.replaceState(null, "", `#${id}`);
};

// Teks untuk dibacakan: tanpa blok kode dan simbol Markdown.
const speakable = (md) =>
  md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|]/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

function ReadAloud({ text }) {
  const [speaking, setSpeaking] = useState(false);
  // Hanya tampil bila perangkat punya suara Indonesia; ketersediaannya beragam.
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return undefined;

    const check = () => setAvailable(synth.getVoices().some((v) => v.lang?.toLowerCase().startsWith("id")));
    check();
    synth.addEventListener?.("voiceschanged", check);
    return () => {
      synth.removeEventListener?.("voiceschanged", check);
      synth.cancel();
    };
  }, []);

  if (!available) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    synth.speak(utter);
    setSpeaking(true);
  };

  return (
    <Button variant="secondary" onClick={toggle} aria-pressed={speaking}>
      {speaking ? "Berhenti membaca" : "Dengarkan materi"}
    </Button>
  );
}

ReadAloud.propTypes = { text: PropTypes.string.isRequired };


const STATUS_CHIP = {
  new: null,
  reading: "Sedang dipelajari",
  done: "Selesai",
};

export default function MaterialPage() {
  const { kelas, materi } = useParams();
  const { hash } = useLocation();
  const learning = useLearning();
  const [material, setMaterial] = useState(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(() => window.matchMedia?.("(min-width: 56.25rem)").matches ?? true);
  const { userId, reload } = learning;

  useEffect(() => {
    let active = true;
    setMaterial(null);
    setError("");
    setResult(null);

    fetchMaterial(materi)
      .then((m) => {
        if (!active) return;
        setMaterial(m);
        rememberVisit(m.course, m.slug);
      })
      .catch(() => active && setError("Materi tidak ditemukan."));
    return () => {
      active = false;
    };
  }, [materi]);

  // Lompat ke judul dari tautan (#anchor) setelah isi tampil.
  useEffect(() => {
    if (!material || !hash) return;
    try {
      scrollToAnchor(decodeURIComponent(hash.slice(1)));
    } catch {
      /* hash rusak (mis. "%"): abaikan, tetap tampilkan materi dari atas */
    }
  }, [material, hash]);

  const sections = useMemo(() => (material?.toc || []).filter((t) => t.level === 2), [material]);
  const ids = useMemo(() => sections.map((t) => t.id), [sections]);
  const read = useReadProgress(materi, ids, Boolean(material));
  const active = useScrollSpy(ids, Boolean(material));

  const onCompleted = useCallback(
    (r) => {
      setResult(r);
      reload();
    },
    [reload]
  );

  if (error || (material && material.course !== kelas)) {
    return (
      <div className="page container">
        <StatePanel title="Materi tidak ditemukan" actions={<Link className="btn btn--primary" to="/">Kembali ke beranda</Link>}>
          {error || "Materi ini tidak ada di kelas tersebut."}
        </StatePanel>
      </div>
    );
  }
  if (!material) {
    return (
      <div className="page container" aria-busy="true" aria-label="Memuat">
        <Skeleton w="16rem" h="1rem" />
        <div className="learn__grid">
          <Skeleton h="22rem" r="16px" className="learn__sideskel" />
          <div>
            <Skeleton w="70%" h="2.75rem" r="10px" />
            <Skeleton h="1rem" className="mt" />
            <Skeleton h="1rem" className="mt" />
            <Skeleton w="85%" h="1rem" className="mt" />
          </div>
        </div>
      </div>
    );
  }

  const course = learning.courses?.find((c) => c.slug === material.course);
  const quiz = result ? { percentage: result.percentage, level: result.level } : learning.stateBySlug[materi]?.quiz || null;
  const state = materialState({ ratio: readRatio([...read], material.sectionCount), quiz });
  const stateBySlug = { ...learning.stateBySlug, [materi]: state };
  const chip = STATUS_CHIP[state.status];

  const sidebar = (
    <>
      {course ? (
        <Syllabus course={course} current={materi} stateBySlug={stateBySlug} progress={learning.courseStats[course.slug]} />
      ) : (
        <Skeleton h="14rem" r="14px" />
      )}
      <nav className="toc" aria-label="Di halaman ini">
        <p className="toc__title">Di halaman ini</p>
        <ol>
          {sections.map((t) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                className={`${active === t.id ? "is-active" : ""}${read.has(t.id) ? " is-read" : ""}`.trim() || undefined}
                aria-current={active === t.id ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToAnchor(t.id);
                }}>
                {t.title}
                {read.has(t.id) && <span className="sr-only"> (sudah dibaca)</span>}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#kuis"
              onClick={(e) => {
                e.preventDefault();
                scrollToAnchor("kuis");
              }}>
              Cek pemahamanmu
            </a>
          </li>
        </ol>
      </nav>
    </>
  );

  return (
    <>
      <ReadingProgress />
      <div className="page container learn">
        <Reveal as="nav" className="crumbs" aria-label="Jalur">
          <Link to="/">Beranda</Link>
          <Icon name="arrowRight" />
          <Link to={`/kelas/${material.course}`}>{material.courseTitle}</Link>
          <Icon name="arrowRight" />
          <span aria-current="page">{material.title}</span>
        </Reveal>

        <div className="learn__grid">
          <details className="learn__side" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary className="learn__toggle">
              <Icon name="menu" /> Daftar materi dan isi halaman
            </summary>
            <div className="learn__sidebody">{sidebar}</div>
          </details>

          <div className="learn__main">
            <Reveal as="header" className="learn__head" delay={40}>
              <h1>{material.title}</h1>
              <p className="learn__meta">
                <span><Icon name="clock" /> {material.readMinutes} menit baca</span>
                <span><Icon name="book" /> {material.sectionCount} bagian</span>
                {chip && (
                  <span className={`tag tag--${state.status}`}>
                    <StatusIcon status={state.status} /> {chip}
                  </span>
                )}
              </p>
              <ReadAloud text={speakable(material.content)} />
            </Reveal>

            <Markdown content={material.content} toc={material.toc} />

            <Reveal as="section" className="quiz-section" aria-labelledby="kuis">
              <h2 id="kuis" tabIndex={-1} className="t-heading">Cek pemahamanmu</h2>
              <p className="muted">
                Kuis dibuat AI dari materi ini. Setelah selesai, kamu bisa langsung membaca ulang bagian yang masih lemah.
              </p>
              {result && (
                <p className="tag tag--ok nums" role="status">
                  Terakhir: {result.percentage}% · level {difficultyMap[result.level] || "-"}
                </p>
              )}
              <QuizEmbed slug={material.slug} title={material.title} userId={userId} onGoto={scrollToAnchor} onCompleted={onCompleted} />
            </Reveal>

            <nav className="pager2" aria-label="Materi lain">
              {material.prev ? (
                <Link to={`/kelas/${material.course}/${material.prev.slug}`} className="pager2__card">
                  <span className="pager2__dir"><Icon name="arrowLeft" /> Sebelumnya</span>
                  <span className="pager2__title">{material.prev.title}</span>
                </Link>
              ) : <span />}
              {material.next ? (
                <Link to={`/kelas/${material.course}/${material.next.slug}`} className="pager2__card pager2__card--next">
                  <span className="pager2__dir">Berikutnya <Icon name="arrowRight" /></span>
                  <span className="pager2__title">{material.next.title}</span>
                </Link>
              ) : (
                <Link to={`/kelas/${material.course}`} className="pager2__card pager2__card--next">
                  <span className="pager2__dir">Selesai <Icon name="check" /></span>
                  <span className="pager2__title">Kembali ke kelas</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
