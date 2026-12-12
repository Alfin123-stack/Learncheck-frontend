from playwright.sync_api import sync_playwright
import re
import os
B=os.environ.get("BASE","http://localhost:4173")
def ok(msg): print("OK  ", msg)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width":1200,"height":900})
    pg = ctx.new_page()
    errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "Failed to load resource" not in m.text else None)

    pg.goto(f"{B}/kelas/dasar-web/html-dasar")
    pg.wait_for_selector("iframe.quiz-embed")
    pg.locator("iframe.quiz-embed").scroll_into_view_if_needed()   # iframe lazy: dimuat saat didekati
    fr = pg.frame_locator("iframe.quiz-embed")
    h0 = pg.eval_on_selector("iframe.quiz-embed","e=>e.getBoundingClientRect().height")
    fr.locator("button.level", has_text="Mudah").click()
    fr.locator(".stem").wait_for(timeout=15000)
    ok("kuis level Mudah dimuat di iframe")

    # soal 1: ada blok kode + kode inline
    assert fr.locator(".codeblock").count()==1, "blok kode"
    assert fr.locator(".stem code.inline-code").inner_text()=="<p>", fr.locator(".stem").inner_text()
    ok("soal berkode: blok kode tampil dan `<p>` di teks soal tidak hilang")

    for i in range(3):
        fr.locator("label.opt__row").nth(1).click()          # opsi B (salah)
        fr.get_by_role("button", name="Periksa jawaban").click()
        fr.locator(".verdict").wait_for()
        if i==0:
            fr.locator("summary", has_text="Tanya soal ini").click()
            fr.locator("#ask-input").fill("Kenapa jawaban saya salah?")
            fr.get_by_role("button", name="Kirim").click()
            fr.locator(".ask__msg--assistant").wait_for()
            assert "(2 pertanyaan tersisa)" in fr.locator("summary", has_text="Tanya soal ini").inner_text()
            ok("Tanya AI menjawab dan sisa pertanyaan berkurang")
            fr.locator("summary", has_text="Laporkan soal").click()
            fr.locator("#report-reason").select_option("ambigu")
            fr.get_by_role("button", name="Kirim laporan").click()
            fr.locator("text=Laporan terkirim").wait_for()
            ok("laporan soal terkirim")
        fr.get_by_role("button", name=re.compile("Soal berikutnya|Lihat hasil")).click()

    fr.locator("h1", has_text="Hasil level Mudah").wait_for(timeout=15000)
    ok("halaman hasil tampil")
    reread = fr.get_by_role("button", name="Baca ulang bagian ini")
    reread.first.wait_for(timeout=8000)
    n = reread.count(); ok(f"{n} tombol 'Baca ulang bagian ini' pada konsep lemah")

    pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    y0 = pg.evaluate("window.scrollY")
    reread.first.click()
    pg.wait_for_function("location.hash.length > 1", timeout=5000)
    hashv = pg.evaluate("location.hash")
    pg.wait_for_function("(h)=>{const r=document.getElementById(h.slice(1)).getBoundingClientRect();return r.top>=-5 && r.top<400}", arg=hashv, timeout=5000)
    ok(f"host melompat ke judul {hashv} (scroll {int(y0)} -> {int(pg.evaluate('window.scrollY'))})")

    pg.locator(".quiz-section .tag--ok").wait_for()
    print("     status host:", pg.locator(".quiz-section .tag--ok").inner_text())
    h1 = pg.eval_on_selector("iframe.quiz-embed","e=>e.getBoundingClientRect().height")
    ok(f"tinggi iframe mengikuti isi ({int(h0)} -> {int(h1)})")

    # kembali ke awal -> kartu latihan
    pg.locator("iframe.quiz-embed").scroll_into_view_if_needed()
    fr.get_by_role("button", name="Kembali ke awal").click()
    fr.locator("text=Latihan konsep lemah").wait_for(timeout=10000)
    ok("kartu Latihan konsep lemah muncul setelah ada konsep lemah")
    fr.locator("button.level--practice").click()
    fr.locator(".stem").wait_for(timeout=15000)
    assert "Tanpa batas waktu" in fr.locator("[role=timer]").get_attribute("aria-label") or fr.locator("[role=timer]").inner_text()=="Tanpa batas waktu"
    assert "Latihan" in fr.locator(".topbar__level").inner_text()
    ok("latihan dimulai tanpa timer, berlabel Latihan")
    for i in range(3):
        fr.locator("label.opt__row").nth(0).click()
        fr.get_by_role("button", name="Periksa jawaban").click()
        fr.get_by_role("button", name=re.compile("Soal berikutnya|Lihat hasil")).click()
    fr.locator("h1", has_text="Hasil level Latihan").wait_for(timeout=15000)
    ok("hasil latihan tampil")

    # halaman kelas: status materi
    pg.goto(f"{B}/kelas/dasar-web")
    pg.locator(".lesson__meta .tag--ok").first.wait_for()
    txt = pg.locator(".lesson__meta .tag--ok").first.inner_text(); assert "Skor 0%" in txt, txt
    ok("status materi di halaman kelas: " + txt.replace("\n"," "))
    prog = pg.locator(".summary .pbar").get_attribute("aria-valuenow"); ok(f"progres kelas terhitung dari baca + kuis: {prog}%")
    # beranda: tidak ada banner (belum jatuh tempo), tema gelap tersimpan
    pg.goto(f"{B}/"); pg.locator("summary", has_text="Tampilan").click()
    pg.get_by_label("Gelap").check()
    assert pg.evaluate("document.documentElement.classList.contains('dark')")
    ok("tema gelap dari panel Tampilan diterapkan")
    pg.reload(); assert pg.evaluate("document.documentElement.classList.contains('dark')"); ok("tema bertahan setelah reload")

    # hash rusak tidak membuat halaman crash
    pg.goto(f"{B}/kelas/dasar-web/html-dasar#%"); pg.wait_for_selector("h1"); ok("hash '#%' tidak membuat halaman crash")

    # halaman catatan
    pg.goto(f"{B}/catatan")
    pg.fill("#notes-text", ("Mitokondria menghasilkan energi sel. " * 25))
    pg.get_by_role("button", name="Buat kuis").click()
    pg.wait_for_url(re.compile(r"tutorial=cat-"), timeout=10000)
    pg.locator("text=Pilih tingkat kesulitan").wait_for(); ok("catatan -> layar awal kuis (standalone, bukan iframe)")
    print("errors:", errs[:5])
    pg.screenshot(path="/tmp/start.png")
    b.close()
