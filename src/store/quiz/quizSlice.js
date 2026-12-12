import { createSlice } from "@reduxjs/toolkit";
import { initialState } from "./quizInitial";
import { loadQuiz, loadTutorialHeading } from "./thunks/quizThunks";
import {
  getQuizHistory,
  loadProgressFromBackend,
} from "./thunks/quizCacheThunks";

const quizSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {
    tick(state) {
      if (!state.quizStarted) return;
      if (!state.quizLoaded) return;
      if (state.timeLeft <= 0) return;

      state.timeLeft -= 1;
    },

    setTime(state, action) {
      if (state.restored) return;

      state.timeLeft = action.payload;
    },

    startQuiz(state) {
      if (!state.quizLoaded) return;
      state.quizStarted = true;
    },
    resetQuiz(state) {
      state.quizStarted = false;
      state.currentQuestion = 0;
      state.timeLeft = 30;
      state.userAnswers = [];
      state.firstAnswers = {};
      state.submittedState = {};
      state.score = 0;
      state.restored = false;
    },

    invalidateQuiz() {
      return {
        ...initialState,
        isLoading: false,
      };
    },

    answerQuestion(state, action) {
      state.userAnswers[state.currentQuestion] = action.payload;
    },

    submitQuestion(state) {
      const i = state.currentQuestion;

      // Jawaban pertama dikunci untuk penilaian; "Ulangi Soal" hanya latihan.
      state.firstAnswers ??= {};
      if (!state.firstAnswers[i]) {
        state.firstAnswers[i] = [...(state.userAnswers[i] || [])];
      }

      state.submittedState[i] = true;
    },

    finalizeAnswers(state, action) {
      state.userAnswers = action.payload;
    },

    nextQuestion(state) {
      if (state.currentQuestion < state.quizData.length - 1) {
        state.currentQuestion++;
      }
    },

    setScore(state, action) {
      state.score = action.payload.score;
      state.totalQuestions = action.payload.totalQuestions;
    },

    resetQuestion(state) {
      state.userAnswers[state.currentQuestion] = [];
      delete state.submittedState[state.currentQuestion];
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(loadQuiz.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(loadQuiz.fulfilled, (state, action) => {
        const { data = {} } = action.payload || {};

        if (!data) {
          state.isLoading = false;
          state.error = "Data quiz tidak ditemukan.";
          return;
        }

        Object.assign(state, {
          isLoading: false,
          quizLoaded: true,
          tutorial: data.tutorial ?? null,
          meta: data.meta ?? {},
          quizData: data.quizData ?? [],
        });
      })

      .addCase(loadQuiz.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(loadProgressFromBackend.fulfilled, (state, action) => {
        if (!action.payload) return;

        const data = action.payload;

        Object.assign(state, {
          currentQuestion: data.currentQuestion ?? 0,
          userAnswers: data.userAnswers ?? [],
          firstAnswers: data.firstAnswers ?? {},
          submittedState: data.submittedState ?? {},
          timeLeft: data.timeLeft ?? 30,
          restored: true,
        });
      })

      .addCase(loadTutorialHeading.fulfilled, (state, action) => {
        state.tutorialHeading = action.payload;
      })

      .addCase(loadTutorialHeading.rejected, (state, action) => {
        console.warn("Failed to load heading:", action.payload);
      })

      .addCase(getQuizHistory.pending, (state) => {
        state.history.loading = true;
      })

      .addCase(getQuizHistory.fulfilled, (state, action) => {
        state.history.loading = false;
        state.history.list = action.payload;
      })

      .addCase(getQuizHistory.rejected, (state) => {
        state.history.loading = false;
      });
  },
});

export const {
  tick,
  setTime,
  startQuiz,
  resetQuiz,
  invalidateQuiz,
  answerQuestion,
  submitQuestion,
  nextQuestion,
  setScore,
  resetQuestion,
  finalizeAnswers,
} = quizSlice.actions;

export default quizSlice.reducer;
