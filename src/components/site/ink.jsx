import React, { useId } from "react";
import PropTypes from "prop-types";
import { WORDMARK } from "./wordmarkPath";

/*
  Ilustrasi tinta LearnCheck!: hanya satu warna (currentColor = ink), latar transparan, tanpa bayangan
  atau gradasi. Bahasanya: tokoh memanjang bersudut, bentuk solid lebar, garis kontur tipis, arsiran
  1px, dan bintang delapan titik berujung panjang-pendek. Semua dihasilkan dari kode, jadi tajam di
  ukuran apa pun dan mengikuti warna teks (ink pada pastel, ivory pada footer).
*/

/** Bintang delapan titik: empat ujung panjang, empat pendek, dengan lembah dangkal di antaranya. */
export const starPath = (cx, cy, r, rot = 0) => {
  const pts = [];
  for (let i = 0; i < 16; i += 1) {
    const a = rot + (i * Math.PI) / 8 - Math.PI / 2;
    const tip = i % 2 === 0;
    const len = tip ? (i % 4 === 0 ? r : r * 0.66) : r * 0.28;
    pts.push(`${(cx + Math.cos(a) * len).toFixed(1)} ${(cy + Math.sin(a) * len).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
};

const Star = ({ cx, cy, r, rot = 0 }) => <path d={starPath(cx, cy, r, rot)} />;
Star.propTypes = {
  cx: PropTypes.number.isRequired,
  cy: PropTypes.number.isRequired,
  r: PropTypes.number.isRequired,
  rot: PropTypes.number,
};

const Hatch = ({ id, gap = 5, angle = 35 }) => (
  <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
    <line x1="0" y1="0" x2="0" y2={gap} stroke="currentColor" strokeWidth="1" />
  </pattern>
);
Hatch.propTypes = { id: PropTypes.string.isRequired, gap: PropTypes.number, angle: PropTypes.number };

const LIMB = { fill: "none", stroke: "currentColor", strokeWidth: 7, strokeLinecap: "round" };

/**
 * Tokoh memanjang (tinggi 250 satuan). (x, y) = telapak kaki; `s` = skala; `flip` = cermin.
 * Pose: up (satu tangan terangkat), hold (memegang sesuatu di depan), point (menunjuk).
 */
export function Figure({ x, y, s = 1, pose = "up", flip = false, hatch }) {
  const arms = {
    up: (
      <>
        <path d="M30 58C14 82 12 106 18 128" {...LIMB} />
        <path d="M70 58C92 42 98 12 94 -16" {...LIMB} />
      </>
    ),
    hold: (
      <>
        <path d="M30 60C18 86 34 104 54 98" {...LIMB} />
        <path d="M70 60C82 86 66 104 46 98" {...LIMB} />
      </>
    ),
    point: (
      <>
        <path d="M30 58C16 84 14 108 20 130" {...LIMB} />
        <path d="M70 58C98 56 122 46 144 30" {...LIMB} />
      </>
    ),
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-50 -250)`}>
      {arms[pose]}
      <circle cx="50" cy="26" r="15" />
      <path d="M30 48H70L77 130H23Z" fill={hatch ? `url(#${hatch})` : "currentColor"} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 130H48L45 246H33ZM52 130H70L67 246H55Z" />
      <path d="M29 246H47L51 254H24ZM53 246H69L76 254H50Z" />
    </g>
  );
}
Figure.propTypes = {
  x: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
  s: PropTypes.number,
  pose: PropTypes.oneOf(["up", "hold", "point"]),
  flip: PropTypes.bool,
  hatch: PropTypes.string,
};

const base = (className, viewBox) => ({
  className,
  viewBox,
  "aria-hidden": "true",
  focusable: "false",
  fill: "currentColor",
  stroke: "none",
});

/** Pembuka: dua orang berdiri di atas buku terbuka; satu membaca, satu mengangkat bendera centang. */
export function HeroInk({ className }) {
  const h = `h${useId().replace(/:/g, "")}`;
  return (
    <svg {...base(className, "0 0 450 460")}>
      <defs>
        <Hatch id={h} />
      </defs>
      <Star cx={52} cy={70} r={20} rot={0.2} />
      <Star cx={398} cy={46} r={24} />
      <Star cx={228} cy={22} r={12} rot={0.4} />
      <Star cx={430} cy={176} r={15} rot={0.3} />
      <Star cx={20} cy={176} r={10} />
      {/* halaman kiri: solid, memberat di sudut kiri bawah */}
      <path d="M8 456V322C78 292 160 300 228 338V456Z" />
      <path d="M228 392L270 404V432L228 444Z" />
      {/* halaman kanan: kontur dan garis teks */}
      <path d="M222 456V338C290 300 372 292 442 322V456Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M300 372H400M300 392H388M300 412H404M300 432H372" />
      </g>
      <Figure x={92} y={318} s={0.86} pose="hold" hatch={h} />
      <Figure x={318} y={326} s={0.92} pose="up" flip hatch={h} />
      {/* buku di tangan pembaca */}
      <path d="M72 178H112V204H72ZM92 178V204" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      {/* bendera centang di tangan yang terangkat */}
      <path d="M278 34V150" stroke="currentColor" strokeWidth="3" />
      <path d="M278 34H374V96H278Z" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M298 68L318 84L352 48" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
HeroInk.propTypes = { className: PropTypes.string };

const TONES = {
  html: "var(--color-periwinkle)",
  css: "var(--color-salmon)",
  javascript: "var(--color-cover)",
  dom: "var(--color-pill)",
  notes: "var(--color-periwinkle)",
  review: "var(--color-cover)",
};

const SCENES = {
  html: (
    <>
      <path d="M170 74L84 146L170 218M350 74L436 146L350 218" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M284 66L236 226" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
      <Star cx={62} cy={52} r={20} />
      <Star cx={462} cy={62} r={14} rot={0.4} />
      <Star cx={260} cy={34} r={12} />
    </>
  ),
  css: (
    <>
      <rect x="120" y="44" width="280" height="206" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="120" y="44" width="280" height="206" fill="url(#vh)" />
      <rect x="164" y="86" width="192" height="122" fill="var(--color-salmon)" stroke="currentColor" strokeWidth="3" />
      <rect x="206" y="124" width="108" height="46" />
      <path d="M40 268C90 238 120 292 180 262S280 240 340 268S440 240 490 262" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <Star cx={460} cy={64} r={22} rot={0.2} />
      <Star cx={60} cy={60} r={12} />
    </>
  ),
  javascript: (
    <>
      <path d="M176 62C132 62 148 128 120 146C148 164 132 232 176 232M344 62C388 62 372 128 400 146C372 164 388 232 344 232" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M276 46L226 158H264L242 248L312 124H272Z" />
      <Star cx={64} cy={56} r={16} />
      <Star cx={460} cy={238} r={20} rot={0.3} />
      <Star cx={470} cy={52} r={10} />
    </>
  ),
  dom: (
    <>
      <g stroke="currentColor" strokeWidth="3.5" fill="none">
        <path d="M260 88L170 150M260 88L350 150M170 150L122 224M170 150L218 224M350 150L302 224M350 150L398 224" />
      </g>
      <circle cx="260" cy="76" r="22" />
      <circle cx="170" cy="150" r="17" fill="var(--color-pill)" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="350" cy="150" r="17" />
      <circle cx="122" cy="228" r="13" fill="var(--color-pill)" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="218" cy="228" r="13" />
      <circle cx="302" cy="228" r="13" fill="var(--color-pill)" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="398" cy="228" r="13" fill="url(#vh)" stroke="currentColor" strokeWidth="3.5" />
      <Star cx={60} cy={50} r={18} />
      <Star cx={462} cy={56} r={12} rot={0.4} />
    </>
  ),
  notes: (
    <>
      <g transform="rotate(-8 230 150)"><rect x="140" y="62" width="180" height="204" fill="var(--color-periwinkle)" stroke="currentColor" strokeWidth="3" /></g>
      <g transform="rotate(5 260 150)"><rect x="160" y="52" width="180" height="204" fill="var(--color-pill)" stroke="currentColor" strokeWidth="3" /></g>
      <rect x="182" y="42" width="180" height="204" fill="var(--color-cover)" stroke="currentColor" strokeWidth="3" />
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="M206 84H330M206 112H318M206 140H336M206 168H300" /></g>
      <path d="M352 196L418 130L440 152L374 218L346 226Z" />
      <Star cx={78} cy={64} r={20} rot={0.2} />
      <Star cx={468} cy={236} r={13} />
    </>
  ),
  review: (
    <>
      <path d="M150 148A110 110 0 0 1 340 82M370 146A110 110 0 0 1 180 212" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" />
      <path d="M318 40L352 84L296 96ZM202 254L168 210L224 198Z" />
      <path d="M226 148L252 174L302 116" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <Star cx={64} cy={236} r={18} />
      <Star cx={470} cy={52} r={16} rot={0.3} />
    </>
  ),
};

/** Vinyet 16:9 untuk materi: latar pastel dengan gambar tinta; pengganti foto dokumenter. */
export function Vignette({ kind, className }) {
  const k = SCENES[kind] ? kind : "notes";
  const h = "vh";
  return (
    <svg
      className={`scope-light${className ? ` ${className}` : ""}`}
      viewBox="0 0 520 293"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      fill="currentColor"
      stroke="none">
      <defs>
        <Hatch id={h} gap={6} angle={35} />
      </defs>
      <rect width="520" height="293" fill={TONES[k]} />
      {SCENES[k]}
    </svg>
  );
}
Vignette.propTypes = {
  kind: PropTypes.string,
  className: PropTypes.string,
};

export const vignetteKind = (slug = "") => {
  if (slug.includes("html")) return "html";
  if (slug.includes("css")) return "css";
  if (slug.includes("javascript") || slug === "js") return "javascript";
  if (slug.includes("dom")) return "dom";
  return "notes";
};

/** Simbol: centang tebal dengan satu percikan bintang di ujungnya. */
export function Symbol({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M3 38L15 26L26 37L46 14L58 25L26 60Z" />
      <path d={starPath(54, 12, 10, 0.2)} />
    </svg>
  );
}
Symbol.propTypes = { className: PropTypes.string };

export function Wordmark({ className, title = "LearnCheck!" }) {
  return (
    <svg className={className} viewBox={WORDMARK.viewBox} role="img" aria-label={title} fill="currentColor">
      <path d={WORDMARK.d} />
    </svg>
  );
}
Wordmark.propTypes = { className: PropTypes.string, title: PropTypes.string };
