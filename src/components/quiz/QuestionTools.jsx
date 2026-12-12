import React, { useState } from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import RichText from "./RichText";
import { askQuestion, reportQuestion } from "../../services/contentApi";
import { toPlainText } from "../../utils/text";

const MAX_FOLLOWUPS = 3;
const REASONS = [
  { value: "jawaban_salah", label: "Kunci jawabannya salah" },
  { value: "ambigu", label: "Soalnya ambigu" },
  { value: "di_luar_materi", label: "Di luar materi" },
];

function AskPanel({ tutorialId, userId, question }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [thread, setThread] = useState([]);
  const [state, setState] = useState({ loading: false, error: "" });

  const asked = thread.filter((m) => m.role === "user").length;
  const exhausted = asked >= MAX_FOLLOWUPS;

  const submit = async () => {
    const userQuestion = text.trim();
    if (userQuestion.length < 3 || state.loading || exhausted) return;

    setState({ loading: true, error: "" });
    try {
      const res = await askQuestion({
        tutorialId,
        userId,
        questionId: String(question.id || "q"),
        question: toPlainText(question.question).slice(0, 1000),
        concept: question.concept || "",
        userQuestion: userQuestion.slice(0, 300),
        history: thread.slice(-4).map((m) => ({ role: m.role, text: m.text.slice(0, 900) })),
      });
      setThread((t) => [
        ...t,
        { role: "user", text: userQuestion },
        { role: "assistant", text: res.answer, section: res.sectionHeading },
      ]);
      setText("");
      setState({ loading: false, error: "" });
    } catch (err) {
      setState({
        loading: false,
        error: err?.response?.data?.message || "Pertanyaan belum bisa dijawab. Coba lagi.",
      });
    }
  };

  return (
    <details className="tools__box" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Tanya soal ini ({Math.max(0, MAX_FOLLOWUPS - asked)} pertanyaan tersisa)</summary>

      <ul className="ask__thread" aria-live="polite">
        {thread.map((m, i) => (
          <li key={i} className={`ask__msg ask__msg--${m.role}`}>
            <strong>{m.role === "user" ? "Kamu" : "Tutor"}:</strong>{" "}
            <RichText text={m.text} />
            {m.section && <em className="ask__sec"> (lihat bagian &ldquo;{m.section}&rdquo;)</em>}
          </li>
        ))}
      </ul>

      {exhausted ? (
        <p className="hint__error">Batas pertanyaan untuk soal ini tercapai. Baca ulang bagian materinya ya.</p>
      ) : (
        <div className="ask__form">
          <label className="sr-only" htmlFor="ask-input">
            Pertanyaanmu
          </label>
          <textarea
            id="ask-input"
            className="field"
            rows={2}
            maxLength={300}
            value={text}
            placeholder="Mis. kenapa opsi lain kurang tepat?"
            onChange={(e) => setText(e.target.value)}
          />
          <Button variant="secondary" onClick={submit} disabled={state.loading || text.trim().length < 3}>
            {state.loading ? "Menjawab..." : "Kirim"}
          </Button>
        </div>
      )}
      {state.error && <p className="hint__error">{state.error}</p>}
      <p className="tools__note">Dijawab AI hanya dari materi. Jawaban bisa keliru; cek ke materinya.</p>
    </details>
  );
}

AskPanel.propTypes = {
  tutorialId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  question: PropTypes.object.isRequired,
};

function ReportControl({ tutorialId, userId, questionId }) {
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("idle");

  if (!/^[a-f0-9]{12}$/.test(String(questionId || ""))) return null;
  if (status === "done") return <p className="tools__note">Laporan terkirim. Terima kasih!</p>;

  const send = async () => {
    setStatus("sending");
    try {
      await reportQuestion({ tutorialId, userId, questionId, reason });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <details className="tools__box">
      <summary>Laporkan soal ini</summary>
      <div className="ask__form">
        <label className="sr-only" htmlFor="report-reason">
          Alasan laporan
        </label>
        <select id="report-reason" className="field" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">Pilih alasan...</option>
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <Button variant="secondary" onClick={send} disabled={!reason || status === "sending"}>
          Kirim laporan
        </Button>
      </div>
      {status === "error" && <p className="hint__error">Laporan belum terkirim. Coba lagi.</p>}
    </details>
  );
}

ReportControl.propTypes = {
  tutorialId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  questionId: PropTypes.string,
};

/** Alat per soal yang tampil setelah jawaban dikunci: tanya AI dan laporkan soal. */
export default function QuestionTools({ tutorialId, userId, question }) {
  return (
    <div className="tools">
      <AskPanel tutorialId={tutorialId} userId={userId} question={question} />
      <ReportControl tutorialId={tutorialId} userId={userId} questionId={question.id} />
    </div>
  );
}

QuestionTools.propTypes = {
  tutorialId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  question: PropTypes.object.isRequired,
};
