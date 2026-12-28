import { describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createApiClient,
  createAudioUrlCache,
  getFriendlyErrorMessage,
} from "@/lib/api-client";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("createApiClient", () => {
  it("sends only Authorization and Content-Type headers on JSON POST", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      mockJsonResponse({
        id: "11111111-1111-4111-8111-111111111111",
        topic: "Photosynthesis",
        language: "en-IN",
        level: "BEGINNER",
        maxTurns: 6,
        status: "ACTIVE",
        openingQuestion: "What do leaves need to make food?",
        concepts: ["Sunlight", "Chlorophyll"],
        createdAt: "2026-12-28T09:00:00Z",
        mode: "TUTOR",
      }, 201),
    );

    const client = createApiClient({
      baseUrl: "https://example.test",
      getToken: () => "jwt-token-123",
      fetchImpl,
    });

    await client.createSession({
      topic: "Photosynthesis",
      language: "en-IN",
      level: "BEGINNER",
      maxTurns: 6,
      mode: "TUTOR",
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe("https://example.test/api/sessions");
    expect(init?.headers).toEqual({
      Authorization: "Bearer jwt-token-123",
      "Content-Type": "application/json",
    });
  });

  it("omits Content-Type for multipart document upload", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      mockJsonResponse({ jobId: "job-1", status: "completed", text: "Notes text" }),
    );

    const client = createApiClient({
      baseUrl: "https://example.test",
      getToken: () => "jwt-token-123",
      fetchImpl,
    });

    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    const res = await client.uploadDocument(file, "hi-IN");

    expect(res.status).toBe("completed");
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe("https://example.test/api/documents?language=hi-IN");
    expect(init?.body).toBeInstanceOf(FormData);
    expect(init?.headers).toEqual({
      Authorization: "Bearer jwt-token-123",
    });
  });

  it("calls onUnauthorized on empty 401 body without auto-retrying", async () => {
    const onUnauthorized = vi.fn();
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 }));

    const client = createApiClient({
      baseUrl: "https://example.test",
      getToken: () => "expired",
      onUnauthorized,
      fetchImpl,
    });

    await expect(client.getProgress()).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("parses structured 502 error and never auto-retries POST", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      mockJsonResponse(
        { code: "AI_BUSY", message: "Upstream busy", retryable: true },
        502,
      ),
    );

    const client = createApiClient({
      baseUrl: "https://example.test",
      getToken: () => "tok",
      fetchImpl,
    });

    try {
      await client.submitTurn("11111111-1111-4111-8111-111111111111", {
        clientTurnId: "turn-uuid-1",
        answer: "Chlorophyll absorbs light",
        kind: "ANSWER",
      });
      throw new Error("Expected ApiError");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(getFriendlyErrorMessage(err)).toContain("tutor is busy");
    }
  });

  it("validates GitHub repository URL strictly with Zod", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const client = createApiClient({
      baseUrl: "https://example.test",
      getToken: () => "tok",
      fetchImpl,
    });

    await expect(
      client.startCodebaseJob({
        url: "https://gitlab.com/org/repo",
        mode: "EXPLAIN",
        language: "en-IN",
      }),
    ).rejects.toThrow(/GitHub/);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("revokes previous and cleared audio object URLs", () => {
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    const revokeMock = vi.fn();
    let counter = 0;
    const createMock = vi.fn(() => `blob:test/${++counter}`);

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeMock,
    });

    try {
      const cache = createAudioUrlCache();
      const u1 = cache.set("open", new Blob(["a"], { type: "audio/mpeg" }));
      expect(u1).toBe("blob:test/1");
      expect(cache.get("open")).toBe("blob:test/1");

      cache.set("open", new Blob(["b"], { type: "audio/mpeg" }));
      expect(revokeMock).toHaveBeenCalledWith("blob:test/1");

      cache.clear();
      expect(revokeMock).toHaveBeenCalledWith("blob:test/2");
      expect(cache.get("open")).toBeUndefined();
    } finally {
      Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        writable: true,
        value: originalCreate,
      });
      Object.defineProperty(URL, "revokeObjectURL", {
        configurable: true,
        writable: true,
        value: originalRevoke,
      });
    }
  });
});
