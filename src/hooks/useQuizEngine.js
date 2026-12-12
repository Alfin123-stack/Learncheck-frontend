import { useEffect, useRef, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  answerQuestion,
  finalizeAnswers,
  invalidateQuiz,
  nextQuestion,
  resetQuestion,
  setScore,
  setTime,
  startQuiz,
  submitQuestion,
  tick,
} from "../store/quiz/quizSlice";
import { getTimeByLevel } from "../utils/helper";
import { PRACTICE_LEVEL } from "../utils/constants";
import { finalAnswersOf, scoreQuiz } from "../utils/scoring";
import { lmsQuery } from "../utils/lms";
import { deleteQuizCache } from "../store/quiz/quizUtils";
import { loadQuiz } from "../store/quiz/thunks/quizThunks";
import {
  clearBackendQuiz,
  loadProgressFromBackend,
  persistLocalProgress,
  removeLocalProgress,
  saveProgressToBackend,
  saveQuizHistory,
} from "../store/quiz/thunks/quizCacheThunks";
import { requestHint } from "../services/assistApi";
import useLmsParams from "./useLmsParams";

const AUTOSAVE_MS = 3000;

export function useQuizEngine() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const currentLevel = Number(useParams().level);
  const { tutorialId, userId } = useLmsParams();

  const timerPref = useSelector((s) => s.settings.timerEnabled !== false);
  // Latihan selalu tanpa batas waktu.
  const timerEnabled = timerPref && currentLevel !== PRACTICE_LEVEL;

  const {
    isLoading,
    quizData,
    tutorial,
    userAnswers,
    firstAnswers,
    quizStarted,
    timeLeft,
    currentQuestion,
    submittedState,
    error,
  } = useSelector((s) => s.quiz);

  const [reloadKey, setReloadKey] = useState(0);
  // Render pertama memakai state lama dari redux-persist; tahan sampai sesi dibersihkan.
  const [booted, setBooted] = useState(false);

  const ready = useRef(false);
  const finishing = useRef(false);
  const saving = useRef(false);
  const pendingSave = useRef(null);

  const ids = { tutorialId, userId, level: currentLevel };

  // Muat soal, lalu pulihkan progress SEBELUM timer dijalankan.
  useEffect(() => {
    let active = true;

    ready.current = false;
    finishing.current = false;
    pendingSave.current = null;

    (async () => {
      // Buang sisa sesi sebelumnya (mis. soal user/level lain dari redux-persist).
      dispatch(invalidateQuiz());
      setBooted(true);

      try {
        await dispatch(
          loadQuiz({ tutorialId, userId, level: currentLevel })
        ).unwrap();
      } catch (err) {
        console.warn("Load quiz failed:", err?.message || err);
        return;
      }
      if (!active) return;

      try {
        await dispatch(
          loadProgressFromBackend({ tutorialId, userId, level: currentLevel })
        ).unwrap();
      } catch {
        // tidak ada progress: mulai dari awal
      }
      if (!active) return;

      dispatch(setTime(getTimeByLevel(currentLevel)));
      dispatch(startQuiz());
      ready.current = true;
    })();

    return () => {
      active = false;
      ready.current = false;
    };
  }, [tutorialId, userId, currentLevel, reloadKey, dispatch]);

  // Timer (dapat dimatikan lewat "mode santai").
  useEffect(() => {
    if (!quizStarted || !timerEnabled) return;

    const interval = setInterval(() => dispatch(tick()), 1000);
    return () => clearInterval(interval);
  }, [quizStarted, timerEnabled, dispatch]);

  // Catat perubahan terbaru; dikirim ke backend oleh interval autosave.
  useEffect(() => {
    if (!quizStarted || !ready.current) return;

    pendingSave.current = {
      currentQuestion,
      userAnswers,
      firstAnswers,
      submittedState,
      timeLeft,
      updatedAt: new Date().toISOString(),
    };
  }, [quizStarted, currentQuestion, userAnswers, firstAnswers, submittedState, timeLeft]);

  useEffect(() => {
    if (!quizStarted) return;

    const interval = setInterval(async () => {
      if (!ready.current || !pendingSave.current || saving.current) return;

      saving.current = true;
      const snapshot = pendingSave.current;

      try {
        await dispatch(
          saveProgressToBackend({
            tutorialId,
            userId,
            level: currentLevel,
            progress: snapshot,
          })
        ).unwrap();

        if (pendingSave.current === snapshot) pendingSave.current = null;
      } catch (err) {
        console.warn("Autosave failed:", err?.message || err);
      } finally {
        saving.current = false;
      }
    }, AUTOSAVE_MS);

    return () => clearInterval(interval);
  }, [quizStarted, tutorialId, userId, currentLevel, dispatch]);

  const cleanupSession = useCallback(async () => {
    try {
      await dispatch(clearBackendQuiz({ ...ids, cache: true, progress: true })).unwrap();
    } catch (err) {
      console.warn("Clear backend quiz failed:", err?.message || err);
    }

    deleteQuizCache(userId, tutorialId, currentLevel);
    dispatch(removeLocalProgress(ids));
  }, [tutorialId, userId, currentLevel, dispatch]);

  const handleFinish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    ready.current = false;

    const answers = finalAnswersOf(quizData, userAnswers, firstAnswers);
    const result = scoreQuiz(quizData, answers);

    dispatch(finalizeAnswers(answers));
    dispatch(setScore({ score: result.percentage, totalQuestions: quizData.length }));

    let entry = null;
    try {
      entry = await dispatch(
        saveQuizHistory({
          tutorialId,
          userId,
          quizData,
          userAnswers: answers,
          score: result.percentage,
          level: currentLevel,
          totalQuestions: quizData.length,
        })
      ).unwrap();
    } catch (err) {
      console.warn("Save history failed:", err?.message || err);
    }

    // Soal dan progress dihapus agar percobaan berikutnya mendapat soal baru.
    await cleanupSession();

    const history = entry?.id ? `&history=${entry.id}` : "";
    navigate(
      `/completion/${currentLevel}?${lmsQuery(tutorialId, userId)}${history}`,
      { replace: true }
    );
  }, [
    tutorialId,
    userId,
    currentLevel,
    quizData,
    userAnswers,
    firstAnswers,
    dispatch,
    navigate,
    cleanupSession,
  ]);

  // Waktu habis (hanya bila timer aktif).
  useEffect(() => {
    if (!quizStarted || !timerEnabled || timeLeft > 0) return;
    handleFinish();
  }, [timeLeft, quizStarted, timerEnabled, handleFinish]);

  const handleAnswer = (v) => {
    dispatch(answerQuestion(v));
    dispatch(persistLocalProgress(ids));
  };

  const handleSubmit = () => {
    dispatch(submitQuestion());
    dispatch(persistLocalProgress(ids));
  };

  const handleNext = () => {
    dispatch(nextQuestion());
    dispatch(persistLocalProgress(ids));
  };

  const handleResetQuestion = () => {
    dispatch(resetQuestion());
    dispatch(persistLocalProgress(ids));
  };

  // Ganti dengan set soal baru.
  const handleRestart = useCallback(async () => {
    ready.current = false;
    await cleanupSession();
    setReloadKey((k) => k + 1);
  }, [cleanupSession]);

  // Muat ulang soal tanpa menghapus cache (untuk tombol "Coba lagi" saat gagal).
  const retryLoad = useCallback(() => setReloadKey((k) => k + 1), []);

  const handleRequestHint = (payload) => requestHint({ tutorialId, ...payload });

  return {
    quizData,
    tutorial,
    userAnswers,
    firstAnswers,
    timeLeft,
    timerEnabled,
    currentQuestion,
    submittedState,
    handleAnswer,
    handleSubmit,
    handleNext,
    handleFinish,
    handleResetQuestion,
    handleRestart,
    handleRequestHint,
    retryLoad,
    tutorialId,
    userId,
    isLoading: isLoading || !booted,
    error,
    navigate,
  };
}
