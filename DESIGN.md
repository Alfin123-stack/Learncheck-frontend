# Sistem desain LearnCheck!

Antarmuka belajar (LMS) yang tenang dan terbaca, dengan aksen editorial. Semua token ada di
`src/styles/tokens.css`; komponen tidak menulis ulang warna atau ukuran huruf.

## Dasar riset

Perbaikan ini mengikuti pola dan praktik berikut (diringkas dari sumber yang saya telusuri, bukan dikutip):

- **Pola LMS**: dasbor dengan bagian "Lanjutkan belajar", kartu kelas dengan bar progres dan tombol Lanjut/Mulai,
  halaman detail kelas terpisah dari dasbor, serta progres dan judul pelajaran yang selalu terlihat di layar belajar
  (lazarev.agency/articles/lms-ux; ringkasan pola LMS di eggradients.com/blog/lms-user-experience).
- **Tipografi**: UI interaktif 14-16px, bacaan panjang 18px dengan jeda baris 1,5-1,75 dan panjang baris
  45-75 karakter; judul rapat (jeda 1,1-1,3, tracking negatif); skala modular (Minor Third dari 16px).
  Inter 4 punya sumbu *optical size* (opsz): tanpa sumbu itu, huruf besar memakai desain teks 14px dan tampak
  longgar. Karena itu dipakai `@fontsource-variable/inter/opsz.css` dengan `font-optical-sizing: auto`
  (github.com/rsms/inter, rilis v4.0).
- **Animasi**: kemunculan sekali dengan translasi sekitar 20px, jeda antarelemen 50-100ms (total stagger dibatasi
  420ms), hanya `transform` dan `opacity`, plus perilaku `prefers-reduced-motion`
  (camoa.github.io/dev-guides/css/css-craft/entrance-animations; developer.chrome.com, panduan scroll entry/exit).
  Animasi berbasis scroll (`animation-timeline`) menjadi Baseline pada 27 Oktober 2026 (Chrome 115, Safari 26,
  Firefox 159; web.dev/blog/web-platform-10-2026), jadi dipakai untuk bar progres baca, dengan cadangan JavaScript.

## Warna

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--bg` | `#fef9f3` | Halaman (ivory hangat; tidak pernah putih murni) |
| `--surface` | `#fffdf9` | Kartu: sedikit terangkat dari halaman |
| `--sunk` | `#f3ece2` | Bidang tersunting, dasar kode, trek progres |
| `--ink` / `--ink-2` / `--ink-3` | `#1d1e21` / `#3f3f44` / `#625d56` | Teks utama, sekunder, penjelas |
| `--accent` / `--accent-ink` | `#3a52b4` / `#2f449f` | Progres, tautan, keadaan aktif (turunan periwinkle yang lebih pekat) |
| `--color-cover`, `-salmon`, `-periwinkle` | `#f9e5b1`, `#f8b7aa`, `#b0c5f3` | Panel aksen dan umpan balik |
| `--line` / `--line-strong` | `#e6dccf` / `#857d71` | Pemisah halus (dekoratif) / batas kontrol (>= 3:1) |

Umpan balik kuis: benar = periwinkle, salah = salmon, sebagian = mentega, **selalu** dengan ikon, teks, dan
bingkai ink; jawaban benar yang terlewat memakai garis putus-putus. Mode gelap membalik permukaan dan aksen;
panel pastel dan vinyet tetap bertinta gelap (`.scope-light`).

## Tipografi

| Peran | Ukuran | Bobot | Dipakai untuk |
|---|---|---|---|
| judul halaman | 36-48 | 600, tracking -0,03em | `h1`, judul layar belajar |
| judul bagian | 24-30 | 500-600 | judul blok, `h2` di dalam materi |
| judul kartu | 18-20 | 600 | kartu kelas, baris materi, opsi tingkat |
| teks bacaan | 18 / 1,75 | 400 | isi materi (maks. 68 karakter) |
| teks UI | 16 / 1,5 | 400-600 | tombol, isian, daftar |
| keterangan | 14 / 13 | 400-600 | meta, hint, catatan |

Angka (statistik, timer, skor) memakai `tabular-nums`. Judul memakai `text-wrap: balance`, paragraf `pretty`.

## Gerak

Token: `--ease-out: cubic-bezier(.22,1,.36,1)`, durasi 150 / 250 / 500 / 650ms.

| Gerak | Implementasi |
|---|---|
| Kemunculan saat scroll | `Reveal` (satu `IntersectionObserver` bersama; sekali; stagger lewat `--d`) |
| Transisi halaman | `.page-in`, 380ms, dipicu `key={pathname}` |
| Hitung naik, bar progres | `CountUp` dan `ProgressBar` (transform, bukan width) |
| Bar progres baca | `animation-timeline: scroll()`; cadangan JS untuk peramban lama |
| Daftar isi | `useScrollSpy` menandai bagian yang sedang dibaca |
| Kartu, tombol, opsi | angkat 2-4px saat hover, tekan 0,98; panah bergeser |
| Soal berikutnya | lembar soal muncul ulang (`key` per soal) |
| Memuat | skeleton bentuk, bukan tulisan "Memuat..." |

`prefers-reduced-motion`: semua konten langsung tampil tanpa gerak; bar progres baca tetap berjalan karena
fungsional.

## Struktur halaman

| Halaman | Isi |
|---|---|
| `/` Beranda | judul, kartu "Lanjutkan belajar", 4 statistik, konsep jatuh tempo, kartu kelas, ajakan catatan |
| `/kelas/:kelas` | jalur, kepala kelas, daftar materi dengan status/skor, ringkasan progres lengket |
| `/kelas/:kelas/:materi` | silabus + daftar isi lengket di kiri, teks baca, kuis (iframe), materi sebelum/berikut |
| `/catatan` | tiga langkah, formulir dengan meter karakter |
| kuis, hasil, riwayat | kartu soal, opsi, umpan balik, rel progres |
| `embed=1` | tanpa bilah dan footer; latar transparan bila diminta |

**Progres**: selesai = semua bagian materi terbaca **dan** kuis pernah dikerjakan; bobot progres 50% baca,
50% kuis (`src/utils/progress.js`, diuji). Progres baca disimpan di browser; riwayat kuis dari server.

## Ilustrasi

`src/components/site/ink.jsx`: satu warna (`currentColor`), latar transparan, tanpa gradasi. Tokoh memanjang
(`Figure`), arsiran 1px, bintang delapan titik (`starPath`). `Vignette` (16:9, per materi) mengisi kartu kelas;
`HeroInk` dipakai di kartu "Lanjutkan belajar". Wordmark adalah path vektor dari Inter Medium
(`wordmarkPath.js`; lisensi font OFL).

## Aksesibilitas

- `tests/contrast.test.js`: pasangan teks/latar >= 4,5:1 dan elemen UI >= 3:1, tema terang dan gelap.
- `e2e/a11y.py`: axe-core pada 12 layar x 2 tema: 0 pelanggaran. `e2e/motion.py`: animasi dan reduced-motion.
- Tautan "Lewati ke konten", fokus keyboard 2px, struktur heading dan landmark valid.

## Penyimpangan disengaja dari acuan Dovetail

Versi pertama mengikuti panduan editorial Dovetail secara harfiah, sehingga terasa seperti halaman *landing*
(sampul kosong, wordmark raksasa, garis ink di mana-mana, hampir tanpa gerak). Untuk platform belajar, yang
dipertahankan hanya palet, ilustrasi tinta, dan karakter tipografinya. Yang diubah: bilah aplikasi tetap 64px
(bukan wordmark raksasa), kartu dengan garis halus dan bayangan lembut (acuan: tanpa bayangan), skala huruf
14-18 untuk UI (acuan: 20), satu aksen biru-tinta, dasbor dan silabus (acuan: halaman pemasaran).
