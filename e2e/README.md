# Uji browser (Playwright, Python)

Menguji tampilan dan alur sungguhan di Chromium, tanpa kunci API: backend dijalankan dengan Redis dan "AI" tiruan.

```bash
# 1. backend tiruan (di folder backend-dc-02)
PORT=3999 npm run dev:fake

# 2. frontend hasil build (di folder ini)
VITE_API_BASE_URL=http://localhost:3999/api npx vite build && npx vite preview --port 4173

# 3. uji (pip install playwright && playwright install chromium)
python3 e2e/flow.py     # alur penuh: iframe, soal berkode, Tanya AI, laporan, baca ulang, latihan, tema, catatan
python3 e2e/a11y.py     # axe-core pada semua layar utama, tema terang dan gelap (butuh devDependency axe-core)
python3 e2e/motion.py   # animasi: kemunculan saat scroll, hitung naik, bar progres baca, scrollspy, reduced-motion
```

Variabel opsional: `BASE` (bawaan `http://localhost:4173`) dan `AXE` (jalur `axe.min.js`).

Catatan: server tiruan menyimpan status di memori (bank soal, riwayat). Jalankan `flow.py` pada server yang baru
dinyalakan; pada server yang sudah dipakai, soal dari bank tidak selalu memuat blok kode sehingga langkah itu bisa gagal.
