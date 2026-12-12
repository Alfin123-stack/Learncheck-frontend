import React from "react";
import StartView from "../views/StartView";
import { useStartScreen } from "../../hooks/useStartScreen";
import { levels, PRACTICE_LEVEL } from "../../utils/constants";

export default function StartScreen() {
  const {
    heading,
    levelStatus,
    timerEnabled,
    setTimerEnabled,
    recommended,
    weakConcepts,
    handleStart,
    goToHistory,
  } = useStartScreen();

  const items = levels.map((lvl) => ({
    ...lvl,
    status: levelStatus[lvl.level] || "Mulai",
    recommended: recommended?.level === lvl.level,
    reason: recommended?.level === lvl.level ? recommended.reason : "",
  }));

  return (
    <StartView
      title={heading || "Cek pemahamanmu"}
      levels={items}
      relaxed={!timerEnabled}
      weakConcepts={weakConcepts.map((c) => c.concept)}
      practice={
        weakConcepts.length
          ? { level: PRACTICE_LEVEL, concepts: weakConcepts.slice(0, 3).map((c) => c.concept) }
          : null
      }
      onStart={handleStart}
      onToggleRelaxed={(relaxed) => setTimerEnabled(!relaxed)}
      onHistory={goToHistory}
    />
  );
}
