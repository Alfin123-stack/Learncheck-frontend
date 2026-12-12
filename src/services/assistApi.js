import { api } from "./api";
import { loadLocalProgress } from "../store/quiz/quizUtils";

export const requestHint = async (payload) =>
  (await api.post("/quiz/hint", payload)).data;

export const requestSummary = async (payload) =>
  (await api.post("/quiz/summary", payload)).data;

export const sendReflection = async (payload) =>
  (await api.post("/quiz/reflection", payload)).data;

export const fetchInsights = async ({ userId, tutorialId }) =>
  (await api.get("/quiz/insights", { params: { userId, tutorialId } })).data
    .insights;

/**
 * Mengecek apakah ada progress tersimpan tanpa mengubah state Redux.
 * Dipakai layar awal untuk label "Lanjutkan" / "Mulai".
 */
export const peekProgress = async ({ tutorialId, userId, level }) => {
  if (loadLocalProgress(userId, tutorialId, level)) return true;

  try {
    const res = await api.get("/quiz/progress", {
      params: { tutorialId, userId, level },
    });
    return Boolean(res.data?.progress);
  } catch {
    return false;
  }
};
