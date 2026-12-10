import type { ReactNode } from "react";

/**
 * Minimal, safe Markdown renderer for assistant messages.
 *
 * Supports: **bold**, *italic*, `code`, [links](url), unordered
 * (* / -) and ordered (1.) lists, paragraphs and # headings (flattened
 * to bold text). Everything is built as React elements — no HTML
 * injection surface.
 */

const INLINE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\))/g;

/** Only http(s) and mailto URLs may become clickable links. */
const SAFE_SCHEME_RE = /^(https?:|mailto:)/i;

function renderInline(text: string, keyBase: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const parts = text.split(INLINE);

  parts.forEach((part, i) => {
    if (!part) return;
    const key = `${keyBase}-${i}`;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      nodes.push(<strong key={key}>{part.slice(2, -2)}</strong>);
      return;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      nodes.push(<code key={key}>{part.slice(1, -1)}</code>);
      return;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      nodes.push(<em key={key}>{part.slice(1, -1)}</em>);
      return;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      if (SAFE_SCHEME_RE.test(link[2])) {
        nodes.push(
          <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer">
            {link[1]}
          </a>,
        );
      } else {
        nodes.push(link[1]);
      }
      return;
    }
    nodes.push(part);
  });

  return nodes;
}

const UL_RE = /^\s*[*-]\s+/;
const OL_RE = /^\s*\d+[.)]\s+/;

export function renderMarkdown(text: string): ReactNode {
  return text
    .split(/\n{2,}/)
    .map((block, bi) => {
      const lines = block.split("\n");
      const isUl = lines.every((l) => UL_RE.test(l));
      const isOl = lines.every((l) => OL_RE.test(l));

      if (isUl || isOl) {
        const items = lines.map((l, ii) => (
          <li key={ii}>
            {renderInline(l.replace(UL_RE, "").replace(OL_RE, ""), `${bi}-${ii}`)}
          </li>
        ));
        return isUl ? <ul key={bi}>{items}</ul> : <ol key={bi}>{items}</ol>;
      }

      // Headings are flattened to their text (chat answers rarely need h-levels)
      const flat = lines.map((l) => l.replace(/^#{1,6}\s+/, "")).join("\n");
      return <p key={bi}>{renderInline(flat, `${bi}`)}</p>;
    });
}