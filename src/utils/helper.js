export const formatTimestamp = (ts) => {
  if (!ts) return "Waktu tidak tersedia";

  return new Date(ts).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour12: false,
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatShortTimestamp = (ts) => {
  if (!ts) return "Waktu tidak tersedia";

  return new Date(ts).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour12: false,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const calcScorePercentage = (score) =>
  score <= 1 ? Math.round(score * 100) : Math.round(score);

export const getFilteredHistory = (history, tutorialId, userId) =>
  history.filter(
    (item) =>
      String(item.tutorialId) === String(tutorialId) &&
      String(item.userId) === String(userId)
  );

export const paginate = (items, page, limit) => {
  const start = (page - 1) * limit;
  return items.slice(start, start + limit);
};

export const getTotalPages = (items, limit) => Math.ceil(items.length / limit);

export const getTimeByLevel = (level) => {
  const map = { 1: 60, 2: 75, 3: 90 };
  return map[level] ?? 30;
};

export const formatClock = (seconds) => {
  const s = Math.max(0, Number(seconds) || 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const difficultyMap = {
  1: "Mudah",
  2: "Sedang",
  3: "Sulit",
  4: "Latihan",
};

export const getDetailHistory = (history, idDetail) =>
  history.find((h) => String(h.id) === String(idDetail));
