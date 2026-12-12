import React from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import StatePanel from "../ui/StatePanel";
import AnswerSheet from "../quiz/AnswerSheet";

export default function ReviewView({ title, subtitle, items, backLabel, onBack }) {
  if (items.length === 0) {
    return (
      <div className="stack">
        <StatePanel
          title="Tidak ada jawaban untuk ditinjau"
          actions={<Button onClick={onBack}>{backLabel}</Button>}>
          Selesaikan satu kuis dulu, lalu jawabanmu akan muncul di sini.
        </StatePanel>
      </div>
    );
  }

  return (
    <div className="stack">
      <header className="page-head">
        <Button variant="quiet" icon="arrowLeft" onClick={onBack}>
          {backLabel}
        </Button>
        <h1 style={{ marginTop: "0.5rem" }}>{title}</h1>
        {subtitle && <p className="page-head__sub">{subtitle}</p>}
      </header>

      <ol className="review">
        {items.map((item, i) => (
          <AnswerSheet
            key={i}
            index={i}
            total={items.length}
            data={item.data}
            userAnswer={item.userAnswer}
          />
        ))}
      </ol>
    </div>
  );
}

ReviewView.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      data: PropTypes.object.isRequired,
      userAnswer: PropTypes.arrayOf(PropTypes.string).isRequired,
    })
  ).isRequired,
  backLabel: PropTypes.string.isRequired,
  onBack: PropTypes.func.isRequired,
};
