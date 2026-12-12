import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { loadTutorialHeading } from "../store/quiz/thunks/quizThunks";
import { updateSettings } from "../store/settings/settingsSlice";
import { fetchInsights, peekProgress } from "../services/assistApi";
import { lmsQuery } from "../utils/lms";
import useLmsParams from "./useLmsParams";

export function useStartScreen() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mounted = useRef(true);

  const { tutorialId, userId } = useLmsParams();
  const heading = useSelector((state) => state.quiz.tutorialHeading);
  const timerEnabled = useSelector((state) => state.settings.timerEnabled !== false);

  useEffect(() => {
    if (tutorialId) dispatch(loadTutorialHeading({ tutorialId }));
  }, [tutorialId, dispatch]);

  const [insights, setInsights] = useState(null);

  useEffect(() => {
    let active = true;

    fetchInsights({ userId, tutorialId })
      .then((data) => active && setInsights(data))
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [userId, tutorialId]);

  const [levelStatus, setLevelStatus] = useState({});
  const [loadingStatus, setLoadingStatus] = useState(true);

  const fetchProgressAll = useCallback(async () => {
    setLoadingStatus(true);

    const results = await Promise.all(
      [1, 2, 3].map(async (level) => ({
        level,
        hasProgress: await peekProgress({ tutorialId, userId, level }),
      }))
    );

    if (!mounted.current) return;

    const status = {};
    results.forEach((r) => {
      status[r.level] = r.hasProgress ? "Lanjutkan" : "Mulai";
    });

    setLevelStatus(status);
    setLoadingStatus(false);
  }, [tutorialId, userId]);

  useEffect(() => {
    mounted.current = true;
    fetchProgressAll();
    return () => {
      mounted.current = false;
    };
  }, [fetchProgressAll]);

  const handleStart = (level) =>
    navigate(`/quiz/${level}?${lmsQuery(tutorialId, userId)}`);

  const goToHistory = () => navigate(`/history/?${lmsQuery(tutorialId, userId)}`);

  const setTimerEnabled = (value) => dispatch(updateSettings({ timerEnabled: value }));

  return {
    heading,
    tutorialId,
    userId,
    loadingStatus,
    levelStatus,
    timerEnabled,
    setTimerEnabled,
    recommended: insights?.recommendedLevel
      ? { level: insights.recommendedLevel.level, reason: insights.recommendedLevel.reason }
      : null,
    weakConcepts: insights?.weakConcepts || [],
    handleStart,
    goToHistory,
  };
}
