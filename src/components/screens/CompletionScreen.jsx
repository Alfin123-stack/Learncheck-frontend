import React from "react";
import CompletionView from "../views/CompletionView";
import useCompletionScreen from "../../hooks/useCompletionScreen";
import { difficultyMap } from "../../utils/helper";
import { bandSentence } from "../../utils/verdict";
import useRereadLinks from "../../hooks/useRereadLinks";

export default function CompletionScreen() {
  const c = useCompletionScreen();
  const { weak, reread } = useRereadLinks(c.tutorialId, c.weakConcepts);

  const rec = c.insights?.recommendedLevel;
  const recommended = rec
    ? { level: rec.level, name: difficultyMap[rec.level], reason: rec.reason }
    : null;

  return (
    <CompletionView
      levelName={difficultyMap[c.levelNum] || ""}
      currentLevel={c.levelNum}
      percentage={c.percentage}
      sentence={bandSentence(c.percentage)}
      rows={c.results}
      weak={weak}
      onReread={reread}
      summary={c.summary}
      recommended={recommended}
      rating={c.rating}
      savingRating={c.savingRating}
      onSummary={c.loadSummary}
      onGoRecommended={() => rec && c.goToLevel(rec.level)}
      onReview={c.goReview}
      onRetry={() => c.goToLevel(c.levelNum)}
      onHome={c.goHome}
      onRate={c.handleRate}
    />
  );
}
