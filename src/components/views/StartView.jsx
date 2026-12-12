import React from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { formatClock } from "../../utils/helper";

export default function StartView({
  title,
  levels,
  relaxed,
  weakConcepts,
  practice,
  onStart,
  onToggleRelaxed,
  onHistory,
}) {
  return (
    <div className="stack start">
      <div className="start__grid">
        <div>
          <h1 className="start__title">{title}</h1>
          <p className="start__lead">
            Uji seberapa paham kamu dengan materi yang baru dibaca. Jawab 3
            soal, lihat langsung mana yang sudah tepat, lalu cari tahu bagian
            mana yang perlu dibaca ulang.
          </p>

          <ul className="bullets">
            <li>Pilih jawaban, lalu periksa. Penjelasannya langsung muncul.</li>
            <li>Bingung? Kamu bisa meminta hingga 2 petunjuk untuk setiap soal.</li>
            <li>
              Di akhir, kamu tahu konsep mana yang perlu diperkuat dan level
              apa yang cocok berikutnya.
            </li>
          </ul>

          {weakConcepts.length > 0 && (
            <p className="weak-note">
              Dari kuis sebelumnya, bagian yang perlu kamu perkuat:{" "}
              <strong>{weakConcepts.join(", ")}</strong>.
            </p>
          )}

          <label className="toggle">
            <input
              className="toggle__input"
              type="checkbox"
              checked={relaxed}
              onChange={(e) => onToggleRelaxed(e.target.checked)}
            />
            <span className="toggle__track" aria-hidden="true" />
            <span>
              <span className="toggle__label">Mode santai</span>
              <br />
              <span className="toggle__help">
                Tanpa batas waktu, cocok kalau kamu ingin berpikir lebih tenang.
              </span>
            </span>
          </label>
        </div>

        <section aria-labelledby="levels-title">
          <h2 id="levels-title" className="levels__title">
            Pilih tingkat kesulitan
          </h2>

          <ol className="levels">
            {levels.map((lvl) => (
              <li key={lvl.level}>
                <button
                  type="button"
                  className={`level${lvl.recommended ? " level--rec" : ""}`}
                  onClick={() => onStart(lvl.level)}>
                  <span className="level__body">
                    {lvl.recommended && (
                      <span className="chip">Disarankan untukmu</span>
                    )}
                    <span className="level__name">{lvl.name}</span>
                    <span className="level__blurb">{lvl.blurb}</span>
                    <span className="level__meta">
                      {lvl.questions} soal ·{" "}
                      {relaxed ? "tanpa batas waktu" : `waktu ${formatClock(lvl.seconds)}`}
                    </span>
                  </span>
                  <span className="level__go">
                    {lvl.status}
                    <Icon name="arrowRight" />
                  </span>
                  {lvl.recommended && lvl.reason && (
                    <span className="level__reason">{lvl.reason}</span>
                  )}
                </button>
              </li>
            ))}
          </ol>

          {practice && (
            <button type="button" className="level level--practice" onClick={() => onStart(practice.level)}>
              <span className="level__body">
                <span className="level__name">Latihan konsep lemah</span>
                <span className="level__blurb">
                  Soal baru khusus untuk: {practice.concepts.join(", ")}.
                </span>
                <span className="level__meta">3 soal · tanpa batas waktu · tidak memengaruhi level disarankan</span>
              </span>
              <span className="level__go">
                Latih
                <Icon name="arrowRight" />
              </span>
            </button>
          )}

          <p className="start__foot">
            <Button variant="quiet" icon="history" onClick={onHistory}>
              Lihat riwayat kuis
            </Button>
          </p>
        </section>
      </div>
    </div>
  );
}

StartView.propTypes = {
  title: PropTypes.string.isRequired,
  levels: PropTypes.arrayOf(
    PropTypes.shape({
      level: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      blurb: PropTypes.string.isRequired,
      seconds: PropTypes.number.isRequired,
      questions: PropTypes.number.isRequired,
      status: PropTypes.string.isRequired,
      recommended: PropTypes.bool,
      reason: PropTypes.string,
    })
  ).isRequired,
  relaxed: PropTypes.bool.isRequired,
  weakConcepts: PropTypes.arrayOf(PropTypes.string).isRequired,
  practice: PropTypes.shape({
    level: PropTypes.number.isRequired,
    concepts: PropTypes.arrayOf(PropTypes.string).isRequired,
  }),
  onStart: PropTypes.func.isRequired,
  onToggleRelaxed: PropTypes.func.isRequired,
  onHistory: PropTypes.func.isRequired,
};
