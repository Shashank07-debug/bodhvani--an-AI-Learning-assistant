import { describe, expect, it } from "vitest";
import {
  buildHomePathNodes,
  decodeGoogleIdTokenClaims,
  decodeJwtExpirySeconds,
  getInitialFromEmail,
  isTokenExpired,
  sanitizeReturnTo,
} from "@/lib/auth";

function makeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe("auth helpers", () => {
  it("detects expired and valid JWT tokens", () => {
    const nowMs = 1_700_000_000_000;
    const expired = makeJwt({ exp: 1_699_999_900 });
    const valid = makeJwt({ exp: 1_700_003_600 });

    expect(decodeJwtExpirySeconds(expired)).toBe(1_699_999_900);
    expect(isTokenExpired(expired, nowMs)).toBe(true);
    expect(isTokenExpired(valid, nowMs)).toBe(false);
    expect(isTokenExpired(null, nowMs)).toBe(true);
  });

  it("sanitizes returnTo paths to prevent open redirects", () => {
    expect(sanitizeReturnTo("/codebase")).toBe("/codebase");
    expect(sanitizeReturnTo("/revise?tab=1")).toBe("/revise?tab=1");
    expect(sanitizeReturnTo("https://evil.com")).toBe("/home");
    expect(sanitizeReturnTo("//evil.com")).toBe("/home");
    expect(sanitizeReturnTo("/login?x=1")).toBe("/home");
    expect(sanitizeReturnTo("/signup?x=1")).toBe("/home");
  });

  it("builds honest Home path nodes with unnamed locked future slots", () => {
    const nodes = buildHomePathNodes({
      sessions: [
        {
          id: "1",
          topic: "Photosynthesis",
          status: "COMPLETED",
          concepts: ["Sunlight"],
          createdAt: "2026-12-01T10:00:00Z",
        },
        {
          id: "2",
          topic: "Cellular respiration",
          status: "ACTIVE",
          concepts: ["Glucose", "ATP"],
          createdAt: "2026-12-02T10:00:00Z",
        },
      ],
      dueReviews: [
        {
          sessionId: "1",
          topic: "Photosynthesis",
          concept: "Stomata",
          stage: 0,
        },
      ],
    });

    expect(nodes.map((n) => n.kind)).toEqual([
      "completed",
      "revise",
      "current",
      "locked",
    ]);
    expect(nodes[1]?.meta).toBe("Day 1 review");
    expect(nodes[3]?.title).toBe("");
  });

  it("decodes Google ID token display email and HTTPS picture safely", () => {
    const valid = makeJwt({
      email: "learner@example.com",
      picture: "https://lh3.googleusercontent.com/a/photo",
    });
    expect(decodeGoogleIdTokenClaims(valid)).toEqual({
      email: "learner@example.com",
      picture: "https://lh3.googleusercontent.com/a/photo",
    });

    const insecure = makeJwt({
      email: "learner@example.com",
      picture: "javascript:alert(1)",
    });
    expect(decodeGoogleIdTokenClaims(insecure)).toEqual({
      email: "learner@example.com",
      picture: null,
    });
    expect(decodeGoogleIdTokenClaims("not-a-jwt")).toEqual({
      email: null,
      picture: null,
    });
  });

  it("returns uppercase initial from email or U fallback", () => {
    expect(getInitialFromEmail("ananya@bodhvani.in")).toBe("A");
    expect(getInitialFromEmail("  rahul@example.com")).toBe("R");
    expect(getInitialFromEmail("")).toBe("U");
    expect(getInitialFromEmail(null)).toBe("U");
  });
});
