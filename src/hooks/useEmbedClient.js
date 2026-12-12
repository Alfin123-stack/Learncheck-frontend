import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateSettings } from "../store/settings/settingsSlice";
import { notifyParent, parentTargetOrigin } from "../utils/lms";
import { SOURCE, clampHeight, parseInit } from "../utils/embedProtocol";

/**
 * Sisi kuis dari protokol embed: memberi tahu tinggi konten ke host agar iframe tidak terpotong,
 * dan menerima tema/ukuran huruf dari host. Tidak melakukan apa pun di luar iframe.
 */
export default function useEmbedClient(embedded) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!embedded || window.parent === window) return undefined;

    const root = document.documentElement;
    const send = () => {
      const height = clampHeight(root.scrollHeight);
      if (height) notifyParent("learncheck:resize", { height });
    };

    const observer = new ResizeObserver(send);
    observer.observe(root);
    observer.observe(document.body);
    notifyParent("learncheck:ready");
    send();

    const onMessage = (event) => {
      if (event.source !== window.parent || event.origin !== parentTargetOrigin()) return;
      const data = event.data;
      if (data?.source !== SOURCE || data.type !== "learncheck:init") return;

      const prefs = parseInit(data);
      if (Object.keys(prefs).length) dispatch(updateSettings(prefs));
    };
    window.addEventListener("message", onMessage);

    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, [embedded, dispatch]);
}
