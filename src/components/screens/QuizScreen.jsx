import React from "react";
import PropTypes from "prop-types";
import { useParams } from "react-router-dom";

import QuizView from "../views/QuizView";
import QuestionTools from "../quiz/QuestionTools";
import useLmsParams from "../../hooks/useLmsParams";
import useQuizScreen, { MAX_HINTS } from "../../hooks/useQuizScreen";
import { difficultyMap, formatClock } from "../../utils/helper";
import { scoreQuestion } from "../../utils/scoring";
import { toPlainText } from "../../utils/text";
import { optionResult, verdictOf } from "../../utils/verdict";

export default function QuizScreen(props) {
  const { data, onRestart, onHint } = props;
  const { level } = useParams();
  const { tutorialId, userId } = useLmsParams();

  const {
    q,
    selected,
    showResult,
    toggleSelect,
    handleSubmit,
    handleNext,
    handleRetry,
    hintState,
    requestHint,
    requiredAnswers,
    allowSubmit,
  } = useQuizScreen(props);

  if (!q) return null;

  const {
    tutorial,
    quizData,
    currentQuestion,
    timeLeft,
    timerEnabled,
    userAnswers,
    firstAnswers,
    submittedState,
  } = data;

  const total = quizData.length;
  const scored = (i) => firstAnswers?.[i] ?? userAnswers?.[i] ?? [];
  const verdictAt = (i) => verdictOf(scoreQuestion(quizData[i], scored(i)));

  const rail = quizData.map((_, i) => {
    const done = Boolean(firstAnswers?.[i] || submittedState?.[i]);
    if (i === currentQuestion) return showResult ? verdictAt(i) : "current";
    return done ? verdictAt(i) : "todo";
  });

  const multi = q.type === "multiple_answer";
  const correct = q.correctAnswers || [];

  const question = {
    text: toPlainText(q.question),
    type: q.type,
    instruction: multi ? `Pilih ${requiredAnswers} jawaban.` : "Pilih satu jawaban.",
    explanation: toPlainText(q.explanation),
    concept: q.concept,
    code: q.code?.text ? q.code : null,
    options: q.options.map((opt) => {
      const isSelected = selected.includes(opt.key);
      const result = showResult ? optionResult(isSelected, correct.includes(opt.key)) : null;
      return {
        key: opt.key,
        text: toPlainText(opt.text),
        selected: isSelected,
        result,
        note: result ? toPlainText(opt.feedback) : "",
      };
    }),
  };

  return (
    <QuizView
      tutorialTitle={tutorial?.title}
      levelName={difficultyMap[Number(level)] || ""}
      timer={{
        enabled: timerEnabled,
        label: timerEnabled ? formatClock(timeLeft) : "Tanpa batas waktu",
        low: timerEnabled && timeLeft <= 10,
      }}
      index={currentQuestion}
      total={total}
      rail={rail}
      question={question}
      locked={showResult}
      verdict={verdictOf(scoreQuestion(q, selected))}
      hint={{
        available: Boolean(onHint),
        items: hintState.items,
        loading: hintState.loading,
        error: hintState.error,
        max: MAX_HINTS,
      }}
      canSubmit={allowSubmit}
      isLast={currentQuestion >= total - 1}
      onSelect={toggleSelect}
      onSubmit={handleSubmit}
      onNext={handleNext}
      onRetry={handleRetry}
      onRestart={onRestart}
      onHint={requestHint}
      extra={
        <QuestionTools
          key={q.id || currentQuestion}
          tutorialId={tutorialId}
          userId={userId}
          question={q}
        />
      }
    />
  );
}

QuizScreen.propTypes = {
  data: PropTypes.shape({
    tutorial: PropTypes.object,
    quizData: PropTypes.array.isRequired,
    userAnswers: PropTypes.array,
    firstAnswers: PropTypes.object,
    submittedState: PropTypes.object,
    currentQuestion: PropTypes.number.isRequired,
    timeLeft: PropTypes.number.isRequired,
    timerEnabled: PropTypes.bool,
  }).isRequired,
  onAnswer: PropTypes.func,
  onSubmit: PropTypes.func,
  onNext: PropTypes.func,
  onFinish: PropTypes.func,
  onHint: PropTypes.func,
  onResetQuestion: PropTypes.func,
  onRestart: PropTypes.func,
};
