import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, toApiError } from "../../../services/api";
import {
  clearHistory,
  deleteLocalProgress,
  loadHistory,
  loadLocalProgress,
  saveHistoryCache,
  saveLocalProgress,
} from "../quizUtils";

export const saveQuizCacheToBackend = createAsyncThunk(
  "quiz/saveBackendQuizCache",
  async ({ tutorialId, userId, level, quiz }, { rejectWithValue }) => {
    try {
      if (!quiz || !Array.isArray(quiz.quizData) || quiz.quizData.length === 0) {
        return rejectWithValue({ message: "Invalid quiz cache. Nothing was saved." });
      }

      const res = await api.post("/quiz/cache", { tutorialId, userId, level, quiz });

      if (!res?.data?.success) {
        throw new Error("Failed to save quiz cache to the server.");
      }

      return res.data;
    } catch (err) {
      return rejectWithValue(toApiError(err, "An unexpected error occurred."));
    }
  }
);

export const loadProgressFromBackend = createAsyncThunk(
  "quiz/loadBackendProgress",
  async ({ tutorialId, userId, level }, { rejectWithValue }) => {
    const local = loadLocalProgress(userId, tutorialId, level);

    try {
      const res = await api.get("/quiz/progress", {
        params: { tutorialId, userId, level },
      });

      const data = res?.data?.progress ?? null;

      if (!data) {
        if (local) deleteLocalProgress(userId, tutorialId, level);
        return null;
      }

      saveLocalProgress(userId, tutorialId, level, data);
      return data;
    } catch (err) {
      // Backend tidak terjangkau: pakai salinan lokal bila ada.
      if (local) return local;
      return rejectWithValue(toApiError(err, "Failed to load quiz progress from server."));
    }
  }
);

export const saveProgressToBackend = createAsyncThunk(
  "quiz/saveBackendProgress",
  async ({ tutorialId, userId, level, progress }, { rejectWithValue }) => {
    try {
      if (!progress || typeof progress !== "object") {
        return rejectWithValue({ message: "Invalid progress data." });
      }

      saveLocalProgress(userId, tutorialId, level, progress);

      const res = await api.post("/quiz/progress", {
        tutorialId,
        userId,
        level,
        progress,
      });

      return res.data;
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to save quiz progress."));
    }
  }
);

export const clearBackendQuiz = createAsyncThunk(
  "quiz/clearBackend",
  async (
    { tutorialId, userId, level, cache = true, progress = true },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.delete("/quiz/clear", {
        params: { tutorialId, userId, level, cache, progress },
      });

      return res.data;
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to clear quiz data."));
    }
  }
);

export const saveQuizHistory = createAsyncThunk(
  "quizHistory/save",
  async (
    { tutorialId, userId, quizData, userAnswers, score, totalQuestions, level },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post("/quiz/history", {
        id: Date.now(),
        tutorialId,
        userId,
        level,
        quizData,
        userAnswers,
        score,
        totalQuestions,
        timestamp: new Date().toISOString(),
      });

      return res.data.entry;
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to save quiz history."));
    }
  }
);

export const clearQuizHistory = createAsyncThunk(
  "quizHistory/clear",
  async ({ userId, tutorialId }, { rejectWithValue }) => {
    try {
      await api.delete("/quiz/history/clear", { params: { userId, tutorialId } });
      clearHistory(userId, tutorialId);
      return true;
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to clear quiz history."));
    }
  }
);

export const getQuizHistory = createAsyncThunk(
  "quizHistory/get",
  async ({ userId, tutorialId }, { rejectWithValue }) => {
    try {
      const res = await api.get("/quiz/history", { params: { userId, tutorialId } });
      const list = Array.isArray(res.data.history) ? res.data.history : [];

      saveHistoryCache(userId, tutorialId, list);
      return list;
    } catch (err) {
      const local = loadHistory(userId, tutorialId);
      if (local.length) return local;

      return rejectWithValue(toApiError(err, "Failed to fetch quiz history."));
    }
  }
);

// Efek samping ke localStorage ada di thunk, bukan di reducer.
export const persistLocalProgress =
  ({ tutorialId, userId, level }) =>
  (dispatch, getState) => {
    const { currentQuestion, userAnswers, firstAnswers, submittedState, timeLeft } =
      getState().quiz;

    saveLocalProgress(userId, tutorialId, level, {
      currentQuestion,
      userAnswers,
      firstAnswers,
      submittedState,
      timeLeft,
    });
  };

export const removeLocalProgress =
  ({ tutorialId, userId, level }) =>
  () =>
    deleteLocalProgress(userId, tutorialId, level);
