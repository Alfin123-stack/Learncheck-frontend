import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMaterial } from "../services/contentApi";
import { STANDALONE } from "../utils/config";
import { notifyParent } from "../utils/lms";
import useLmsParams from "./useLmsParams";

/**
 * Menghubungkan konsep lemah dengan judul bagian di halaman baca.
 * Di dalam iframe, host diminta melompat ke judul; di luar iframe, pindah ke halaman baca.
 */
export default function useRereadLinks(tutorialId, weakConcepts) {
  const navigate = useNavigate();
  const { embedded } = useLmsParams();
  const [material, setMaterial] = useState(null);

  const isSlug = typeof tutorialId === "string" && !tutorialId.startsWith("cat-");

  useEffect(() => {
    if (!STANDALONE || !isSlug) return undefined;
    let active = true;

    fetchMaterial(tutorialId)
      .then((m) => active && setMaterial(m))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tutorialId, isSlug]);

  const anchors = useMemo(
    () =>
      new Map(
        (material?.toc || []).filter((t) => t.level === 2).map((t) => [t.title, t.id])
      ),
    [material]
  );

  const weak = useMemo(
    () => weakConcepts.map((w) => ({ ...w, canReread: anchors.has(w.concept) })),
    [weakConcepts, anchors]
  );

  const reread = useCallback(
    (concept) => {
      const anchor = anchors.get(concept);
      if (!anchor || !material) return;

      if (embedded) notifyParent("learncheck:goto-section", { anchor });
      else navigate(`/kelas/${material.course}/${material.slug}#${anchor}`);
    },
    [anchors, material, embedded, navigate]
  );

  return { weak, reread };
}
