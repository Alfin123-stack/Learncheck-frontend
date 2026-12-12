import test from "node:test";
import assert from "node:assert/strict";
import { bandSentence, optionResult, verdictOf } from "../src/utils/verdict.js";

test("verdictOf memetakan nilai soal ke status", () => {
  assert.equal(verdictOf(1), "ok");
  assert.equal(verdictOf(0.5), "mid");
  assert.equal(verdictOf(0), "bad");
});

test("optionResult menandai opsi setelah soal dikunci", () => {
  assert.equal(optionResult(true, true), "ok");
  assert.equal(optionResult(true, false), "bad");
  assert.equal(optionResult(false, true), "missed");
  assert.equal(optionResult(false, false), null);
});

test("bandSentence berbeda untuk tiga rentang skor", () => {
  const set = new Set([bandSentence(90), bandSentence(70), bandSentence(10)]);
  assert.equal(set.size, 3);
});
