import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Reveal from "../../components/lms/Reveal";
import { createNotes } from "../../services/contentApi";
import { getAnonId } from "../../utils/identity";

const MIN = 600;
const MAX = 12000;

const STEPS = [
  ["notes", "Tempel catatanmu", "Ringkasan atau catatan kuliah dalam teks biasa. Judul dengan ## membantu AI memetakan konsepnya."],
  ["target", "AI membuat soal", "Soal dibuat hanya dari teks yang kamu tempel, per bagian, dengan level yang bisa kamu pilih."],
  ["repeat", "Kerjakan dan latih", "Lihat bagian yang lemah, lalu latih konsepnya sampai paham."],
];

export default function NotesPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [state, setState] = useState({ loading: false, error: "" });
  const userId = getAnonId();

  const ready = text.trim().length >= MIN && text.length <= MAX;
  const pct = Math.min(100, Math.round((text.trim().length / MIN) * 100));

  const submit = async (e) => {
    e.preventDefault();
    if (!ready || state.loading) return;

    setState({ loading: true, error: "" });
    try {
      const res = await createNotes({ userId, title: title.trim(), text });
      navigate(`/?tutorial=${res.id}&user=${userId}`);
    } catch (err) {
      const data = err?.response?.data;
      setState({
        loading: false,
        error: data?.errors?.[0] || data?.message || "Catatan belum bisa diproses. Coba lagi.",
      });
    }
  };

  return (
    <div className="page container">
      <Reveal as="nav" className="crumbs" aria-label="Jalur">
        <Link to="/">Beranda</Link>
        <Icon name="arrowRight" />
        <span aria-current="page">Catatan jadi kuis</span>
      </Reveal>

      <Reveal as="header" className="pagehead" delay={40}>
        <div>
          <h1>Ubah catatanmu jadi kuis</h1>
          <p className="pagehead__sub">
            Tempel catatan atau ringkasan (minimal {MIN} karakter). AI membuat soal darinya, sama seperti kuis di kelas.
          </p>
        </div>
      </Reveal>

      <ol className="steps" aria-label="Cara kerjanya">
        {STEPS.map(([icon, head, body], i) => (
          <Reveal as="li" key={head} className="step" delay={80 + i * 70}>
            <span className="step__icon"><Icon name={icon} /></span>
            <h2 className="step__head">{head}</h2>
            <p>{body}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal as="form" className="notes card" onSubmit={submit} delay={120}>
        <label htmlFor="notes-title" className="t-label">Judul <span className="muted">(opsional)</span></label>
        <input id="notes-title" className="field" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />

        <label htmlFor="notes-text" className="t-label">Catatan</label>
        <textarea
          id="notes-text"
          className="field"
          rows={12}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby="notes-count notes-privacy"
        />
        <div className="notes__count">
          <span className="notes__meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${pct / 100})` }} />
          </span>
          <p id="notes-count" className={`muted nums${text.length > MAX ? " is-over" : ""}`}>
            {text.length.toLocaleString("id-ID")} / {MAX.toLocaleString("id-ID")} karakter
            {text.trim().length < MIN && text.length > 0 ? ` · kurang ${MIN - text.trim().length}` : ""}
          </p>
        </div>

        <p id="notes-privacy" className="muted">
          Teks dikirim ke penyedia AI dan disimpan sementara selama 7 hari. Jangan menempel data pribadi atau rahasia.
        </p>
        {state.error && <p className="hint__error" role="alert">{state.error}</p>}

        <Button type="submit" disabled={!ready || state.loading}>
          {state.loading ? "Memproses..." : "Buat kuis"}
        </Button>
      </Reveal>
    </div>
  );
}
