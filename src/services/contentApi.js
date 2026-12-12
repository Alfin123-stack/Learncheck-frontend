import { api } from "./api";

export const fetchCourses = async () => (await api.get("/courses")).data.courses;
export const fetchCourse = async (slug) => (await api.get(`/courses/${slug}`)).data.course;
export const fetchMaterial = async (slug) => (await api.get(`/materials/${slug}`)).data.material;

export const createNotes = async ({ userId, title, text }) =>
  (await api.post("/materials/custom", { userId, title, text })).data;

export const fetchDue = async (userId) => (await api.get("/review/due", { params: { userId } })).data;

export const fetchAllHistory = async (userId) => {
  const list = (await api.get("/quiz/history", { params: { userId } })).data.history;
  return Array.isArray(list) ? list : [];
};

export const askQuestion = async (payload) => (await api.post("/quiz/ask", payload)).data;
export const reportQuestion = async (payload) => (await api.post("/quiz/report", payload)).data;
