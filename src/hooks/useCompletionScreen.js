import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { calcScorePercentage } from "../utils/helper";
import { selectScore } from "../store/quiz/quizSelector";
import { conceptStats, scoreQuestion } from "../utils/scoring";
import { toPlainText } from "../utils/text";
import { verdictOf } from "../utils/verdict";
import { lmsQuery, notifyParent } from "../utils/lms";
import {
  fetchInsights,
  requestSummary,
  sendReflection,
} from "../services/assistApi";
import useLmsParams from "./useLmsParams";

const WEAK_BELOW = 0.6;

export default function useCompletionScreen() {
  const { level } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { tutorialId, userId } = useLmsParams();

  const levelNum = Number(level || 1);
  const historyId = useMemo(() => new URLSearchParams(search).get("history"), [search]);

  const { score = 0 } = useSelector((state) => selectScore(state, tutorialId));
  const { quizData, userAnswers } = useSelector((state) => state.quiz);

  const percentage = calcScorePercentage(score);

  // Konsep yang lemah pada percobaan ini.
  const weakConcepts = useMemo(
    () =>
      conceptStats(quizData, userAnswers)
        .filter((c) => c.total && c.earned / c.total < WEAK_BELOW)
        .map((c) => ({ concept: c.concept, percent: Math.round((c.earned / c.total) * 100) })),
    [quizData, userAnswers]
  );

  const results = useMemo(
    () =>
      (quizData || []).map((q, i) => ({
        concept: q.concept || "Umum",
        question: toPlainText(q.question),
        verdict: verdictOf(scoreQuestion(q, userAnswers?.[i] || [])),
      })),
    [quizData, userAnswers]
  );

  const [insights, setInsights] = useState(null);
  const [rating, setRating] = useState(null);
  const [savingRating, setSavingRating] = useState(false);
  const [summary, setSummary] = useState({ loading: false, data: null, error: "" });

  useEffect(() => {
    let active = true;

    fetchInsights({ userId, tutorialId })
      .then((data) => active && setInsights(data))
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [userId, tutorialId]);

  useEffect(() => {
    notifyParent("learncheck:completed", {
      tutorialId,
      userId,
      level: levelNum,
      percentage,
    });
  }, [tutorialId, userId, levelNum, percentage]);

  const handleRate = useCallback(
    async (value) => {
      setSavingRating(true);
      setRating(value);
      try {
        await sendReflection({
          tutorialId,
          userId,
          level: levelNum,
          rating: value,
          ...(historyId ? { historyId } : {}),
        });
      } catch (err) {
        console.warn("Save reflection failed:", err?.message || err);
      } finally {
        setSavingRating(false);
      }
    },
    [tutorialId, userId, levelNum, historyId]
  );

  const loadSummary = useCallback(async () => {
    setSummary({ loading: true, data: null, error: "" });
    try {
      const data = await requestSummary({
        tutorialId,
        concepts: weakConcepts.map((c) => c.concept.slice(0, 200)).slice(0, 5),
      });
      setSummary({ loading: false, data, error: "" });
    } catch {
      setSummary({
        loading: false,
        data: null,
        error: "Ringkasan belum bisa dimuat. Coba lagi.",
      });
    }
  }, [tutorialId, weakConcepts]);

  const goToLevel = (target) =>
    navigate(`/quiz/${target}?${lmsQuery(tutorialId, userId)}`, { replace: true });

  const goReview = () =>
    navigate(`/review/${levelNum}?${lmsQuery(tutorialId, userId)}`);
  const goHome = () => navigate(`/?${lmsQuery(tutorialId, userId)}`);

  return {
    results,
    goReview,
    goHome,
    levelNum,
    tutorialId,
    user: userId,
    score,
    percentage,
    weakConcepts,
    insights,
    rating,
    savingRating,
    handleRate,
    summary,
    loadSummary,
    goToLevel,
  };
}
