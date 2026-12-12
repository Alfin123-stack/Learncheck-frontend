import React, { useState } from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import Rail from "../ui/Rail";
import OptionRow from "../quiz/OptionRow";
import Verdict from "../quiz/Verdict";
import RichText from "../quiz/RichText";
import CodeBlock from "../quiz/CodeBlock";

function RestartControl({ onRestart }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant="quiet" icon="swap" onClick={() => setConfirming(true)}>
        Ganti soal
      </Button>
    );
  }

  return (
    <div className="confirm-inline" role="group" aria-label="Konfirmasi ganti soal">
      <span>Jawabanmu akan dihapus.</span>
      <Button
        variant="quiet"
        onClick={() => {
          setConfirming(false);
          onRestart();
        }}>
        Ganti
      </Button>
      <Button variant="quiet" onClick={() => setConfirming(false)}>
        Batal
      </Button>
    </div>
  );
}

RestartControl.propTypes = { onRestart: PropTypes.func.isRequired };

export default function QuizView({
  tutorialTitle,
  levelName,
  timer,
  index,
  total,
  rail,
  question,
  locked,
  verdict,
  hint,
  canSubmit,
  isLast,
  onSelect,
  onSubmit,
  onNext,
  onRetry,
  onRestart,
  onHint,
  extra,
}) {
  const stemId = `stem-${index}`;
  const multi = question.type === "multiple_answer";

  return (
    <div className="stack">
      <header className="topbar">
        <div>
          {tutorialTitle && <p className="topbar__course">{tutorialTitle}</p>}
          <p className="topbar__level">Level {levelName}</p>
        </div>
        <div className="topbar__tools">
          {onRestart && <RestartControl onRestart={onRestart} />}
          <span
            className={`timer${timer.low ? " is-low" : ""}`}
            role="timer"
            aria-label={timer.enabled ? `Sisa waktu ${timer.label}` : "Tanpa batas waktu"}>
            <Icon name="clock" />
            {timer.label}
          </span>
        </div>
      </header>

      <div className="progress">
        <Rail states={rail} />
        <p className="progress__label">
          Soal {index + 1} dari {total}
        </p>
      </div>

      <section className="sheet" key={question.id ?? question.text}>
        <h1 className="stem" id={stemId}>
          <RichText text={question.text} />
        </h1>
        {question.code && (
          <CodeBlock language={question.code.language} text={question.code.text} />
        )}
        <p className="instruction">{question.instruction}</p>

        <div role={multi ? "group" : "radiogroup"} aria-labelledby={stemId}>
        <ul className={`opts opts--${multi ? "multi" : "single"}${locked ? " is-locked" : ""}`}>
          {question.options.map((opt) => (
            <OptionRow
              key={opt.key}
              name={`q-${index}`}
              type={question.type}
              optionKey={opt.key}
              text={opt.text}
              selected={opt.selected}
              result={opt.result}
              note={opt.note}
              locked={locked}
              onSelect={onSelect}
            />
          ))}
        </ul>
        </div>

        {!locked && hint.available && (
          <div className="hint">
            <Button
              variant="quiet"
              icon="hint"
              onClick={onHint}
              disabled={hint.loading || hint.items.length >= hint.max}>
              {hint.loading
                ? "Memuat petunjuk..."
                : hint.items.length >= hint.max
                  ? "Petunjuk sudah habis"
                  : `Minta petunjuk (${hint.items.length}/${hint.max})`}
            </Button>
            <ul className="hint__list" aria-live="polite">
              {hint.items.map((text, i) => (
                <li key={i} className="hint__item">
                  <strong>Petunjuk {i + 1}:</strong> {text}
                </li>
              ))}
            </ul>
            {hint.error && <p className="hint__error">{hint.error}</p>}
          </div>
        )}

        {locked && (
          <Verdict
            verdict={verdict}
            explanation={question.explanation}
            concept={question.concept}
          />
        )}
        {locked && extra}
      </section>

      <div className="actions">
        <p className="actions__note">
          {locked ? "Skor memakai jawaban pertamamu. Mencoba lagi hanya untuk latihan." : ""}
        </p>
        <div className="actions__btns">
          {locked ? (
            <>
              <Button variant="secondary" icon="undo" onClick={onRetry}>
                Coba lagi
              </Button>
              <Button iconAfter="arrowRight" onClick={onNext}>
                {isLast ? "Lihat hasil" : "Soal berikutnya"}
              </Button>
            </>
          ) : (
            <Button onClick={onSubmit} disabled={!canSubmit}>
              Periksa jawaban
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

QuizView.propTypes = {
  tutorialTitle: PropTypes.string,
  levelName: PropTypes.string.isRequired,
  timer: PropTypes.shape({
    enabled: PropTypes.bool.isRequired,
    label: PropTypes.string.isRequired,
    low: PropTypes.bool,
  }).isRequired,
  index: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  rail: PropTypes.arrayOf(PropTypes.string).isRequired,
  question: PropTypes.shape({
    id: PropTypes.string,
    text: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    instruction: PropTypes.string.isRequired,
    explanation: PropTypes.string,
    concept: PropTypes.string,
    code: PropTypes.shape({ language: PropTypes.string, text: PropTypes.string }),
    options: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        text: PropTypes.string.isRequired,
        selected: PropTypes.bool,
        result: PropTypes.string,
        note: PropTypes.string,
      })
    ).isRequired,
  }).isRequired,
  locked: PropTypes.bool.isRequired,
  verdict: PropTypes.string,
  hint: PropTypes.shape({
    available: PropTypes.bool,
    items: PropTypes.arrayOf(PropTypes.string).isRequired,
    loading: PropTypes.bool,
    error: PropTypes.string,
    max: PropTypes.number.isRequired,
  }).isRequired,
  canSubmit: PropTypes.bool,
  isLast: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onRetry: PropTypes.func.isRequired,
  onRestart: PropTypes.func,
  onHint: PropTypes.func,
  extra: PropTypes.node,
};
