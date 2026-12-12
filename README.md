# LearnCheck! Frontend (DC-02)

Antarmuka **LearnCheck! – Formative Assessment Powered with AI**. Aplikasi ini dibuka dari materi di Dicoding Classroom (bisa di-embed lewat iFrame), menampilkan kuis adaptif per submodul, dan memberi umpan balik langsung.

Backend: lihat `backend-dc-02` (Express, Redis, Gemini dengan cadangan Groq).

## Desain

Sistem visual, token, ilustrasi, dan daftar penyimpangannya ada di [`DESIGN.md`](./DESIGN.md). Uji browser: [`e2e/`](./e2e/README.md).

## Mode mandiri: situs kelas mini

Secara bawaan (`VITE_CONTENT_PROVIDER=local`) aplikasi ini berdiri sendiri:

- `/` daftar kelas, `/kelas/:kelas` daftar materi dengan status kuis, `/kelas/:kelas/:materi` halaman baca + kuis di bawahnya.
- `/catatan` mengubah catatan sendiri menjadi kuis.
- Identitas = UUID acak per perangkat (localStorage). Panel **Tampilan** menyimpan tema, ukuran, jenis huruf, dan
  menampilkan *kode pemulihan* untuk memindahkan riwayat antar perangkat. Perlakukan seperti kata sandi.
- Hasil kuis memberi tombol **Baca ulang bagian ini** yang melompat ke judul terkait di halaman baca.
- Level **Latihan** muncul di layar awal bila ada konsep lemah. Setelah menjawab, ada **Tanya soal ini** dan **Laporkan soal**.
- Materi bisa dibacakan lewat suara browser (tombol hanya tampil bila ada suara Indonesia).

`VITE_CONTENT_PROVIDER=lms` mengembalikan perilaku lama (`?tutorial=&user=` dari Dicoding Classroom).

### Embed di situs lain

```html
<script src="https://DOMAIN-LEARNCHECK/embed.js" data-materi="html-dasar" async></script>
```

Opsional: `data-uid`, `data-target`, `data-transparent="true"`. Tambahkan origin situsmu ke
`frame-ancestors` pada `vercel.json` (bawaannya hanya `'self'`; untuk mode `lms`, tambahkan origin LMS).
Jalur `/embed/:materi` menampilkan kuis tanpa navigasi.

Protokol pesan v1 (semua pesan bertanda `source: "learncheck"`):

| Arah | Pesan |
|---|---|
| kuis -> host | `learncheck:ready`, `learncheck:resize {height}`, `learncheck:completed {level, percentage}`, `learncheck:goto-section {anchor}` |
| host -> kuis | `learncheck:init {uid, theme, fontSize, fontFamily}` |

Host hanya menerima pesan dari iframe-nya sendiri dan origin yang diizinkan; tinggi dibatasi 200-20.000 px;
pesan dikirim ke origin eksplisit, bukan `"*"`. Penyimpanan browser di iframe lintas-situs bisa diblokir,
karena itu `embed.js` membawa `uid` lewat URL.

## Fitur

- **3 level soal** (Mudah, Sedang, Sulit), 3 soal per percobaan, tipe `multiple_choice` dan `multiple_answer` dengan nilai parsial.
- **Feedback per opsi** setelah jawaban dikirim.
- **Hint adaptif:** tombol "Butuh petunjuk?" (maksimal 2 per soal) yang tidak membocorkan jawaban.
- **Ulangi satu soal** setelah submit (hanya untuk latihan; **skor dihitung dari jawaban pertama**), dan **Soal baru** untuk mengganti seluruh set.
- **Mode santai:** timer bisa dimatikan dari layar awal (pilihan tersimpan).
- **Hasil dan insight:** skor, konsep yang lemah, ringkasan materi sesuai permintaan, rekomendasi level berikutnya, dan self-reflection (rating 1-5).
- **Level disarankan** dan daftar konsep yang perlu diperkuat di layar awal, berdasarkan riwayat.
- **Riwayat per user** dan halaman review jawaban.
- **Autosave progress** (lokal dan server), bisa dilanjutkan setelah refresh.
- **Preferensi tampilan dari LMS:** tema, ukuran font, jenis font, lebar layout.

## Parameter LMS

Aplikasi wajib dibuka dengan query berikut (angka positif):

```
/?tutorial=35363&user=1
```

Jika parameter hilang atau tidak valid, layar penjelasan ditampilkan (tidak lagi diam-diam memakai tutorial 1 dan user 1).

### Embed iFrame

```html
<iframe src="https://<url-frontend>/?tutorial=35363&user=1" width="100%" height="800" title="LearnCheck"></iframe>
```

Saat kuis selesai, aplikasi mengirim pesan ke halaman induk:

```js
window.addEventListener("message", (e) => {
  if (e.origin !== "https://<url-frontend>") return;
  if (e.data?.source === "learncheck" && e.data.type === "learncheck:completed") {
    console.log(e.data); // { tutorialId, userId, level, percentage }
  }
});
```

Pesan hanya dikirim bila origin LMS diketahui, yaitu dari `VITE_LMS_ORIGIN` atau dari `document.referrer`. Jadi skor tidak dikirim ke origin sembarang. Frontend tidak mengirim `X-Frame-Options`, sehingga bisa di-embed. Jika ingin membatasi, tambahkan `Content-Security-Policy: frame-ancestors <origin LMS>` di `vercel.json`.

## Menjalankan

```bash
npm install
cp .env.example .env   # atur VITE_API_BASE_URL
npm run dev
npm test               # tes unit util (node:test)
npm run lint
npm run build
```

## Desain

Tampilan dirancang untuk terasa seperti bagian dari Dicoding Classroom, bukan template.

- **Warna** mengikuti panduan merek Dicoding: Indigo `#041E42` untuk aksi utama, Turquoise `#40C1AC` sebagai penanda "disarankan" (dan tombol utama pada tema gelap), Dot Blue `#276EF1` hanya untuk elemen interaktif (fokus, pilihan), latar Cloudy White `#F9F9F8`. Tidak ada gradien, efek kaca, atau cahaya.
- **Tipografi:** Bitter untuk soal dan judul (soal dibaca seperti lembar ujian), Inter untuk antarmuka. Pilihan font dari LMS tetap dihormati: `serif` dan `Open-Dyslexic` menggantikan keduanya; ukuran teks mengikuti `font-small/medium/large`.
- **Lembar jawaban:** tiap opsi punya kunci huruf. Bentuknya menandai jenis soal (lingkaran = satu jawaban, kotak = beberapa jawaban). Setelah diperiksa, hasil ditandai dengan ikon *dan* teks ("Jawabanmu benar", "Ini jawaban yang benar"), bukan hanya warna.
- **Rel progres per soal** menunjukkan status tiap soal (sedang dikerjakan, tepat, sebagian, belum tepat) di kuis, hasil, dan riwayat.
- **Tingkat kesulitan** disajikan dengan hierarki, bukan tiga kartu kembar: level yang disarankan tampil menonjol lengkap dengan alasannya.
- **Tema terang dan gelap** (kelas `.dark` dari LMS). Kontras semua pasangan warna diuji otomatis di `tests/contrast.test.js` (4.5:1 untuk teks, 3:1 untuk elemen UI).
- **Gerak seperlunya:** catatan umpan balik muncul halus, dan rel terisi berurutan di layar hasil. Semua animasi mati bila sistem meminta "kurangi gerakan".
- **Aksesibilitas:** opsi memakai `radio`/`checkbox` bawaan (keyboard dan pembaca layar bekerja tanpa ARIA tambahan), cincin fokus jelas, target sentuh minimal 44px, dialog konfirmasi memakai `<dialog>` bawaan, dan fokus dipindah ke konten saat halaman berganti.

Gaya ditulis dengan CSS biasa dan token desain (`src/styles/tokens.css`), tanpa Tailwind. Paket `tailwindcss`, `framer-motion`, `react-icons`, dan `html-to-text` tidak lagi dipakai oleh kode. Dibiarkan di `package.json` agar `package-lock.json` tetap sinkron; hapus dengan `npm uninstall` kapan pun siap.

## Struktur

```
src/
  styles/        tokens (warna, font, radius), base, components
  services/      api (axios, VITE_API_BASE_URL), assistApi (hint, ringkasan, insight, refleksi)
  hooks/         logika per layar (useQuizEngine, useQuizScreen, useCompletionScreen, ...)
  store/         Redux Toolkit: quiz (soal, progress, riwayat) dan settings
  components/
    views/       tampilan murni (menerima props, tanpa Redux/Router)
    screens/     penghubung: hook -> view
    quiz/        OptionRow, Verdict, AnswerSheet
    ui/          Button, Icon, Rail, StatePanel, ConfirmDialog
  utils/         scoring, verdict, text, lms (parameter dan postMessage), helper
tests/           node --test (skor, LMS, teks, verdict, kontras warna)
```

## Alur data singkat

1. `useQuizEngine` mengosongkan sisa sesi, memuat soal (cache lokal, cache server, lalu generate), memulihkan progress, baru menjalankan timer.
2. Jawaban disimpan ke localStorage seketika dan ke server tiap 3 detik.
3. Saat selesai, skor dihitung (`utils/scoring.js`, algoritma yang sama dengan server), riwayat disimpan (server menghitung ulang skor), lalu soal dan progress dibersihkan agar percobaan berikutnya mendapat soal baru.
4. Halaman hasil memuat insight dari server dan menghitung konsep lemah dari percobaan ini.

## Perubahan dari versi sebelumnya

- URL backend tidak lagi di-hardcode; atur lewat `VITE_API_BASE_URL`.
- Reducer tidak lagi menulis ke localStorage; efek samping dipindah ke thunk.
- Layar awal tidak lagi mengubah state kuis saat mengecek status "Lanjutkan".
- Riwayat diambil per user dari server; "Hapus riwayat" hanya menghapus milik user dan tutorial yang sedang dibuka.
- `percentage` pada riwayat tidak lagi dihitung salah di klien; server yang menetapkannya.
- Setelah selesai, "Ulangi Quiz" memberi soal baru, bukan set yang sama.
# Learncheck-frontend
