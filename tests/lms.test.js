import test from "node:test";
import assert from "node:assert/strict";
import { lmsQuery, parseLmsParams, resolveTargetOrigin } from "../src/utils/lms.js";

const lms = { standalone: false };
const solo = { standalone: true, anonId: () => "anon-123" };

test("parseLmsParams membaca tutorial dan user (mode LMS)", () => {
  assert.deepEqual(parseLmsParams("?tutorial=35363&user=1", lms), {
    tutorialId: 35363,
    userId: 1,
    valid: true,
    embedded: false,
  });
});

test("parseLmsParams menerima slug dan UUID, menolak karakter berbahaya", () => {
  const ok = parseLmsParams("?tutorial=html-dasar&user=3f2a9c1e-7b4d-4c8a-9e21-0a1b2c3d4e5f", lms);
  assert.equal(ok.valid, true);
  assert.equal(ok.tutorialId, "html-dasar");

  assert.equal(parseLmsParams("?tutorial=../etc&user=1", lms).valid, false);
  assert.equal(parseLmsParams("?tutorial=a b&user=1", lms).valid, false);
  assert.equal(parseLmsParams("?tutorial=x&user=<script>", lms).valid, false);
  assert.equal(parseLmsParams(`?tutorial=${"a".repeat(65)}&user=1`, lms).valid, false);
});

test("parseLmsParams mode LMS menolak parameter hilang atau angka tidak positif", () => {
  assert.equal(parseLmsParams("", lms).valid, false);
  assert.equal(parseLmsParams("?tutorial=5", lms).valid, false);
  assert.equal(parseLmsParams("?tutorial=0&user=1", lms).valid, false);
  assert.equal(parseLmsParams("?tutorial=1.5&user=1", lms).valid, false);
});

test("mode mandiri: user kosong diganti ID anonim; ?uid= dari host dipakai; tanpa tutorial tetap tidak valid", () => {
  assert.equal(parseLmsParams("?tutorial=html-dasar", solo).userId, "anon-123");
  assert.equal(parseLmsParams("?tutorial=html-dasar&uid=host-777", solo).userId, "host-777");
  assert.equal(parseLmsParams("?tutorial=html-dasar&user=9&uid=host-777", solo).userId, 9);
  assert.equal(parseLmsParams("", solo).valid, false);
  assert.equal(parseLmsParams("?tutorial=a&embed=1", solo).embedded, true);
});

test("lmsQuery menyusun query string", () => {
  assert.equal(lmsQuery(3, 9), "tutorial=3&user=9");
  assert.equal(lmsQuery("html-dasar", "u-1"), "tutorial=html-dasar&user=u-1");
});

test("resolveTargetOrigin memprioritaskan env, lalu referrer", () => {
  assert.equal(resolveTargetOrigin({ lmsOrigin: "https://lms.test" }), "https://lms.test");
  assert.equal(resolveTargetOrigin({ referrer: "https://lms.test/kelas/1?x=1" }), "https://lms.test");
  assert.equal(resolveTargetOrigin({ referrer: "" }), null);
  assert.equal(resolveTargetOrigin({ referrer: "bukan-url" }), null);
  assert.equal(resolveTargetOrigin(), null);
});
