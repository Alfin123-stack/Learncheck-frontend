import React from "react";
import { Link } from "react-router-dom";
import { Symbol } from "../site/ink";

export default function Footer() {
  return (
    <footer className="footer" aria-label="Penutup situs">
      <div className="footer__in">
        <p className="footer__brand">
          <Symbol className="footer__symbol" />
          LearnCheck!
        </p>
        <p className="footer__note">
          Soal dibuat oleh model AI dan bisa keliru; cek ke materinya bila ragu. Catatan disimpan 7 hari, jadi jangan
          menempel data pribadi.
        </p>
        <nav className="footer__links" aria-label="Pintasan">
          <Link to="/">Beranda</Link>
          <Link to="/catatan">Catatan jadi kuis</Link>
        </nav>
      </div>
    </footer>
  );
}
