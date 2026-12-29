/**
 * Lightweight client-side JWT expiry and safe return-to helpers.
 * Note: Client-side decoding never verifies signatures — the backend remains
 * the source of truth and returns 401 on invalid/expired tokens.
 */

export function decodeJwtExpirySeconds(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp === "number" && Number.isFinite(payload.exp)
      ? payload.exp
      : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(
  token: string | null | undefined,
  nowMs = Date.now(),
  skewSeconds = 30,
): boolean {
  if (!token) return true;
  const exp = decodeJwtExpirySeconds(token);
  if (exp === null) return false; // Non-JWT opaque token: let backend validate
  return nowMs / 1000 >= exp - skewSeconds;
}

/**
 * Ensures post-login redirects stay inside the app (no open redirects).
 */
export function sanitizeReturnTo(raw: string | null | undefined, fallback = "/home"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.startsWith("/login")) return fallback;
  return trimmed;
}

/**
 * Builds the honest path items shown on Home from real backend responses.
 * Never invents fake sessions, curriculum names, or future review dates.
 */
export interface HomePathNode {
  id: string;
  kind: "completed" | "revise" | "current" | "locked";
  title: string;
  meta?: string;
  to?: string;
}

export function buildHomePathNodes(params: {
  sessions: {
    id: string;
    topic: string;
    status: "ACTIVE" | "COMPLETED";
    concepts: string[];
    createdAt: string;
  }[];
  dueReviews: {
    sessionId: string;
    topic: string;
    concept: string;
    stage: number;
  }[];
  completedDatesByTopic?: Map<string, string>;
}): HomePathNode[] {
  const nodes: HomePathNode[] = [];

  const completed = params.sessions
    .filter((s) => s.status === "COMPLETED")
    .slice(0, 4);
  for (const s of completed) {
    const completedAt = params.completedDatesByTopic?.get(s.topic.toLowerCase());
    nodes.push({
      id: `done-${s.id}`,
      kind: "completed",
      title: s.topic,
      meta: completedAt ? formatShortDate(completedAt) : "Completed",
      to: "/me",
    });
  }

  for (const r of params.dueReviews.slice(0, 2)) {
    const dayLabel = r.stage === 0 ? "Day 1" : r.stage === 1 ? "Day 3" : "Day 7";
    nodes.push({
      id: `rev-${r.sessionId}-${r.concept}`,
      kind: "revise",
      title: r.concept,
      meta: `${dayLabel} review`,
      to: "/revise",
    });
  }

  const active = params.sessions.filter((s) => s.status === "ACTIVE").slice(0, 3);
  for (const s of active) {
    nodes.push({
      id: `act-${s.id}`,
      kind: "current",
      title: s.topic,
      meta:
        s.concepts.length > 0
          ? `${s.concepts.length} concept${s.concepts.length === 1 ? "" : "s"}`
          : "In progress",
      to: `/interview/${s.id}`,
    });
  }

  // Unnamed future locked slots (zero invented curriculum)
  nodes.push({ id: "locked-1", kind: "locked", title: "" });
  if (nodes.length < 4) {
    nodes.push({ id: "locked-2", kind: "locked", title: "" });
  }

  return nodes;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Completed";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
