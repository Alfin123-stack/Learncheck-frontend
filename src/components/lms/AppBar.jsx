import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import SettingsPanel from "../site/SettingsPanel";
import { Symbol, Wordmark } from "../site/ink";

/** Bilah aplikasi tetap setinggi 64px. Garis dan bayangan halus muncul setelah halaman di-scroll. */
export default function AppBar() {
  const sentinel = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} className="appbar__sentinel" aria-hidden="true" />
      <header className={`appbar${scrolled ? " is-scrolled" : ""}`}>
        <div className="appbar__in">
          <Link to="/" className="appbar__brand" aria-label="LearnCheck!, ke beranda">
            <Symbol className="appbar__symbol" />
            <Wordmark className="appbar__wordmark" />
          </Link>

          <nav className="appbar__links" aria-label="Navigasi utama">
            <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : undefined)}>
              Beranda
            </NavLink>
            <NavLink to="/catatan">Catatan</NavLink>
          </nav>

          <div className="appbar__end">
            <SettingsPanel />
          </div>
        </div>
      </header>
    </>
  );
}
