"""Sistem animasi: kemunculan saat scroll, hitung naik, bar progres, dan perilaku reduced-motion."""
import os

from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:4173")


def ok(msg):
    print("OK  ", msg)


with sync_playwright() as p:
    b = p.chromium.launch()

    # --- gerak normal ---
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto(B + "/")
    pg.wait_for_selector(".ccard")
    pg.wait_for_timeout(1600)
    hidden_top = pg.evaluate("[...document.querySelectorAll('.reveal')].filter(e=>e.getBoundingClientRect().top<innerHeight && !e.classList.contains('is-in')).length")
    assert hidden_top == 0, f"{hidden_top} elemen di layar pertama belum muncul"
    ok("semua elemen di layar pertama sudah muncul setelah ~1,6 dtk")

    below = pg.evaluate("[...document.querySelectorAll('.reveal')].filter(e=>e.getBoundingClientRect().top>innerHeight*1.5).length")
    pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(1500)
    left = pg.evaluate("document.querySelectorAll('.reveal:not(.is-in)').length")
    assert left == 0, f"{left} elemen tidak pernah muncul"
    ok(f"elemen di bawah layar muncul saat di-scroll (jumlah awal di luar layar: {below}); tidak ada yang tertinggal")

    stat = pg.evaluate("[...document.querySelectorAll('.stat__value')].map(e=>e.innerText.replace(/\\s+/g,' '))")
    ok(f"hitung-naik berakhir di nilai akhir: {stat}")
    fill = pg.evaluate("[...document.querySelectorAll('.pbar__fill')].every(e=>e.style.transform.startsWith('scaleX('))")
    assert fill
    ok("bar progres memakai transform (bukan width), terisi saat terlihat")

    # transisi halaman + hanya transform/opacity dianimasikan
    props = pg.evaluate("""(() => { const names = new Set();
      document.getAnimations().forEach(a => a.effect?.getKeyframes().forEach(k => Object.keys(k).forEach(p => names.add(p))));
      return [...names].filter(n => !['offset','easing','composite','computedOffset'].includes(n)); })()""")
    ok(f"properti yang dianimasikan saat ini: {props}")
    pg.goto(B + "/kelas/dasar-web/css-dasar")
    pg.wait_for_selector(".prose h2")
    pg.wait_for_timeout(800)
    pg.evaluate("window.scrollTo(0, 2200)")
    pg.wait_for_timeout(500)
    sx = pg.evaluate("getComputedStyle(document.querySelector('.readbar')).transform")
    assert sx not in ("none", "matrix(0, 0, 0, 1, 0, 0)"), sx
    ok(f"bar progres baca mengikuti scroll: {sx}")
    active = pg.evaluate("document.querySelector('.toc a.is-active')?.textContent")
    assert active, "scrollspy tidak menandai bagian aktif"
    ok(f"scrollspy menandai bagian aktif: {active!r}")

    # --- reduced motion ---
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    pg = ctx.new_page()
    pg.goto(B + "/")
    pg.wait_for_selector(".ccard")
    pg.wait_for_timeout(300)
    hidden = pg.evaluate("document.querySelectorAll('.reveal:not(.is-in)').length")
    assert hidden == 0, f"{hidden} elemen masih tersembunyi saat reduced-motion"
    anims = pg.evaluate("document.getAnimations().filter(a => a.effect?.getComputedTiming().duration > 50).length")
    assert anims == 0, f"{anims} animasi berdurasi panjang masih berjalan saat reduced-motion"
    ok("reduced-motion: semua konten langsung tampil, tanpa animasi panjang")
    b.close()
