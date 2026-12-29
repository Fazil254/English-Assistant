function inline(text, keyPrefix = "inline") {
  const tokens = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
  const nodes = [];
  let cursor = 0;
  let index = 0;
  for (const match of text.matchAll(tokens)) {
    const start = match.index;
    if (start > cursor) nodes.push(text.slice(cursor, start));
    const token = match[0];
    const inner = token.slice(token.startsWith("**") || token.startsWith("__") ? 2 : 1, token.startsWith("**") || token.startsWith("__") ? -2 : -1);
    const key = `${keyPrefix}-${index++}`;
    if (token.startsWith("**") || token.startsWith("__")) nodes.push(<strong key={key}>{inner}</strong>);
    else if (token.startsWith("`")) nodes.push(<code key={key}>{inner}</code>);
    else nodes.push(<em key={key}>{inner}</em>);
    cursor = start + token.length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

function normalize(raw, format) {
  const lines = String(raw || "").replace(/\r\n?/g, "\n").split("\n");
  if (format === "structured") return lines;
  let inCode = false;
  return lines.map((line) => {
    if (/^\s*```/.test(line)) { inCode = !inCode; return line; }
    if (inCode) return line;
    if (format === "paragraph") return line.replace(/^\s{0,3}#{1,6}\s+/, "").replace(/^\s*>\s?/, "").replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, "");
    if (/^\s*#{1,6}\s+/.test(line)) return line;
    const content = line.replace(/^\s*>\s?/, "").replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, "");
    return content.trim() ? `- ${content}` : "";
  });
}

export default function PromptResult({ text, format = "structured" }) {
  const lines = normalize(text, format);
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (/^\s*```/.test(line)) {
      const language = line.slice(3).trim();
      const code = [];
      i += 1;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i += 1;
      blocks.push(<pre key={`code-${i}`}><code className={language ? `language-${language}` : undefined}>{code.join("\n")}</code></pre>);
      continue;
    }
    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = Math.min(4, heading[1].length + 1);
      const Tag = `h${level}`;
      blocks.push(<Tag key={`heading-${i}`}>{inline(heading[2], `h-${i}`)}</Tag>); i += 1; continue;
    }
    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push(<blockquote key={`quote-${i}`}>{quote.map((item, index) => <p key={index}>{inline(item, `q-${index}`)}</p>)}</blockquote>); continue;
    }
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (value) => value.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      const headers = cells(line); i += 2; const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      blocks.push(<div className="prompt-table-scroll" key={`table-${i}`}><table><thead><tr>{headers.map((cell, index) => <th key={index}>{inline(cell)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{headers.map((_, col) => <td key={col}>{inline(row[col] || "")}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (/^\s*(?:[-*+]\s+|\d+\.\s+)/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*(?:[-*+]\s+|\d+\.\s+)/.test(lines[i])) {
        const current = lines[i++]; const match = current.match(/^(\s*)([-*+]|\d+\.)\s+(.+)$/);
        items.push({ depth: Math.floor((match?.[1].length || 0) / 2), ordered: /^\d/.test(match?.[2] || ""), text: match?.[3] || current });
      }
      const ListTag = items[0]?.ordered ? "ol" : "ul";
      blocks.push(<ListTag key={`list-${i}`} className="prompt-list">{items.map((item, index) => <li key={index} style={{ marginInlineStart: `${item.depth * 17}px` }}>{inline(item.text, `li-${index}`)}</li>)}</ListTag>); continue;
    }
    const paragraph = [line]; i += 1;
    while (i < lines.length && lines[i].trim() && !/^\s*(?:#{1,6}\s|>|[-*+]\s|\d+\.\s|```)/.test(lines[i])) paragraph.push(lines[i++]);
    blocks.push(<p key={`paragraph-${i}`}>{paragraph.map((part, index) => <span key={index}>{index > 0 && <br />}{inline(part, `p-${i}-${index}`)}</span>)}</p>);
  }
  return <div className="prompt-rich-result" data-motion-result="true">{blocks}</div>;
}

export function promptTextForFormat(text, format) {
  let inCode = false;
  return normalize(text, format).flatMap((line) => {
    if (/^\s*```/.test(line)) { inCode = !inCode; return []; }
    if (inCode) return [line];
    return [line
      .replace(/^\s{0,3}#{1,6}\s+/, "")
      .replace(/^\s*>\s?/, "")
      .replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, format === "paragraph" ? "" : "• ")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")];
  }).join("\n").trim();
}
