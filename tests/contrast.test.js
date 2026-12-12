import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

// Memecah CSS menjadi { selektor -> variabel berwarna heksadesimal }.
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => ({
  selectors: sel.split(",").map((s) => s.trim()),
  vars: Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]])),
}));
const pick = (pred) =>
  rules.filter((r) => r.selectors.some(pred)).reduce((acc, r) => ({ ...acc, ...r.vars }), {});

// Tema terang = blok ":root" pertama (juga dipakai .scope-light untuk sampul pastel di mode gelap).
const light = pick((s) => s === ":root");
const dark = { ...light, ...pick((s) => s === ".dark") };
const scopeLight = pick((s) => s === ".dark .scope-light");

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = [
  ["ink", "bg"], ["ink", "surface"], ["ink", "sunk"],
  ["ink-2", "bg"], ["ink-2", "surface"], ["ink-2", "sunk"],
  ["ink-3", "bg"], ["ink-3", "surface"], ["ink-3", "sunk"],
  ["accent-ink", "bg"], ["accent-ink", "surface"], ["accent-ink", "accent-bg"], ["accent-ink", "sunk"],
  ["on-accent", "accent"],
  ["ok-ink", "ok-bg"], ["bad-ink", "bad-bg"], ["mid-ink", "mid-bg"],
  ["ink", "ok-bg"], ["ink", "bad-bg"], ["ink", "mid-bg"], ["ink-2", "ok-bg"], ["ink-2", "bad-bg"], ["ink-2", "mid-bg"],
  ["btn-ink", "btn-bg"], ["btn-ink-hover", "btn-bg"],
  ["rec-ink", "rec-bg"], ["rec-ink-2", "rec-bg"],
];
const UI = [
  ["line-strong", "bg"], ["line-strong", "surface"], ["ink", "bg"], ["ink", "ok-bg"], ["ink", "bad-bg"], ["ink", "mid-bg"],
  ["accent", "bg"], ["accent", "surface"], ["focus", "bg"], ["focus", "surface"], ["focus", "sunk"],
];

for (const [name, theme] of [["terang", light], ["gelap", dark]]) {
  test(`kontras teks memenuhi 4.5:1 (tema ${name})`, () => {
    for (const [fg, bg] of TEXT) {
      assert.ok(theme[fg] && theme[bg], `token hilang: ${fg} / ${bg}`);
      const r = ratio(theme[fg], theme[bg]);
      assert.ok(r >= 4.5, `${fg} di atas ${bg} hanya ${r.toFixed(2)}:1`);
    }
  });

  test(`kontras elemen UI memenuhi 3:1 (tema ${name})`, () => {
    for (const [fg, bg] of UI) {
      const r = ratio(theme[fg], theme[bg]);
      assert.ok(r >= 3, `${fg} di atas ${bg} hanya ${r.toFixed(2)}:1`);
    }
  });
}

// Sampul dan band pastel selalu memakai token terang, bahkan di mode gelap (teks ink di atas pastel).
test("panel pastel: ink dan ink-2 terbaca di semua warna; ink-3 di mentega, ivory, dan cream", () => {
  for (const cover of ["color-cover", "color-salmon", "color-periwinkle", "color-pill", "color-canvas"]) {
    for (const fg of ["ink", "ink-2"]) {
      const r = ratio(light[fg], light[cover]);
      assert.ok(r >= 4.5, `${fg} di atas ${cover} hanya ${r.toFixed(2)}:1`);
    }
  }
  for (const cover of ["color-cover", "color-pill", "color-canvas"]) {
    const r = ratio(light["ink-3"], light[cover]);
    assert.ok(r >= 4.5, `ink-3 di atas ${cover} hanya ${r.toFixed(2)}:1`);
  }
});

test("mode gelap: .scope-light mengembalikan token terang untuk sampul", () => {
  // .dark .scope-light tidak berisi warna sendiri; ia berbagi blok dengan :root, jadi harus ada di selektornya.
  const sharesRoot = rules.some(
    (r) => r.selectors.includes(":root") && r.selectors.includes(".dark .scope-light") && r.selectors.includes(".scope-light")
  );
  assert.ok(sharesRoot, "':root', '.scope-light', '.dark .scope-light' harus berbagi satu blok token");
  assert.deepEqual(scopeLight, pick((s) => s === ".scope-light"));
  assert.equal(scopeLight.ink, "#1d1e21");
  assert.equal(scopeLight.bg, "#fef9f3");
  assert.equal(scopeLight.surface, "#fffdf9");
});

test("palet merek tidak memakai putih murni", () => {
  for (const key of ["bg", "paper", "color-canvas"]) {
    assert.notEqual(light[key].toLowerCase(), "#ffffff", key);
  }
});

test("umpan balik tidak bergantung pada warna: batas dan ikon memakai ink, bukan hanya tint", () => {
  // Tint pastel (benar/salah/sebagian) harus dapat dibedakan dari latar halaman, dan bingkai ink menjadi pembatasnya.
  assert.ok(ratio(light.ink, light["ok-bg"]) >= 3);
  assert.ok(ratio(light.ink, light["bad-bg"]) >= 3);
  assert.notEqual(light["ok-bg"], light["bad-bg"]);
});
