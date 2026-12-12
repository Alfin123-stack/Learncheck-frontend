import React, { useRef } from "react";
import PropTypes from "prop-types";
import useEmbedHost from "../../hooks/useEmbedHost";

/** Kuis di bawah materi, dipasang lewat iframe dengan protokol pesan yang sama seperti pihak ketiga. */
export default function QuizEmbed({ slug, title, userId, onGoto, onCompleted }) {
  const ref = useRef(null);
  const { height } = useEmbedHost({ iframeRef: ref, userId, onGoto, onCompleted });

  return (
    <iframe
      ref={ref}
      className="quiz-embed"
      title={`Kuis: ${title}`}
      src={`/?tutorial=${encodeURIComponent(slug)}&user=${encodeURIComponent(userId)}&embed=1&bg=transparent`}
      style={{ height }}
      loading="lazy"
    />
  );
}

QuizEmbed.propTypes = {
  slug: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onGoto: PropTypes.func,
  onCompleted: PropTypes.func,
};
