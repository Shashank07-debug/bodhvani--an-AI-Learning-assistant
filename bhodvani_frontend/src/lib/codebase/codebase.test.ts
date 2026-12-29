import { describe, expect, it } from "vitest";
import { buildTreeFromGitHub, parseGitHubRepoUrl } from "@/lib/codebase/github-tree";
import { tokenizeCodeLine } from "@/lib/codebase/highlight-code";
import {
  extractMermaidDiagrams,
  parseMarkdownBlocks,
} from "@/lib/codebase/markdown-blocks";

describe("parseGitHubRepoUrl", () => {
  it("parses valid GitHub URLs and trims trailing slash", () => {
    expect(parseGitHubRepoUrl("https://github.com/vercel/next.js/")).toEqual({
      owner: "vercel",
      repo: "next.js",
      cleanUrl: "https://github.com/vercel/next.js",
    });
  });

  it("rejects non-GitHub or malformed URLs", () => {
    expect(parseGitHubRepoUrl("https://gitlab.com/a/b")).toBeNull();
    expect(parseGitHubRepoUrl("https://github.com/only-owner")).toBeNull();
    expect(parseGitHubRepoUrl("http://github.com/owner/repo")).toBeNull();
  });
});

describe("buildTreeFromGitHub", () => {
  it("sorts folders before files and skips node_modules", () => {
    const res = buildTreeFromGitHub([
      { path: "README.md", type: "blob" },
      { path: "src", type: "tree" },
      { path: "src/index.ts", type: "blob" },
      { path: "node_modules/pkg/index.js", type: "blob" },
    ]);
    expect(res.nodes.map((n) => n.name)).toEqual(["src", "README.md"]);
    expect(res.nodes[0]?.children.map((n) => n.name)).toEqual(["index.ts"]);
    expect(res.totalEntries).toBe(3);
  });
});

describe("parseMarkdownBlocks", () => {
  it("parses headings, lists, code, mermaid, and Hindi words cleanly", () => {
    const md = [
      "# मुख्य शीर्षक",
      "",
      "यह एक सरल उदाहरण है।",
      "",
      "- पहला बिंदु",
      "- दूसरा बिंदु",
      "",
      "```ts",
      "const x = 1;",
      "```",
      "",
      "```mermaid",
      "flowchart LR",
      "  A --> B",
      "```",
    ].join("\n");

    const blocks = parseMarkdownBlocks(md);
    expect(blocks.map((b) => b.type)).toEqual([
      "heading",
      "paragraph",
      "list",
      "code",
      "mermaid",
    ]);
    const para = blocks[1];
    if (para?.type === "paragraph") {
      expect(para.words).toEqual(["यह", "एक", "सरल", "उदाहरण", "है।"]);
    }
    expect(extractMermaidDiagrams(blocks)).toHaveLength(1);
  });
});

describe("tokenizeCodeLine", () => {
  it("highlights keywords, numbers, and strings safely", () => {
    const tokens = tokenizeCodeLine('const name = "Bodhvani"; // note', "ts");
    expect(tokens.some((t) => t.kind === "keyword" && t.value === "const")).toBe(true);
    expect(tokens.some((t) => t.kind === "string" && t.value === '"Bodhvani"')).toBe(true);
    expect(tokens.some((t) => t.kind === "comment" && t.value === "// note")).toBe(true);
  });
});
