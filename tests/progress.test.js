import test from "node:test";
import assert from "node:assert/strict";
import {
  courseProgress,
  latestQuiz,
  materialState,
  overallStats,
  pickContinue,
  quizPercent,
  readRatio,
} from "../src/utils/progress.js";

const M = (slug, sectionCount = 4) => ({ slug, title: slug, sectionCount, readMinutes: 3 });
const course = { slug: "web", title: "Web", materials: [M("a"), M("b"), M("c")] };

test("readRatio: unik, dibatasi 1, nol bila tak ada bagian", () => {
  assert.equal(readRatio(["x", "y", "x"], 4), 0.5);
  assert.equal(readRatio(["a", "b", "c", "d", "e"], 4), 1);
  assert.equal(readRatio(["a"], 0), 0);
  assert.equal(readRatio(undefined, 3), 0);
});

test("materialState: selesai hanya jika semua bagian terbaca DAN kuis dikerjakan", () => {
  assert.equal(materialState({ ratio: 0 }).status, "new");
  assert.equal(materialState({ ratio: 0.5 }).status, "reading");
  assert.equal(materialState({ ratio: 0, quiz: { level: 1 } }).status, "reading");
  assert.equal(materialState({ ratio: 1 }).status, "reading");
  assert.equal(materialState({ ratio: 1, quiz: {} }).status, "done");
  assert.equal(materialState({ ratio: 0.5, quiz: {} }).score, 0.75);
});

test("latestQuiz memilih entri terbaru level 1-3 untuk materi itu", () => {
  const h = [
    { tutorialId: "a", level: 4, percentage: 100 },
    { tutorialId: "a", level: 2, percentage: 67.4 },
    { tutorialId: "b", level: 1, percentage: 10 },
  ];
  assert.equal(latestQuiz(h, "a").level, 2);
  assert.equal(quizPercent(latestQuiz(h, "a")), 67);
  assert.equal(latestQuiz(h, "z"), null);
  assert.equal(quizPercent(null), null);
  assert.equal(latestQuiz([{ tutorialId: "a", level: 4, percentage: 50 }], "a").level, 4);
});

test("courseProgress: rata-rata berbobot dan jumlah materi selesai", () => {
  const st = {
    a: materialState({ ratio: 1, quiz: {} }),
    b: materialState({ ratio: 0.5 }),
    c: materialState({ ratio: 0 }),
  };
  assert.deepEqual(courseProgress(course.materials, st), { total: 3, done: 1, percent: 42 });
  assert.deepEqual(courseProgress([], {}), { total: 0, done: 0, percent: 0 });
});

test("pickContinue: terakhir dibuka bila belum selesai, jika tidak yang belum selesai berikutnya", () => {
  const st = {
    a: materialState({ ratio: 1, quiz: {} }),
    b: materialState({ ratio: 0.25 }),
    c: materialState({ ratio: 0 }),
  };
  assert.equal(pickContinue({ courses: [course], stateBySlug: st, last: { slug: "b" } }).material.slug, "b");
  // terakhir dibuka sudah selesai -> lompat ke yang belum selesai
  assert.equal(pickContinue({ courses: [course], stateBySlug: st, last: { slug: "a" } }).material.slug, "b");
  assert.equal(pickContinue({ courses: [course], stateBySlug: {}, last: null }).reason, "next");
  const all = Object.fromEntries(["a", "b", "c"].map((k) => [k, materialState({ ratio: 1, quiz: {} })]));
  assert.equal(pickContinue({ courses: [course], stateBySlug: all }).reason, "review");
  assert.equal(pickContinue({ courses: [] }), null);
});

test("overallStats: rata-rata skor dari kuis terbaru tiap materi", () => {
  const history = [
    { tutorialId: "a", level: 1, percentage: 80 },
    { tutorialId: "a", level: 1, percentage: 20 },
    { tutorialId: "b", level: 2, percentage: 60 },
  ];
  const s = overallStats({ courses: [course], stateBySlug: {}, history, dueCount: 2 });
  assert.deepEqual(s, { done: 0, total: 3, quizzes: 3, average: 70, due: 2 });
  assert.equal(overallStats({ courses: [course] }).average, null);
});
