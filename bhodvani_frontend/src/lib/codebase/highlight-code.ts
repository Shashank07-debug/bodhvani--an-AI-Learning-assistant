export type TokenKind =
  | "plain"
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "type"
  | "punct";

export interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "import", "export", "from", "default",
  "if", "else", "for", "while", "switch", "case", "break", "continue", "try", "catch",
  "finally", "throw", "new", "class", "interface", "type", "enum", "extends", "implements",
  "public", "private", "protected", "static", "readonly", "final", "async", "await",
  "package", "record", "void", "boolean", "int", "long", "float", "double", "null",
  "true", "false", "def", "None", "True", "False", "elif", "with", "as", "pass",
  "func", "struct", "go", "select", "defer", "pub", "fn", "mut", "impl", "match",
  "SELECT", "FROM", "WHERE", "INSERT", "UPDATE", "DELETE", "CREATE", "TABLE", "JOIN",
]);

const TOKEN_RE =
  /(\/\/.*$|#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Z][A-Za-z0-9_]*\b)|(\b[a-zA-Z_][A-Za-z0-9_]*\b)|([{}()[\].,;:=<>+\-*/!&|?]+)/;

/**
 * Safe, zero-dependency syntax tokenizer returning typed spans.
 * Never uses dangerouslySetInnerHTML or raw HTML.
 */
export function tokenizeCodeLine(line: string, language = ""): CodeToken[] {
  const isHashComment = ["python", "py", "sh", "bash", "yaml", "yml", "toml"].includes(
    language.toLowerCase(),
  );
  const tokens: CodeToken[] = [];
  let rest = line;

  while (rest.length > 0) {
    const match = TOKEN_RE.exec(rest);
    if (!match || match.index === undefined) {
      tokens.push({ kind: "plain", value: rest });
      break;
    }

    if (match.index > 0) {
      tokens.push({ kind: "plain", value: rest.slice(0, match.index) });
    }

    const full = match[0];
    if (match[1] && (full.startsWith("//") || isHashComment)) {
      tokens.push({ kind: "comment", value: full });
    } else if (match[2]) {
      tokens.push({ kind: "string", value: full });
    } else if (match[3]) {
      tokens.push({ kind: "number", value: full });
    } else if (match[4]) {
      tokens.push({
        kind: KEYWORDS.has(full) ? "keyword" : "type",
        value: full,
      });
    } else if (match[5]) {
      tokens.push({
        kind: KEYWORDS.has(full) ? "keyword" : "plain",
        value: full,
      });
    } else if (match[6]) {
      tokens.push({ kind: "punct", value: full });
    } else {
      tokens.push({ kind: "plain", value: full });
    }

    rest = rest.slice(match.index + full.length);
  }

  return tokens;
}

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "text-[var(--g-ink)]",
  keyword: "font-bold text-[var(--g-blue-text)]",
  string: "text-[var(--g-green-text)]",
  comment: "italic text-[var(--g-ink-muted)]",
  number: "text-[var(--g-yellow-text)]",
  type: "text-[var(--g-coral-text)]",
  punct: "text-[var(--g-ink-muted)]",
};

/**
 * Splits inline markdown (`**bold**`, `` `code` ``) into safe React segments
 * for word-by-word rendering without raw HTML.
 */
export function stripInlineMarker(word: string): {
  text: string;
  code?: boolean;
  bold?: boolean;
} {
  if (word.startsWith("`") && word.endsWith("`") && word.length > 2) {
    return { text: word.slice(1, -1), code: true };
  }
  if (word.startsWith("**") && word.endsWith("**") && word.length > 4) {
    return { text: word.slice(2, -2), bold: true };
  }
  return { text: word };
}
