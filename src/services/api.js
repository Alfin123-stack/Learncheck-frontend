import axios from "axios";

// Saat pengembangan, bawaannya backend lokal. Untuk produksi, set VITE_API_BASE_URL ke backend-mu
// (deployment lama masih memakai mode LMS dan tidak punya endpoint kelas).
const DEFAULT_API = import.meta.env?.DEV
  ? "http://localhost:3000/api"
  : "https://backend-dc-02.vercel.app/api";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API
).replace(/\/$/, "");

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000,
});

export const toApiError = (err, fallback = "Terjadi kesalahan.") =>
  err?.response?.data || { message: err?.message || fallback };
