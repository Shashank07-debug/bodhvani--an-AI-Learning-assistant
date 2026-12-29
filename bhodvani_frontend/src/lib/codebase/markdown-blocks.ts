export type MarkdownBlock =
  | { id: string; type: "heading"; level: 1 | 2 | 3 | 4; text: string; words: string[] }
  | { id: string; type: "paragraph"; text: string; words: string[] }
  | { id: string; type: "blockquote"; text: string; words: string[] }
  | { id: string; type: "list"; ordered: boolean; items: { text: string; words: string[] }[] }
  | { id: string; type: "code"; language: string; code: string; lines: string[] }
  | { id: string; type: "mermaid"; code: string; index: number }
  | { id: string; type: "hr" };

function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * Parses markdown into ordered blocks so the Arena Code Explorer can reveal
 * prose WORD BY WORD (safe for all 11 Indian languages), code LINE BY LINE,
 * and Mermaid diagrams BOX BY BOX then LINE BY LINE — without re-parsing
 * the entire document on every frame.
 */
export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: MarkdownBlock[] = [];
  let blockSeq = 0;
  let mermaidSeq = 0;
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? "";
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block or Mermaid diagram
    const fenceMatch = /^```([A-Za-z0-9_+-]*)\s*$/.exec(trimmed);
    if (fenceMatch) {
      const lang = (fenceMatch[1] ?? "").toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test((lines[i] ?? "").trim())) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing fence
      const code = codeLines.join("\n");
      if (lang === "mermaid") {
        blocks.push({
          id: `b-${blockSeq++}`,
          type: "mermaid",
          code,
          index: mermaidSeq++,
        });
      } else {
        blocks.push({
          id: `b-${blockSeq++}`,
          type: "code",
          language: lang || "text",
          code,
          lines: codeLines.length > 0 ? codeLines : [""],
        });
      }
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ id: `b-${blockSeq++}`, type: "hr" });
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(4, Math.max(1, headingMatch[1]!.length)) as 1 | 2 | 3 | 4;
      const text = headingMatch[2]!.trim();
      blocks.push({
        id: `b-${blockSeq++}`,
        type: "heading",
        level,
        text,
        words: splitWords(text),
      });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const text = quoteLines.join(" ").trim();
      if (text) {
        blocks.push({
          id: `b-${blockSeq++}`,
          type: "blockquote",
          text,
          words: splitWords(text),
        });
      }
      continue;
    }

    // Unordered or ordered list
    const ulMatch = /^[-*+]\s+(.*)$/.exec(trimmed);
    const olMatch = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (ulMatch || olMatch) {
      const ordered = Boolean(olMatch);
      const items: { text: string; words: string[] }[] = [];
      while (i < lines.length) {
        const cur = (lines[i] ?? "").trim();
        const m = ordered
          ? /^\d+\.\s+(.*)$/.exec(cur)
          : /^[-*+]\s+(.*)$/.exec(cur);
        if (!m) break;
        const text = m[1]!.trim();
        if (text) items.push({ text, words: splitWords(text) });
        i += 1;
      }
      if (items.length > 0) {
        blocks.push({ id: `b-${blockSeq++}`, type: "list", ordered, items });
      }
      continue;
    }

    // Paragraph (gather until blank line or structural marker)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? "").trim();
      if (
        !cur ||
        /^```/.test(cur) ||
        /^(#{1,4})\s+/.test(cur) ||
        cur.startsWith(">") ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    const text = paraLines.join(" ").trim();
    if (text) {
      blocks.push({
        id: `b-${blockSeq++}`,
        type: "paragraph",
        text,
        words: splitWords(text),
      });
    }
  }

  return blocks;
}

/**
 * Total reveal units for progress estimation (words for prose, lines for code,
 * fixed weight for each Mermaid diagram).
 */
export function countBlockUnits(block: MarkdownBlock): number {
  switch (block.type) {
    case "heading":
    case "paragraph":
    case "blockquote":
      return Math.max(1, block.words.length);
    case "list":
      return Math.max(
        1,
        block.items.reduce((sum, it) => sum + Math.max(1, it.words.length), 0),
      );
    case "code":
      return Math.max(1, block.lines.length);
    case "mermaid":
      return 6;
    case "hr":
      return 1;
  }
}

export function extractMermaidDiagrams(
  blocks: MarkdownBlock[],
): Extract<MarkdownBlock, { type: "mermaid" }>[] {
  return blocks.filter(
    (b): b is Extract<MarkdownBlock, { type: "mermaid" }> => b.type === "mermaid",
  );
}
