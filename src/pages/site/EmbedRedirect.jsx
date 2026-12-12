import React from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { isSafeId } from "../../utils/identity";

/** /embed/:materi -> kuis tanpa navigasi. Host pihak ketiga dapat membawa ?uid= dan ?bg=transparent. */
export default function EmbedRedirect() {
  const { materi } = useParams();
  const { search } = useLocation();
  const q = new URLSearchParams(search);

  if (!isSafeId(materi)) return <Navigate to="/" replace />;

  const next = new URLSearchParams({ tutorial: materi, embed: "1" });
  if (isSafeId(q.get("uid"))) next.set("uid", q.get("uid"));
  if (q.get("bg") === "transparent") next.set("bg", "transparent");

  return <Navigate to={`/?${next.toString()}`} replace />;
}
