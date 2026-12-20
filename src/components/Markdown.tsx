import { Marked } from "marked";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Raw HTML in markdown is escaped, and only http(s)/mailto links are kept,
// so model output or pasted text cannot inject markup or scripts.
const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      if (!/^(https?:|mailto:)/i.test(href)) return inner;
      const t = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(href)}"${t} target="_blank" rel="noopener noreferrer">${inner}</a>`;
    },
    image({ text }) {
      return escapeHtml(text);
    },
  },
});

export function Markdown({ source }: { source: string }) {
  const html = md.parse(source, { async: false });
  return (
    <div className="prose-lite" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
