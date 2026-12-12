import React from "react";
import PropTypes from "prop-types";
import OptionRow from "./OptionRow";
import Verdict from "./Verdict";
import RichText from "./RichText";
import CodeBlock from "./CodeBlock";
import { scoreQuestion } from "../../utils/scoring";
import { toPlainText } from "../../utils/text";
import { optionResult, verdictOf } from "../../utils/verdict";

/** Lembar soal hanya-baca untuk halaman review dan detail riwayat. */
export default function AnswerSheet({ index, total, data, userAnswer }) {
  const correct = data.correctAnswers || [];
  const verdict = verdictOf(scoreQuestion(data, userAnswer));
  const name = `review-${index}`;

  return (
    <li className="sheet">
      <p className="review__q">
        Soal {index + 1} dari {total}
      </p>
      <h2 className="stem">
        <RichText text={toPlainText(data.question)} />
      </h2>
      {data.code?.text && <CodeBlock language={data.code.language} text={data.code.text} />}

      <ul className={`opts opts--${data.type === "multiple_answer" ? "multi" : "single"} is-locked`}>
        {data.options.map((opt) => {
          const selected = userAnswer.includes(opt.key);
          const result = optionResult(selected, correct.includes(opt.key));
          return (
            <OptionRow
              key={opt.key}
              name={name}
              type={data.type}
              optionKey={opt.key}
              text={toPlainText(opt.text)}
              selected={selected}
              result={result}
              note={result ? toPlainText(opt.feedback) : ""}
              locked
            />
          );
        })}
      </ul>

      <Verdict
        verdict={verdict}
        explanation={toPlainText(data.explanation)}
        concept={data.concept}
      />
    </li>
  );
}

AnswerSheet.propTypes = {
  index: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  data: PropTypes.shape({
    question: PropTypes.string.isRequired,
    type: PropTypes.string,
    concept: PropTypes.string,
    explanation: PropTypes.string,
    code: PropTypes.shape({ language: PropTypes.string, text: PropTypes.string }),
    correctAnswers: PropTypes.arrayOf(PropTypes.string),
    options: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        text: PropTypes.string,
        feedback: PropTypes.string,
      })
    ).isRequired,
  }).isRequired,
  userAnswer: PropTypes.arrayOf(PropTypes.string).isRequired,
};
