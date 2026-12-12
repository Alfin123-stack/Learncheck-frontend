import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateSettings } from "../../store/settings/settingsSlice";
import { getAnonId, restoreAnonId } from "../../utils/identity";

const FONTS = [
  { value: "default", label: "Bawaan" },
  { value: "serif", label: "Serif" },
  { value: "open-dyslexic", label: "OpenDyslexic" },
];
const SIZES = [
  { value: "small", label: "Kecil" },
  { value: "medium", label: "Sedang" },
  { value: "large", label: "Besar" },
];

/** Preferensi tampilan disimpan di browser; kode pemulihan memindahkan riwayat antar perangkat. */
export default function SettingsPanel() {
  const dispatch = useDispatch();
  const s = useSelector((state) => state.settings);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [showId, setShowId] = useState(false);

  const set = (patch) => dispatch(updateSettings(patch));

  const restore = () => {
    if (restoreAnonId(code)) {
      setMessage("Kode dipakai. Muat ulang halaman untuk melihat riwayat dari perangkat itu.");
      setCode("");
    } else {
      setMessage("Kode tidak valid.");
    }
  };

  return (
    <details className="settings">
      <summary className="nav__item">Tampilan</summary>
      <div className="settings__body">
        <fieldset>
          <legend>Tema</legend>
          {["light", "dark"].map((t) => (
            <label key={t} className="settings__opt">
              <input type="radio" name="tema" checked={s.theme === t} onChange={() => set({ theme: t })} />
              {t === "light" ? "Terang" : "Gelap"}
            </label>
          ))}
        </fieldset>

        <label className="settings__row">
          Ukuran teks
          <select className="field" value={s.fontSize} onChange={(e) => set({ fontSize: e.target.value })}>
            {SIZES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="settings__row">
          Jenis huruf
          <select className="field" value={s.fontFamily} onChange={(e) => set({ fontFamily: e.target.value })}>
            {FONTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="settings__row">
          Lebar halaman
          <select
            className="field"
            value={s.layoutWidth}
            onChange={(e) => set({ layoutWidth: e.target.value })}>
            <option value="mediumWidth">Sedang</option>
            <option value="fullWidth">Penuh</option>
          </select>
        </label>

        <div className="settings__recovery">
          <p className="settings__title">Kode pemulihan</p>
          <p className="tools__note">
            Riwayatmu tersimpan dengan kode acak di perangkat ini. Perlakukan seperti kata sandi: siapa
            pun yang tahu kode ini bisa membaca riwayatmu.
          </p>
          <button type="button" className="linklike" onClick={() => setShowId((v) => !v)}>
            {showId ? "Sembunyikan kode" : "Tampilkan kode"}
          </button>
          {showId && <code className="settings__code">{getAnonId()}</code>}
          <div className="ask__form">
            <label className="sr-only" htmlFor="restore-code">
              Kode dari perangkat lain
            </label>
            <input
              id="restore-code"
              className="field"
              value={code}
              placeholder="Tempel kode dari perangkat lain"
              onChange={(e) => setCode(e.target.value)}
            />
            <button type="button" className="btn btn--secondary" onClick={restore} disabled={!code.trim()}>
              Pakai kode
            </button>
          </div>
          {message && <p className="tools__note" role="status">{message}</p>}
        </div>
      </div>
    </details>
  );
}
