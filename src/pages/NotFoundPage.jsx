import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import StatePanel from "../components/ui/StatePanel";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <StatePanel
      title="Halaman tidak ditemukan"
      actions={
        <Button onClick={() => navigate({ pathname: "/", search })}>
          Kembali ke awal
        </Button>
      }>
      Alamat yang kamu buka tidak ada di LearnCheck!.
    </StatePanel>
  );
}
