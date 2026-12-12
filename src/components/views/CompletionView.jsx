import React from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import Rail from "../ui/Rail";
import { VERDICT_LABEL } from "../../utils/verdict";
import RichText from "../quiz/RichText";

const GLYPH = { ok: "check", mid: "minus", bad: "cross" };
const RATING_LABELS = ["Belum paham", "Sangat paham"];

export default function CompletionView({
  levelName,
  currentLevel,
  percentage,
  sentence,
  rows,
  weak,
  summary,
  recommended,
  rating,
  savingRating,
  onSummary,
  onGoRecommended,
  onReview,
  onRetry,
  onHome,
  onRate,
  onReread,
}) {
  const sameLevel = recommended?.level === currentLevel;

  return (
    <div className="stack">
      <header className="result__top">
        <div>
          <h1>Hasil level {levelName}</h1>
          <p className="score" style={{ marginTop: "0.9rem" }}>
            <span aria-label={`Skor ${percentage} dari 100`}>{percentage}</span>
            <span className="score__of" aria-hidden="true">
              / 100
            </span>
          </p>
          <p className="result__sentence">{sentence}</p>
        </div>
        <Rail states={rows.map((r) => r.verdict)} size="lg" animate />
      </header>

      <section className="section" aria-labelledby="per-soal">
        <h2 id="per-soal" className="section__title">
          Jawabanmu per soal
        </h2>
        <ol className="qrows">
          {rows.map((r, i) => (
            <li key={i} className={`qrow qrow--${r.verdict}`}>
              <span className="qrow__glyph">
                <Icon name={GLYPH[r.verdict]} />
              </span>
              <div style={{ minWidth: 0 }}>
                <p className="qrow__concept">{r.concept}</p>
                <p className="qrow__q">
                  <RichText text={r.question} />
                </p>
              </div>
              <span className="qrow__verdict">{VERDICT_LABEL[r.verdict]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="perkuat">
        <h2 id="perkuat" className="section__title">
          Bagian yang perlu diperkuat
        </h2>

        {weak.length === 0 ? (
          <p>Semua konsep pada percobaan ini sudah kamu kuasai dengan baik.</p>
        ) : (
          <>
            <ul className="bars">
              {weak.map((w) => (
                <li key={w.concept}>
                  <div className="bar__head">
                    <span>{w.concept}</span>
                    <span className="bar__pct">
                      {w.canReread && (
                        <button type="button" className="linklike" onClick={() => onReread(w.concept)}>
                          Baca ulang bagian ini
                        </button>
                      )}
                      {w.percent}%
                    </span>
                  </div>
                  <div className="bar__track">
                    <div
                      className="bar__fill"
                      style={{ width: `${Math.max(w.percent, 4)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            {!summary.data && (
              <p style={{ marginTop: "0.85rem" }}>
                <Button variant="secondary" onClick={onSummary} disabled={summary.loading}>
                  {summary.loading ? "Menyusun ringkasan..." : "Tampilkan ringkasan materi"}
                </Button>
              </p>
            )}
            {summary.error && <p className="hint__error">{summary.error}</p>}
            {summary.data && (
              <div className="summary-box" aria-live="polite">
                <p>{summary.data.summary}</p>
                {summary.data.points?.length > 0 && (
                  <ul>
                    {summary.data.points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <section className="section" aria-labelledby="langkah">
        <h2 id="langkah" className="section__title">
          Langkah berikutnya
        </h2>
        {recommended && (
          <div className="next">
            <h3>
              {sameLevel
                ? `Ulangi level ${recommended.name} dengan soal baru`
                : `Coba level ${recommended.name}`}
            </h3>
            <p className="next__reason">{recommended.reason}</p>
            <Button iconAfter="arrowRight" onClick={onGoRecommended}>
              {sameLevel ? "Ulangi level ini" : `Mulai level ${recommended.name}`}
            </Button>
          </div>
        )}
        <div className="result__actions">
          <Button variant="secondary" onClick={onReview}>
            Review jawaban
          </Button>
          {!sameLevel && (
            <Button variant="secondary" icon="undo" onClick={onRetry}>
              Ulangi level ini
            </Button>
          )}
          <Button variant="quiet" onClick={onHome}>
            Kembali ke awal
          </Button>
        </div>
      </section>

      <section className="section" aria-labelledby="refleksi">
        <h2 id="refleksi" className="section__title">
          Seberapa paham kamu dengan materi ini?
        </h2>
        <div className="scale" role="radiogroup" aria-labelledby="refleksi">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="scale__opt">
              <input
                className="scale__input"
                type="radio"
                name="refleksi"
                value={n}
                checked={rating === n}
                disabled={savingRating}
                onChange={() => onRate(n)}
              />
              <span className="scale__face">{n}</span>
            </label>
          ))}
        </div>
        <div className="scale__ends" aria-hidden="true">
          <span>{RATING_LABELS[0]}</span>
          <span>{RATING_LABELS[1]}</span>
        </div>
        {rating && <p className="thanks">Terima kasih, penilaianmu tersimpan.</p>}
      </section>
    </div>
  );
}

CompletionView.propTypes = {
  levelName: PropTypes.string.isRequired,
  currentLevel: PropTypes.number,
  percentage: PropTypes.number.isRequired,
  sentence: PropTypes.string.isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      concept: PropTypes.string.isRequired,
      question: PropTypes.string,
      verdict: PropTypes.oneOf(["ok", "mid", "bad"]).isRequired,
    })
  ).isRequired,
  weak: PropTypes.arrayOf(
    PropTypes.shape({
      concept: PropTypes.string.isRequired,
      percent: PropTypes.number.isRequired,
      canReread: PropTypes.bool,
    })
  ).isRequired,
  summary: PropTypes.shape({
    loading: PropTypes.bool,
    data: PropTypes.object,
    error: PropTypes.string,
  }).isRequired,
  recommended: PropTypes.shape({
    level: PropTypes.number,
    name: PropTypes.string,
    reason: PropTypes.string,
  }),
  rating: PropTypes.number,
  savingRating: PropTypes.bool,
  onSummary: PropTypes.func.isRequired,
  onGoRecommended: PropTypes.func.isRequired,
  onReview: PropTypes.func.isRequired,
  onRetry: PropTypes.func.isRequired,
  onHome: PropTypes.func.isRequired,
  onRate: PropTypes.func.isRequired,
  onReread: PropTypes.func,
};
