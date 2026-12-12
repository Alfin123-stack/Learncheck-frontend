import test from "node:test";
import assert from "node:assert/strict";
import { toPlainText } from "../src/utils/text.js";

test("toPlainText membuang tag, skrip, dan mendekode entitas", () => {
  assert.equal(toPlainText("<p>Props &amp; <b>State</b></p><script>x()</script>"), "Props & State");
  assert.equal(toPlainText("a<br>b  \n c"), "a b c");
});

test("toPlainText aman untuk nilai kosong", () => {
  assert.equal(toPlainText(null), "");
  assert.equal(toPlainText(undefined), "");
  assert.equal(toPlainText(42), "42");
});
