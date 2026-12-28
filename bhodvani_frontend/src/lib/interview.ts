import type { SessionResponse, TurnKind, TurnResponse } from "@/lib/schemas";

export interface TurnMeta {
  turnId: string;
  kind: TurnKind;
}

/**
 * Current question is the last turn's `question`, or `openingQuestion` if
 * there are no turns yet.
 */
export function getCurrentQuestion(
  session: Pick<SessionResponse, "openingQuestion">,
  turns: readonly TurnResponse[],
): string {
  const last = turns[turns.length - 1];
  if (last) {
    return last.question?.trim() || "";
  }
  return session.openingQuestion?.trim() || "";
}

/**
 * Active concept name from the last turn's `concept`.
 * Note: Concept *states* never appear in the interview room — only in the report.
 */
export function getCurrentConceptName(turns: readonly TurnResponse[]): string | null {
  const last = turns[turns.length - 1];
  const name = last?.concept?.trim();
  return name && name.length > 0 ? name : null;
}

/**
 * Counts how many submitted turns were actual `ANSWER` turns.
 * Because `GET /turns` does not echo `kind`, callers track `kind` per `turnId`
 * in client state (falling back to non-empty `answer` on reload).
 */
export function countAnswerTurns(
  turns: readonly TurnResponse[],
  trackedKinds?: ReadonlyMap<string, TurnKind>,
): number {
  let count = 0;
  for (const turn of turns) {
    const tracked = trackedKinds?.get(turn.turnId);
    if (tracked) {
      if (tracked === "ANSWER") count += 1;
    } else if (turn.answer && turn.answer.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

/**
 * Completing a session requires at least one `ANSWER` turn (otherwise API returns 409).
 * Finish is enabled after the first `ANSWER` turn (with confirmation), not only when
 * `action === "FINISH"`.
 */
export function canCompleteSession(
  turns: readonly TurnResponse[],
  trackedKinds?: ReadonlyMap<string, TurnKind>,
): boolean {
  return countAnswerTurns(turns, trackedKinds) > 0;
}

export function getTurnsRemaining(
  session: Pick<SessionResponse, "maxTurns">,
  turns: readonly TurnResponse[],
): number {
  const last = turns[turns.length - 1];
  if (last) {
    return Math.max(0, last.turnsLeft);
  }
  return Math.max(0, session.maxTurns);
}

/**
 * Warn before the last turn if the learner has not sent any `ANSWER` yet,
 * so they do not exhaust turns and hit a 409 when trying to finish.
 */
export function shouldWarnNoAnswerBeforeLastTurn(
  session: Pick<SessionResponse, "maxTurns">,
  turns: readonly TurnResponse[],
  trackedKinds?: ReadonlyMap<string, TurnKind>,
): boolean {
  const remaining = getTurnsRemaining(session, turns);
  const answerCount = countAnswerTurns(turns, trackedKinds);
  return remaining === 1 && answerCount === 0;
}

/**
 * True when turns have run out (or server signaled `FINISH`) with zero `ANSWER` turns.
 * In this case completing is impossible (409), so the UI should offer a new session.
 */
export function isExhaustedWithoutAnswer(
  session: Pick<SessionResponse, "maxTurns">,
  turns: readonly TurnResponse[],
  trackedKinds?: ReadonlyMap<string, TurnKind>,
): boolean {
  const last = turns[turns.length - 1];
  const remaining = getTurnsRemaining(session, turns);
  const answerCount = countAnswerTurns(turns, trackedKinds);
  if (answerCount > 0) return false;
  return remaining === 0 || last?.action === "FINISH";
}

export function shouldSuggestFinish(
  turns: readonly TurnResponse[],
  trackedKinds?: ReadonlyMap<string, TurnKind>,
): boolean {
  const last = turns[turns.length - 1];
  return last?.action === "FINISH" && canCompleteSession(turns, trackedKinds);
}

/**
 * Generates a `clientTurnId` using `crypto.randomUUID()` and reuses the exact
 * same ID across retries of the same pending turn until reset after success.
 */
export class TurnIdTracker {
  private currentId: string | null = null;
  private readonly makeId: () => string;

  constructor(makeId: () => string = () => crypto.randomUUID()) {
    this.makeId = makeId;
  }

  getOrCreate(): string {
    if (!this.currentId) {
      this.currentId = this.makeId();
    }
    return this.currentId;
  }

  reset(): void {
    this.currentId = null;
  }

  peek(): string | null {
    return this.currentId;
  }
}
