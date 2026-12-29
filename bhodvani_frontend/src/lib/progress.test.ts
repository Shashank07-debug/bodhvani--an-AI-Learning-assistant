import { describe, expect, it } from "vitest";
import {
  diffProgress,
  getReviewDayForStage,
  groupDueReviewsByDay,
  toIstDateKey,
} from "@/lib/progress";
import type { ProgressResponse } from "@/lib/schemas";

function makeProgress(overrides: Partial<ProgressResponse> = {}): ProgressResponse {
  return {
    xp: 340,
    level: 2,
    xpToNextLevel: 60,
    streak: 2,
    longestStreak: 3,
    studiedToday: false,
    completedSessions: 1,
    badges: [
      { code: "FIRST_SESSION", title: "First step", current: 1, target: 1, unlocked: true },
      { code: "STREAK_3", title: "3-day streak", current: 2, target: 3, unlocked: false },
    ],
    ...overrides,
  };
}

describe("progress & review helpers", () => {
  it("computes real XP delta, level-up, and newly unlocked badges", () => {
    const before = makeProgress();
    const after = makeProgress({
      xp: 500,
      level: 3,
      xpToNextLevel: 100,
      streak: 3,
      studiedToday: true,
      completedSessions: 2,
      badges: [
        { code: "FIRST_SESSION", title: "First step", current: 1, target: 1, unlocked: true },
        { code: "STREAK_3", title: "3-day streak", current: 3, target: 3, unlocked: true },
      ],
    });

    const delta = diffProgress(before, after);
    expect(delta).not.toBeNull();
    expect(delta?.xpEarned).toBe(160);
    expect(delta?.leveledUp).toBe(true);
    expect(delta?.beforeInLevel).toBe(140);
    expect(delta?.afterInLevel).toBe(100);
    expect(delta?.newlyUnlockedBadges.map((b) => b.code)).toEqual(["STREAK_3"]);
    expect(delta?.streakIncreased).toBe(true);
  });

  it("reports zero delta honestly when before snapshot is unavailable", () => {
    const after = makeProgress({ xp: 500, level: 3, xpToNextLevel: 100 });
    const delta = diffProgress(null, after);
    expect(delta?.xpEarned).toBe(0);
    expect(delta?.leveledUp).toBe(false);
    expect(delta?.newlyUnlockedBadges).toEqual([]);
  });

  it("groups due reviews strictly by server stage (0 -> Day 1, 1 -> Day 3, 2+ -> Day 7)", () => {
    expect(getReviewDayForStage(0)).toBe(1);
    expect(getReviewDayForStage(1)).toBe(3);
    expect(getReviewDayForStage(2)).toBe(7);

    const groups = groupDueReviewsByDay([
      { sessionId: "s1", topic: "A", concept: "c1", language: "en-IN", stage: 0 },
      { sessionId: "s2", topic: "B", concept: "c2", language: "hi-IN", stage: 1 },
      { sessionId: "s3", topic: "C", concept: "c3", language: "ta-IN", stage: 2 },
    ]);
    expect(groups[1]).toHaveLength(1);
    expect(groups[3]).toHaveLength(1);
    expect(groups[7]).toHaveLength(1);
  });

  it("converts ISO timestamps into IST YYYY-MM-DD keys", () => {
    // 2026-12-28T20:00:00Z is 2026-12-29T01:30:00+05:30 in Asia/Kolkata
    expect(toIstDateKey("2026-12-28T20:00:00Z")).toBe("2026-12-29");
    expect(toIstDateKey("invalid")).toBeNull();
  });
});
