import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAllHistory, fetchCourses, fetchDue } from "../services/contentApi";
import { getAnonId } from "../utils/identity";
import {
  LAST_KEY,
  courseProgress,
  latestQuiz,
  materialState,
  overallStats,
  pickContinue,
  readKey,
  readRatio,
} from "../utils/progress";

const loadRead = (slug) => {
  try {
    const list = JSON.parse(localStorage.getItem(readKey(slug)) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const loadLast = () => {
  try {
    return JSON.parse(localStorage.getItem(LAST_KEY) || "null");
  } catch {
    return null;
  }
};

export const rememberVisit = (course, slug) => {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ course, slug, at: Date.now() }));
  } catch {
    /* penyimpanan diblokir: abaikan */
  }
};

/** Kelas + riwayat + jadwal ulang, digabung dengan progres baca lokal. */
export default function useLearning() {
  const userId = getAnonId();
  const [data, setData] = useState({ courses: null, history: [], due: [], error: "" });

  const load = useCallback(() => {
    let active = true;
    Promise.allSettled([fetchCourses(), fetchAllHistory(userId), fetchDue(userId)]).then(([c, h, d]) => {
      if (!active) return;
      setData({
        courses: c.status === "fulfilled" ? c.value : null,
        history: h.status === "fulfilled" ? h.value : [],
        due: d.status === "fulfilled" ? d.value.due || [] : [],
        error: c.status === "rejected" ? "Daftar kelas belum bisa dimuat. Coba lagi sebentar." : "",
      });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => load(), [load]);

  const derived = useMemo(() => {
    const { courses, history, due } = data;
    if (!courses) return { stateBySlug: {}, courseStats: {}, stats: null, next: null };

    const stateBySlug = {};
    for (const c of courses) {
      for (const m of c.materials) {
        stateBySlug[m.slug] = {
          ...materialState({
            ratio: readRatio(loadRead(m.slug), m.sectionCount),
            quiz: latestQuiz(history, m.slug),
          }),
          quiz: latestQuiz(history, m.slug),
        };
      }
    }
    const courseStats = Object.fromEntries(courses.map((c) => [c.slug, courseProgress(c.materials, stateBySlug)]));
    return {
      stateBySlug,
      courseStats,
      stats: overallStats({ courses, stateBySlug, history, dueCount: due.length }),
      next: pickContinue({ courses, stateBySlug, last: loadLast() }),
    };
  }, [data]);

  return { userId, ...data, ...derived, loading: data.courses === null && !data.error, reload: load };
}
