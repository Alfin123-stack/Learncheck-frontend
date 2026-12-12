import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { selectSettings } from "../store/settings/settingsSelector";
import AppBar from "./lms/AppBar";
import Footer from "./lms/Footer";
import useEmbedClient from "../hooks/useEmbedClient";
import useLmsParams from "../hooks/useLmsParams";
import { STANDALONE } from "../utils/config";

/** Halaman situs (dasbor, kelas, belajar, catatan) mengatur lebarnya sendiri; halaman kuis memakai kolom sempit. */
const isSitePath = (pathname, tutorialId) =>
  (pathname === "/" && tutorialId === null) || pathname.startsWith("/kelas") || pathname === "/catatan";

export default function Layout({ children }) {
  const settings = useSelector(selectSettings);
  const { pathname, search } = useLocation();
  const { embedded, tutorialId } = useLmsParams();
  const main = useRef(null);

  useEmbedClient(embedded);

  // Pindah halaman: kembali ke atas dan arahkan fokus ke konten (membantu pembaca layar).
  // Saat pertama dimuat fokus tidak dipindah, supaya tautan "Lewati ke konten" tetap yang pertama.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  const chrome = STANDALONE && !embedded;
  const site = chrome && isSitePath(pathname, tutorialId);
  const transparent = embedded && new URLSearchParams(search).get("bg") === "transparent";

  const cls = [
    "app",
    `screen-${settings.layoutWidth}`,
    `font-${settings.fontFamily}`,
    `font-${settings.fontSize}`,
    embedded && "app--embed",
    transparent && "app--transparent",
    chrome && "app--chrome",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cls}>
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      {chrome && <AppBar />}
      <main ref={main} id="main" tabIndex={-1} className={`app__main${site ? " app__main--bleed" : ""}`}>
        {/* key = jalur: tiap halaman muncul dengan transisi singkat */}
        <div key={pathname} className="page-in">
          {children}
        </div>
      </main>
      {chrome && <Footer />}
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};
