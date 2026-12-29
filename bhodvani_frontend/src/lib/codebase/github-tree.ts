import { GITHUB_REPO_URL_PATTERN } from "@/lib/schemas";

export interface ParsedRepoUrl {
  owner: string;
  repo: string;
  cleanUrl: string;
}

export interface RepoTreeNode {
  path: string;
  name: string;
  type: "dir" | "file";
  depth: number;
  children: RepoTreeNode[];
}

export type GitHubTreeResult =
  | { ok: true; nodes: RepoTreeNode[]; totalEntries: number; truncated: boolean }
  | { ok: false; reason: "rate_limited" | "not_found" | "network" };

/**
 * Validates and parses a public GitHub repository URL into owner/repo.
 * Matches backend RepoRequest regex exactly.
 */
export function parseGitHubRepoUrl(raw: string): ParsedRepoUrl | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!GITHUB_REPO_URL_PATTERN.test(trimmed)) return null;
  const parts = trimmed.split("/");
  const owner = parts[3];
  const rawRepo = parts[4];
  if (!owner || !rawRepo) return null;
  const repo = rawRepo.replace(/\.git$/i, "");
  if (!repo) return null;
  return {
    owner,
    repo,
    cleanUrl: `https://github.com/${owner}/${repo}`,
  };
}

interface RawGitTreeItem {
  path?: string;
  type?: string;
}

/**
 * Converts flat GitHub git/trees entries into a sorted folder-first nested tree.
 * Caps visible entries to keep mobile rendering smooth on huge monorepos.
 */
export function buildTreeFromGitHub(
  items: RawGitTreeItem[],
  maxEntries = 180,
): { nodes: RepoTreeNode[]; totalEntries: number; truncated: boolean } {
  const root: RepoTreeNode = {
    path: "",
    name: "",
    type: "dir",
    depth: -1,
    children: [],
  };
  const dirMap = new Map<string, RepoTreeNode>([["", root]]);

  const validPaths: { path: string; type: "dir" | "file" }[] = [];
  for (const item of items) {
    if (!item.path || (item.type !== "blob" && item.type !== "tree")) continue;
    // Skip noisy build artifacts just for readability
    if (/(^|\/)(node_modules|\.git|dist|build|target)(\/|$)/.test(item.path)) continue;
    validPaths.push({ path: item.path, type: item.type === "tree" ? "dir" : "file" });
  }

  const totalEntries = validPaths.length;
  const truncated = validPaths.length > maxEntries;
  const sliced = validPaths.slice(0, maxEntries);

  for (const entry of sliced) {
    const segments = entry.path.split("/").filter(Boolean);
    let currentPath = "";
    let parent = root;

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i]!;
      const isLast = i === segments.length - 1;
      currentPath = currentPath ? `${currentPath}/${seg}` : seg;
      const nodeType: "dir" | "file" = isLast ? entry.type : "dir";

      if (nodeType === "dir") {
        let existing = dirMap.get(currentPath);
        if (!existing) {
          existing = {
            path: currentPath,
            name: seg,
            type: "dir",
            depth: i,
            children: [],
          };
          dirMap.set(currentPath, existing);
          parent.children.push(existing);
        }
        parent = existing;
      } else {
        parent.children.push({
          path: currentPath,
          name: seg,
          type: "file",
          depth: i,
          children: [],
        });
      }
    }
  }

  const sortRecursive = (nodes: RepoTreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const n of nodes) {
      if (n.type === "dir") sortRecursive(n.children);
    }
  };
  sortRecursive(root.children);

  return { nodes: root.children, totalEntries, truncated };
}

/**
 * Fetches public repository file tree from GitHub's REST API.
 * Falls back cleanly on 403 rate limits, 404 private/missing repos, or network failures.
 * Never invents fake files.
 */
export async function fetchPublicGitHubTree(
  owner: string,
  repo: string,
  signal?: AbortSignal,
): Promise<GitHubTreeResult> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/HEAD?recursive=1`,
      {
        signal,
        headers: { Accept: "application/vnd.github+json" },
      },
    );

    if (res.status === 403 || res.status === 429) {
      return { ok: false, reason: "rate_limited" };
    }
    if (res.status === 404) {
      return { ok: false, reason: "not_found" };
    }
    if (!res.ok) {
      return { ok: false, reason: "network" };
    }

    const data = (await res.json()) as { tree?: RawGitTreeItem[]; truncated?: boolean };
    const built = buildTreeFromGitHub(Array.isArray(data.tree) ? data.tree : []);
    return {
      ok: true,
      nodes: built.nodes,
      totalEntries: built.totalEntries,
      truncated: built.truncated || Boolean(data.truncated),
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    return { ok: false, reason: "network" };
  }
}

/**
 * Flattens tree nodes into ordered folder/file steps for folder-by-folder reveal.
 */
export function flattenTreeNodes(nodes: RepoTreeNode[]): RepoTreeNode[] {
  const out: RepoTreeNode[] = [];
  const walk = (list: RepoTreeNode[]) => {
    for (const node of list) {
      out.push(node);
      if (node.type === "dir" && node.children.length > 0) {
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return out;
}
