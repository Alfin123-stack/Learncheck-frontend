import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { SOURCE, acceptMessage, clampHeight, sanitizeAnchor } from "../utils/embedProtocol";

const DEFAULT_HEIGHT = 560;

/**
 * Sisi host dari protokol embed. Hanya menerima pesan dari iframe yang dipasang sendiri
 * dan dari origin yang sama; tinggi dibatasi, dan pesan ke iframe memakai origin eksplisit.
 */
export default function useEmbedHost({ iframeRef, userId, onGoto, onCompleted }) {
  const [height, setHeight] = useState(DEFAULT_HEIGHT);
  const settings = useSelector((s) => s.settings);
  const latest = useRef({});
  latest.current = { settings, userId, onGoto, onCompleted };

  useEffect(() => {
    const onMessage = (event) => {
      const data = acceptMessage({
        event,
        expectedSource: iframeRef.current?.contentWindow,
        allowedOrigins: [window.location.origin],
      });
      if (!data) return;

      const { settings: s, userId: uid, onGoto: goto, onCompleted: done } = latest.current;

      if (data.type === "learncheck:ready") {
        iframeRef.current.contentWindow.postMessage(
          {
            source: SOURCE,
            type: "learncheck:init",
            uid,
            theme: s.theme,
            fontSize: s.fontSize,
            fontFamily: s.fontFamily,
          },
          window.location.origin
        );
      } else if (data.type === "learncheck:resize") {
        const next = clampHeight(data.height);
        if (next) setHeight(next);
      } else if (data.type === "learncheck:goto-section") {
        const anchor = sanitizeAnchor(data.anchor);
        if (anchor) goto?.(anchor);
      } else if (data.type === "learncheck:completed") {
        done?.({ level: Number(data.level) || 0, percentage: Number(data.percentage) || 0 });
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [iframeRef]);

  return { height };
}
