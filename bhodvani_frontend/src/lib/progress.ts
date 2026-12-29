import type { Badge, DueReview, ProgressResponse } from "@/lib/schemas";

export interface ProgressDelta {
  beforeXp: number;
  afterXp: number;
  xpEarned: number;
  beforeLevel: number;
  afterLevel: number;
  leveledUp: boolean;
  beforeInLevel: number;
  afterInLevel: number;
  xpToNextLevel: number;
  newlyUnlockedBadges: Badge[];
  streakIncreased: boolean;
}

/**
 * Computes exact server-derived progress delta by comparing real `GET /api/progress`
 * snapshots before and after completing a session. Never invents XP or badges.
 */
export function diffProgress(
  before: ProgressResponse | null | undefined,
  after: ProgressResponse | null | undefined,
): ProgressDelta | null {
  if (!after) return null;
  const base = before ?? null;
  const afterInLevel = Math.max(0, Math.min(200, 200 - after.xpToNextLevel));

  if (!base) {
    return {
      beforeXp: after.xp,
      afterXp: after.xp,
      xpEarned: 0,
      beforeLevel: after.level,
      afterLevel: after.level,
      leveledUp: false,
      beforeInLevel: afterInLevel,
      afterInLevel,
      xpToNextLevel: after.xpToNextLevel,
      newlyUnlockedBadges: [],
      streakIncreased: false,
    };
  }

  const prevUnlocked = new Set(
    base.badges.filter((b) => b.unlocked).map((b) => b.code),
  );
  const newlyUnlockedBadges = after.badges.filter(
    (b) => b.unlocked && !prevUnlocked.has(b.code),
  );

  return {
    beforeXp: base.xp,
    afterXp: after.xp,
    xpEarned: Math.max(0, after.xp - base.xp),
    beforeLevel: base.level,
    afterLevel: after.level,
    leveledUp: after.level > base.level,
    beforeInLevel: Math.max(0, Math.min(200, 200 - base.xpToNextLevel)),
    afterInLevel,
    xpToNextLevel: after.xpToNextLevel,
    newlyUnlockedBadges,
    streakIncreased: after.streak > base.streak,
  };
}

export type ReviewDayBucket = 1 | 3 | 7;

export function getReviewDayForStage(stage: number): ReviewDayBucket {
  if (stage <= 0) return 1;
  if (stage === 1) return 3;
  return 7;
}

export function groupDueReviewsByDay(
  reviews: readonly DueReview[],
): Record<ReviewDayBucket, DueReview[]> {
  const groups: Record<ReviewDayBucket, DueReview[]> = {
    1: [],
    3: [],
    7: [],
  };
  for (const r of reviews) {
    groups[getReviewDayForStage(r.stage)].push(r);
  }
  return groups;
}

/**
 * Formats an ISO timestamp into a short local date string (`Asia/Kolkata`).
 * Returns null when the input cannot be parsed so UI never shows fake dates.
 */
export function formatIstDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
}

/**
 * Formats an ISO timestamp into `YYYY-MM-DD` in `Asia/Kolkata` timezone.
 */
export function toIstDateKey(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(d);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    return y && m && day ? `${y}-${m}-${day}` : null;
  } catch {
    return d.toISOString().slice(0, 10);
  }
}
