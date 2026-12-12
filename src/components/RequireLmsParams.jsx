import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import useLmsParams from "../hooks/useLmsParams";
import StatePanel from "./ui/StatePanel";
import { STANDALONE } from "../utils/config";

export default function RequireLmsParams({ children }) {
  const { valid } = useLmsParams();

  if (valid) return children;

  if (STANDALONE) {
    return (
      <StatePanel
        title="Pilih materi dulu"
        actions={
          <Link className="btn btn--primary" to="/">
            Buka daftar kelas
          </Link>
        }>
        Kuis dibuat dari satu materi. Pilih materi di daftar kelas, lalu mulai kuisnya dari sana.
      </StatePanel>
    );
  }

  return (
    <StatePanel title="Buka dari materi di Dicoding Classroom">
      LearnCheck! perlu tahu materi dan akunmu. Buka kuis dari halaman materi di
      Dicoding Classroom. Untuk uji coba, tambahkan{" "}
      <code>?tutorial=35363&amp;user=1</code> di akhir alamat.
    </StatePanel>
  );
}

RequireLmsParams.propTypes = {
  children: PropTypes.node.isRequired,
};
