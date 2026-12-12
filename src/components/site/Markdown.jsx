import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "../quiz/CodeBlock";

const makeHeading = (Tag, byLine) => {
  function Heading({ node, children }) {
    const id = byLine.get(node?.position?.start?.line);
    return (
      <Tag id={id} tabIndex={id ? -1 : undefined}>
        {children}
      </Tag>
    );
  }
  Heading.propTypes = { node: PropTypes.object, children: PropTypes.node };
  return Heading;
};

/**
 * Menampilkan materi Markdown. react-markdown merender ke elemen React tanpa
 * dangerouslySetInnerHTML dan tidak memproses HTML mentah, jadi aman secara bawaan.
 * Id judul diambil dari daftar isi server (dicocokkan lewat nomor baris), bukan
 * dari algoritma slug di klien, sehingga tautan "baca ulang" tidak bisa meleset.
 */
export default function Markdown({ content, toc }) {
  const byLine = useMemo(() => new Map(toc.map((t) => [t.line, t.id])), [toc]);

  const components = useMemo(
    () => ({
      h1: makeHeading("h2", byLine),
      h2: makeHeading("h2", byLine),
      h3: makeHeading("h3", byLine),
      pre({ children }) {
        const code = React.Children.toArray(children)[0];
        const lang = /language-([\w+#.-]+)/.exec(code?.props?.className || "")?.[1] || "text";
        return <CodeBlock language={lang} text={String(code?.props?.children ?? "").replace(/\n$/, "")} />;
      },
      a({ href, children }) {
        const external = /^https?:\/\//i.test(href || "");
        return (
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {children}
          </a>
        );
      },
      table: ({ children }) => (
        <div className="prose__scroll">
          <table>{children}</table>
        </div>
      ),
    }),
    [byLine]
  );

  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

Markdown.propTypes = {
  content: PropTypes.string.isRequired,
  toc: PropTypes.arrayOf(
    PropTypes.shape({ id: PropTypes.string, line: PropTypes.number })
  ).isRequired,
};
