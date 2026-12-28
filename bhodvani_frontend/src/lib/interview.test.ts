import { describe, expect, it } from "vitest";
import {
  TurnIdTracker,
  canCompleteSession,
  countAnswerTurns,
  getCurrentConceptName,
  getCurrentQuestion,
  isExhaustedWithoutAnswer,
  shouldSuggestFinish,
  shouldWarnNoAnswerBeforeLastTurn,
} from "@/lib/interview";
import type { TurnKind, TurnResponse } from "@/lib/schemas";

function makeTurn(overrides: Partial<TurnResponse> = {}): TurnResponse {
  return {
    turnId: "22222222-2222-4222-8222-222222222222",
    turnNo: 1,
    answer: "Sunlight powers it",
    feedback: "Great start.",
    action: "NEXT",
    question: "What gas do leaves take in?",
    concept: "Chlorophyll",
    turnsLeft: 5,
    ...overrides,
  };
}

describe("interview state helpers", () => {
  it("falls back to openingQuestion when there are no turns", () => {
    expect(getCurrentQuestion({ openingQuestion: "Opening?" }, [])).toBe("Opening?");
    expect(getCurrentQuestion({ openingQuestion: "Opening?" }, [makeTurn()])).toBe(
      "What gas do leaves take in?",
    );
  });

  it("returns current concept name plainly without state", () => {
    expect(getCurrentConceptName([])).toBeNull();
    expect(getCurrentConceptName([makeTurn({ concept: "Stomata" })])).toBe("Stomata");
  });

  it("enables Finish right after the first ANSWER turn, even before action FINISH", () => {
    const hintTurn = makeTurn({
      turnId: "t-hint",
      answer: null,
      action: "HINT",
      turnsLeft: 4,
    });
    const kinds = new Map<string, TurnKind>([["t-hint", "HINT"]]);
    expect(canCompleteSession([hintTurn], kinds)).toBe(false);

    const answerTurn = makeTurn({
      turnId: "t-ans",
      turnNo: 2,
      action: "NEXT",
      turnsLeft: 3,
    });
    kinds.set("t-ans", "ANSWER");
    expect(countAnswerTurns([hintTurn, answerTurn], kinds)).toBe(1);
    expect(canCompleteSession([hintTurn, answerTurn], kinds)).toBe(true);
    expect(shouldSuggestFinish([hintTurn, answerTurn], kinds)).toBe(false);
    expect(shouldSuggestFinish([makeTurn({ turnId: "t-ans", action: "FINISH" })], kinds)).toBe(
      true,
    );
  });

  it("warns before the last turn if no ANSWER turn exists yet", () => {
    const session = { maxTurns: 3 };
    const hint1 = makeTurn({ turnId: "t1", turnNo: 1, answer: null, turnsLeft: 2 });
    const hint2 = makeTurn({ turnId: "t2", turnNo: 2, answer: null, turnsLeft: 1 });
    const kinds = new Map<string, TurnKind>([
      ["t1", "HINT"],
      ["t2", "DONT_KNOW"],
    ]);

    expect(shouldWarnNoAnswerBeforeLastTurn(session, [hint1], kinds)).toBe(false);
    expect(shouldWarnNoAnswerBeforeLastTurn(session, [hint1, hint2], kinds)).toBe(true);
    expect(isExhaustedWithoutAnswer(session, [hint1, hint2], kinds)).toBe(false);
  });

  it("flags exhausted session without ANSWER so UI can offer a new session", () => {
    const session = { maxTurns: 3 };
    const finalNoAns = makeTurn({
      turnId: "t3",
      turnNo: 3,
      answer: null,
      action: "FINISH",
      turnsLeft: 0,
    });
    const kinds = new Map<string, TurnKind>([["t3", "DONT_KNOW"]]);

    expect(isExhaustedWithoutAnswer(session, [finalNoAns], kinds)).toBe(true);
    expect(canCompleteSession([finalNoAns], kinds)).toBe(false);
  });

  it("reuses clientTurnId on retry and rotates only on reset", () => {
    let seq = 0;
    const tracker = new TurnIdTracker(() => `uuid-${++seq}`);
    expect(tracker.getOrCreate()).toBe("uuid-1");
    expect(tracker.getOrCreate()).toBe("uuid-1");
    tracker.reset();
    expect(tracker.getOrCreate()).toBe("uuid-2");
  });
});
