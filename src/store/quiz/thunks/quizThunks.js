import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, toApiError } from "../../../services/api";
import { saveQuizCache, normalizeQuiz, loadQuizCache } from "../quizUtils";
import { saveQuizCacheToBackend } from "./quizCacheThunks";

export const loadTutorialHeading = createAsyncThunk(
  "quiz/loadTutorialHeading",
  async ({ tutorialId }, { rejectWithValue }) => {
    try {
      const res = await api.get("/tutorial/heading", { params: { tutorialId } });

      if (!res?.data?.success) {
        throw new Error("Failed to fetch tutorial heading.");
      }

      return res.data.heading;
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to load tutorial heading."));
    }
  }
);

const isValidQuiz = (q) => q && Array.isArray(q.quizData) && q.quizData.length > 0;

export const loadQuiz = createAsyncThunk(
  "quiz/loadQuiz",
  async ({ tutorialId, userId, level }, { rejectWithValue, dispatch }) => {
    try {
      // ID boleh angka atau teks aman (slug materi, UUID pengguna).
      const tID = tutorialId;
      const uID = userId;
      const lvl = Number(level);

      if (!tID || !uID || ![1, 2, 3, 4].includes(lvl)) {
        throw new Error("Invalid parameters.");
      }

      const wrap = (data, fromLocal = false, fromBackend = false) => ({
        tutorialId: tID,
        fromLocal,
        fromBackend,
        data,
      });

      const local = loadQuizCache(uID, tID, lvl);
      if (isValidQuiz(local)) return wrap(local, true);

      try {
        const res = await api.get("/quiz/cache", {
          params: { tutorialId: tID, userId: uID, level: lvl },
        });

        const qc = res?.data?.quizCache;

        if (res?.data?.success && qc) {
          const cached = {
            tutorial: qc.tutorial,
            meta: qc.meta,
            quizData: normalizeQuiz(qc.quizData),
          };

          if (isValidQuiz(cached)) {
            saveQuizCache(uID, tID, lvl, cached);
            return wrap(cached, false, true);
          }
        }
      } catch (err) {
        console.warn("Failed to load quiz cache from backend.", err.message);
      }

      const gen = await api.post("/quiz/generate", {
        tutorialId: tID,
        userId: uID,
        level: lvl,
      });

      if (!gen?.data?.success || !Array.isArray(gen.data.quiz)) {
        throw new Error("Failed to generate quiz.");
      }

      const normalized = {
        tutorial: gen.data.tutorial,
        meta: gen.data.meta,
        quizData: normalizeQuiz(gen.data.quiz),
      };

      if (!isValidQuiz(normalized)) {
        throw new Error("Generated quiz is empty.");
      }

      saveQuizCache(uID, tID, lvl, normalized);

      dispatch(
        saveQuizCacheToBackend({
          tutorialId: tID,
          userId: uID,
          level: lvl,
          quiz: normalized,
        })
      );

      return wrap(normalized);
    } catch (err) {
      return rejectWithValue(toApiError(err, "Failed to load quiz."));
    }
  }
);
