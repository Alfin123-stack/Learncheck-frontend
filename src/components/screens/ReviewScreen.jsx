import React from "react";
import ReviewView from "../views/ReviewView";
import useReviewScreen from "../../hooks/useReviewScreen";
import { calcScorePercentage, difficultyMap } from "../../utils/helper";

export default function ReviewScreen() {
  const r = useReviewScreen();

  const items = r.isEmpty
    ? []
    : r.quizData.map((data, i) => ({ data, userAnswer: r.userAnswers?.[i] || [] }));

  return (
    <ReviewView
      title="Review jawaban"
      subtitle={`Level ${difficultyMap[r.currentLevel] || ""} · skor ${calcScorePercentage(r.score || 0)}`}
      items={items}
      backLabel="Kembali ke hasil"
      onBack={r.handleBackToResult}
    />
  );
}
