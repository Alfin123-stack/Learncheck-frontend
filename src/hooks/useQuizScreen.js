import { useState, useEffect, useMemo } from "react";

export const MAX_HINTS = 2;

export default function useQuizScreen({
  data,
  onAnswer,
  onNext,
  onSubmit,
  onFinish,
  onHint,
  onResetQuestion,
}) {
  const [showResult, setShowResult] = useState(false);
  const [lockAction, setLockAction] = useState(false);
  const [hints, setHints] = useState({});

  const { quizData, currentQuestion, userAnswers, submittedState } = data;

  const q = useMemo(
    () => quizData?.[currentQuestion] || null,
    [quizData, currentQuestion]
  );

  const selected = userAnswers?.[currentQuestion] || [];

  useEffect(() => {
    const isSubmitted =
      submittedState?.[currentQuestion] ||
      submittedState?.[String(currentQuestion)];

    setShowResult(Boolean(isSubmitted));
    setLockAction(false);
  }, [currentQuestion, submittedState]);

  const updateAnswer = (arr) => {
    if (!q || showResult) return;
    onAnswer(arr);
  };

  const toggleSelect = (key) => {
    if (!q || showResult) return;

    const isMultiple = q.type === "multiple_answer";
    const maxCorrect = q.correctAnswers?.length || 1;
    const already = selected.includes(key);

    if (!isMultiple) return updateAnswer([key]);
    if (already) return updateAnswer(selected.filter((v) => v !== key));
    if (selected.length < maxCorrect) return updateAnswer([...selected, key]);

    updateAnswer([...selected.slice(1), key]);
  };

  const handleSubmit = () => {
    if (lockAction || !q) return;

    setLockAction(true);
    onSubmit();
    setShowResult(true);

    setTimeout(() => setLockAction(false), 260);
  };

  const handleNext = () => {
    if (lockAction || !q) return;

    setLockAction(true);
    setShowResult(false);

    if (currentQuestion < (quizData?.length || 0) - 1) {
      onNext();
      setTimeout(() => setLockAction(false), 260);
    } else {
      onFinish();
    }
  };

  // Ulangi satu soal setelah jawaban dikirim.
  const handleRetry = () => {
    if (lockAction || !q || !showResult || typeof onResetQuestion !== "function")
      return;

    onResetQuestion();
    setShowResult(false);
  };

  const hintState = hints[currentQuestion] || { items: [], loading: false, error: "" };

  const requestHint = async () => {
    if (
      !q ||
      showResult ||
      hintState.loading ||
      hintState.items.length >= MAX_HINTS ||
      typeof onHint !== "function"
    )
      return;

    const index = currentQuestion;
    const previous = hintState.items;

    setHints((h) => ({ ...h, [index]: { items: previous, loading: true, error: "" } }));

    try {
      const res = await onHint({
        question: String(q.question).slice(0, 1000),
        options: q.options.map((o) => String(o.text).slice(0, 500)),
        concept: q.concept || "",
        hintLevel: previous.length + 1,
      });

      setHints((h) => ({
        ...h,
        [index]: { items: [...previous, res.hint], loading: false, error: "" },
      }));
    } catch {
      setHints((h) => ({
        ...h,
        [index]: {
          items: previous,
          loading: false,
          error: "Petunjuk belum bisa dimuat. Coba lagi.",
        },
      }));
    }
  };

  const isMultiple = q?.type === "multiple_answer";
  const requiredAnswers = q?.correctAnswers?.length || 1;

  const allowSubmit = q
    ? isMultiple
      ? selected.length === requiredAnswers
      : selected.length > 0
    : false;

  const progress =
    quizData?.length > 0 ? ((currentQuestion + 1) / quizData.length) * 100 : 0;

  return {
    q,
    selected,
    showResult,
    lockAction,
    toggleSelect,
    handleSubmit,
    handleNext,
    handleRetry,
    hintState,
    requestHint,
    isMultiple,
    requiredAnswers,
    allowSubmit,
    progress,
  };
}
