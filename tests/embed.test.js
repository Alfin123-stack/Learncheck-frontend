import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_HEIGHT,
  MIN_HEIGHT,
  acceptMessage,
  clampHeight,
  parseInit,
  sanitizeAnchor,
} from "../src/utils/embedProtocol.js";
import { splitInlineCode } from "../src/utils/inlineCode.js";
import { toPlainText } from "../src/utils/text.js";
import { getAnonId, isSafeId, restoreAnonId } from "../src/utils/identity.js";

test("clampHeight membatasi tinggi dan menolak bukan angka", () => {
  assert.equal(clampHeight(600.4), 600);
  assert.equal(clampHeight(-5), MIN_HEIGHT);
  assert.equal(clampHeight(1e9), MAX_HEIGHT);
  assert.equal(clampHeight("abc"), null);
  assert.equal(clampHeight(Infinity), null);
});

test("sanitizeAnchor hanya menerima huruf kecil, angka, dan minus", () => {
  assert.equal(sanitizeAnchor("box-model"), "box-model");
  assert.equal(sanitizeAnchor("<img onerror=1>"), null);
  assert.equal(sanitizeAnchor("A"), null);
  assert.equal(sanitizeAnchor(5), null);
});

test("acceptMessage mengabaikan sumber, origin, dan format yang salah", () => {
  const win = {};
  const good = { source: win, origin: "https://app.test", data: { source: "learncheck", type: "learncheck:ready" } };
  const opts = { expectedSource: win, allowedOrigins: ["https://app.test"] };

  assert.equal(acceptMessage({ event: good, ...opts }).type, "learncheck:ready");
  assert.equal(acceptMessage({ event: { ...good, source: {} }, ...opts }), null);
  assert.equal(acceptMessage({ event: { ...good, origin: "https://evil.test" }, ...opts }), null);
  assert.equal(acceptMessage({ event: { ...good, data: { source: "lain", type: "x" } }, ...opts }), null);
  assert.equal(acceptMessage({ event: { ...good, data: "teks" }, ...opts }), null);
  assert.equal(acceptMessage({ event: good, expectedSource: undefined, allowedOrigins: opts.allowedOrigins }), null);
});

test("parseInit hanya meneruskan nilai tampilan yang dikenal", () => {
  assert.deepEqual(parseInit({ theme: "dark", fontSize: "huge", fontFamily: "serif", x: 1 }), {
    theme: "dark",
    fontFamily: "serif",
  });
  assert.deepEqual(parseInit(null), {});
});

test("splitInlineCode memisahkan kode inline dan menjaga backtick yang tidak berpasangan", () => {
  assert.deepEqual(splitInlineCode("Pakai `<p>` untuk paragraf"), [
    { type: "text", value: "Pakai " },
    { type: "code", value: "<p>" },
    { type: "text", value: " untuk paragraf" },
  ]);
  assert.deepEqual(splitInlineCode("satu ` saja"), [{ type: "text", value: "satu ` saja" }]);
});

test("toPlainText membuang HTML tetapi mempertahankan tag di dalam kode inline", () => {
  assert.equal(toPlainText("Elemen <b>`<p>`</b> itu apa?"), "Elemen `<p>` itu apa?");
  assert.equal(toPlainText("<script>x()</script>Halo &amp; dunia"), "Halo & dunia");
  assert.equal(toPlainText(null), "");
});

test("ID anonim: aman dan konsisten, kode pemulihan divalidasi", () => {
  const id = getAnonId();
  assert.ok(isSafeId(id));
  assert.equal(getAnonId(), id);
  assert.equal(restoreAnonId("bukan id aman!"), false);
});
