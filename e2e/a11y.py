"""axe-core pada semua layar utama (tema terang dan gelap). Lihat e2e/README.md."""
import os
import re

from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:4173")
AXE = os.environ.get("AXE", "node_modules/axe-core/axe.min.js")
TOTAL = 0
BAD = 0


def run(pg, label):
    global TOTAL, BAD
    # Tunggu animasi kemunculan selesai: axe menghitung kontras dari opasitas saat itu.
    pg.wait_for_timeout(1300)
    pg.add_script_tag(path=AXE)
    res = pg.evaluate(
        """async () => {
          const r = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']}});
          return r.violations.map(v => ({id: v.id, impact: v.impact, n: v.nodes.length, help: v.help,
            ex: v.nodes.slice(0, 2).map(n => n.target.join(' '))}));
        }"""
    )
    TOTAL += 1
    BAD += len(res)
    print(f"{'OK  ' if not res else 'GALAT'} {label}: {len(res)} jenis pelanggaran")
    for v in res:
        print("      ", v["impact"], v["id"], v["n"], "|", v["help"], v["ex"])


def answer_all(pg):
    for i in range(3):
        if i > 0:
            pg.locator("label.opt__row").nth(1).click()
            pg.get_by_role("button", name="Periksa jawaban").click()
            pg.wait_for_selector(".verdict")
        pg.get_by_role("button", name=re.compile("Soal berikutnya|Lihat hasil")).click()
        pg.wait_for_timeout(250)


with sync_playwright() as p:
    browser = p.chromium.launch()
    for theme in ("terang", "gelap"):
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        pg = ctx.new_page()
        pg.goto(B + "/")
        pg.wait_for_selector(".ccard")
        pg.locator("summary", has_text="Tampilan").click()
        if theme == "gelap":
            pg.get_by_label("Gelap").check()
            pg.wait_for_timeout(200)
        run(pg, f"{theme}: beranda + panel Tampilan terbuka")

        for path, sel, name in [
            ("/", ".ccard", "beranda"),
            ("/kelas/dasar-web", ".lesson", "kelas"),
            ("/kelas/dasar-web/css-dasar", ".prose h2", "baca"),
            ("/catatan", ".step", "catatan"),
            ("/?tutorial=css-dasar", ".start__title", "kuis awal"),
        ]:
            pg.goto(B + path)
            pg.wait_for_selector(sel)
            pg.wait_for_timeout(400)
            run(pg, f"{theme}: {name}")

        pg.locator("button.level").first.click()
        pg.wait_for_selector(".stem")
        run(pg, f"{theme}: soal (belum dijawab)")
        pg.locator("label.opt__row").nth(1).click()
        run(pg, f"{theme}: soal (opsi dipilih)")
        pg.get_by_role("button", name="Periksa jawaban").click()
        pg.wait_for_selector(".verdict")
        pg.locator("summary", has_text="Tanya soal ini").click()
        pg.locator("summary", has_text="Laporkan soal").click()
        run(pg, f"{theme}: umpan balik + alat soal terbuka")

        pg.get_by_role("button", name=re.compile("Soal berikutnya|Lihat hasil")).click()
        pg.wait_for_timeout(250)
        for _ in range(2):
            pg.locator("label.opt__row").nth(1).click()
            pg.get_by_role("button", name="Periksa jawaban").click()
            pg.wait_for_selector(".verdict")
            pg.get_by_role("button", name=re.compile("Soal berikutnya|Lihat hasil")).click()
            pg.wait_for_timeout(250)
        pg.wait_for_selector(".score")
        pg.wait_for_timeout(1300)
        run(pg, f"{theme}: hasil")
        pg.get_by_role("button", name="Review jawaban").click()
        pg.wait_for_selector(".review")
        run(pg, f"{theme}: review")
        pg.go_back()
        pg.wait_for_selector(".score")
        pg.get_by_role("button", name="Kembali ke awal").click()
        pg.wait_for_selector(".start__title")
        pg.get_by_role("button", name=re.compile("riwayat", re.I)).click()
        pg.wait_for_selector(".hist")
        run(pg, f"{theme}: riwayat")
        ctx.close()
    browser.close()

print(f"\n{TOTAL} pemeriksaan, {BAD} pelanggaran")
raise SystemExit(1 if BAD else 0)
