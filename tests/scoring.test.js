import test from "node:test";
import assert from "node:assert/strict";
import { conceptStats, scoreQuestion, scoreQuiz } from "../src/utils/scoring.js";

const single = { type: "multiple_choice", correctAnswers: ["A"], concept: "Props" };
const multi = { type: "multiple_answer", correctAnswers: ["A", "B"], concept: "State" };

test("multiple_choice benar, salah, dan kosong", () => {
  assert.equal(scoreQuestion(single, ["A"]), 1);
  assert.equal(scoreQuestion(single, ["B"]), 0);
  assert.equal(scoreQuestion(single, undefined), 0);
});

test("multiple_answer memberi nilai parsial", () => {
  assert.equal(scoreQuestion(multi, ["A", "B"]), 1);
  assert.equal(scoreQuestion(multi, ["A", "C"]), 0.5);
});

test("scoreQuiz dan conceptStats konsisten", () => {
  const r = scoreQuiz([single, multi], [["A"], ["A", "C"]]);
  assert.equal(r.percentage, 75);
  assert.deepEqual(conceptStats([single, multi], [["A"], ["A", "C"]]), [
    { concept: "Props", earned: 1, total: 1 },
    { concept: "State", earned: 0.5, total: 1 },
  ]);
});

import { finalAnswersOf } from "../src/utils/scoring.js";

test("finalAnswersOf memakai jawaban pertama, lalu pilihan terakhir, lalu kosong", () => {
  const quizData = [{}, {}, {}];
  const userAnswers = [["B"], ["C"], undefined];
  const firstAnswers = { 0: ["A"] };
  assert.deepEqual(finalAnswersOf(quizData, userAnswers, firstAnswers), [["A"], ["C"], []]);
  assert.deepEqual(finalAnswersOf(quizData, [], undefined), [[], [], []]);
});
