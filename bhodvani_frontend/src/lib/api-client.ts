import { z } from "zod";
import { env } from "@/lib/env";
import {
  apiErrorBodySchema,
  documentResponseSchema,
  dueReviewsListSchema,
  explainRequestSchema,
  explainResponseSchema,
  googleAuthRequestSchema,
  healthResponseSchema,
  languageRequestSchema,
  otpSendRequestSchema,
  otpVerifyRequestSchema,
  portfolioResponseSchema,
  profileRequestSchema,
  profileSchema,
  progressResponseSchema,
  repoRequestSchema,
  repoResponseSchema,
  reportResponseSchema,
  reviewAnswerRequestSchema,
  reviewQuestionRequestSchema,
  reviewQuestionResponseSchema,
  reviewResultSchema,
  sessionResponseSchema,
  sessionsListSchema,
  speakRequestSchema,
  tokenResponseSchema,
  transcriptResponseSchema,
  turnRequestSchema,
  turnResponseSchema,
  turnsListSchema,
  createSessionRequestSchema,
  type CreateSessionRequest,
  type DocumentResponse,
  type DueReview,
  type ExplainRequest,
  type ExplainResponse,
  type HealthResponse,
  type PortfolioResponse,
  type Profile,
  type ProgressResponse,
  type RepoRequest,
  type RepoResponse,
  type ReportResponse,
  type ReviewAnswerRequest,
  type ReviewQuestionRequest,
  type ReviewQuestionResponse,
  type ReviewResult,
  type SessionResponse,
  type SpeakRequest,
  type TokenResponse,
  type TranscriptResponse,
  type TurnRequest,
  type TurnResponse,
} from "@/lib/schemas";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;
  readonly isNetworkError: boolean;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    retryable?: boolean;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.retryable = Boolean(params.retryable);
    this.isNetworkError = Boolean(params.isNetworkError);
  }
}

export function getFriendlyErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return "You appear to be offline. Check your connection and try again.";
    }
    switch (error.status) {
      case 401:
        return "Your session has expired. Please sign in again.";
      case 409:
        return error.message || "This step needs fresh data. We refreshed the session for you.";
      case 413:
        return "That file is too large. Please upload a file up to 10 MB.";
      case 415:
        return "That file type is not supported. Use PDF, DOCX, PNG, JPG, TXT, or MD.";
      case 429:
        return error.message || "You have reached a temporary limit or another job is running. Please try again later.";
      case 502:
        return error.retryable
          ? "The tutor is busy right now. Tap retry when you are ready."
          : "The tutor is busy right now. Please try again in a moment.";
      default:
        return error.message || "Something went wrong. Please try again.";
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

export interface ApiClientOptions {
  baseUrl?: string;
  getToken: () => string | null;
  onUnauthorized?: () => void;
  fetchImpl?: typeof fetch;
}

/**
 * Single typed Bodhvani API client.
 * - Sends ONLY `Authorization: Bearer <token>` and `Content-Type` headers (CORS rule).
 * - Never auto-retries requests (every AI call costs credits).
 * - Never calls `/api/dev/chat`.
 */
export function createApiClient(options: ApiClientOptions) {
  const baseUrl = (options.baseUrl ?? env.apiUrl).replace(/\/+$/, "");
  const fetchFn = options.fetchImpl ?? fetch;

  async function requestRaw(
    path: string,
    init: {
      method?: "GET" | "POST" | "PATCH" | "DELETE";
      json?: unknown;
      formData?: FormData;
      auth?: boolean;
      signal?: AbortSignal;
    } = {},
  ): Promise<Response> {
    const method = init.method ?? "GET";
    const headers: Record<string, string> = {};

    if (init.auth !== false) {
      const token = options.getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let body: BodyInit | undefined;
    if (init.formData) {
      // Omit Content-Type so the browser sets the multipart boundary.
      body = init.formData;
    } else if (init.json !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.json);
    }

    let response: Response;
    try {
      response = await fetchFn(`${baseUrl}${path}`, {
        method,
        headers,
        body,
        signal: init.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      throw new ApiError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Unable to reach Bodhvani. Check your internet connection.",
        retryable: true,
        isNetworkError: true,
      });
    }

    if (response.status === 401) {
      options.onUnauthorized?.();
      throw new ApiError({
        status: 401,
        code: "UNAUTHORIZED",
        message: "Your session has expired. Please sign in again.",
        retryable: false,
      });
    }

    if (!response.ok) {
      const parsed = await parseErrorBody(response);
      throw new ApiError({
        status: response.status,
        code: parsed.code ?? `HTTP_${response.status}`,
        message: parsed.message ?? defaultStatusMessage(response.status),
        retryable: parsed.retryable ?? (response.status === 502 || response.status === 503),
      });
    }

    return response;
  }

  async function requestJson<T>(
    path: string,
    schema: z.ZodType<T, z.ZodTypeDef, unknown>,
    init?: Parameters<typeof requestRaw>[1],
  ): Promise<T> {
    const response = await requestRaw(path, init);
    const data: unknown = await response.json();
    const result = schema.safeParse(data);
    if (!result.success) {
      throw new ApiError({
        status: response.status,
        code: "INVALID_RESPONSE",
        message: "Received an unexpected response format from the server.",
        retryable: false,
      });
    }
    return result.data;
  }

  return {
    /* ----------------------------- Health --------------------------------- */
    health(signal?: AbortSignal): Promise<HealthResponse> {
      return requestJson("/api/health", healthResponseSchema, { auth: false, signal });
    },

    /* ------------------------------ Auth ---------------------------------- */
    loginWithGoogle(idToken: string): Promise<TokenResponse> {
      const payload = googleAuthRequestSchema.parse({ idToken });
      return requestJson("/api/auth/google", tokenResponseSchema, {
        method: "POST",
        json: payload,
        auth: false,
      });
    },

    async sendOtp(email: string): Promise<void> {
      if (!import.meta.env.DEV) {
        throw new ApiError({
          status: 404,
          code: "OTP_DISABLED",
          message: "Email OTP sign-in is only available in local development.",
        });
      }
      const payload = otpSendRequestSchema.parse({ email });
      await requestRaw("/api/auth/otp/send", {
        method: "POST",
        json: payload,
        auth: false,
      });
    },

    verifyOtp(email: string, code: string): Promise<TokenResponse> {
      if (!import.meta.env.DEV) {
        throw new ApiError({
          status: 404,
          code: "OTP_DISABLED",
          message: "Email OTP sign-in is only available in local development.",
        });
      }
      const payload = otpVerifyRequestSchema.parse({ email, code });
      return requestJson("/api/auth/otp/verify", tokenResponseSchema, {
        method: "POST",
        json: payload,
        auth: false,
      });
    },

    /* ---------------------------- Sessions -------------------------------- */
    createSession(input: CreateSessionRequest): Promise<SessionResponse> {
      const payload = createSessionRequestSchema.parse(input);
      return requestJson("/api/sessions", sessionResponseSchema, {
        method: "POST",
        json: payload,
      });
    },

    listSessions(signal?: AbortSignal): Promise<SessionResponse[]> {
      return requestJson("/api/sessions", sessionsListSchema, { signal });
    },

    getSession(sessionId: string, signal?: AbortSignal): Promise<SessionResponse> {
      return requestJson(`/api/sessions/${encodeURIComponent(sessionId)}`, sessionResponseSchema, {
        signal,
      });
    },

    async deleteSession(sessionId: string): Promise<void> {
      await requestRaw(`/api/sessions/${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      });
    },

    changeSessionLanguage(sessionId: string, language: string): Promise<SessionResponse> {
      const payload = languageRequestSchema.parse({ language });
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/language`,
        sessionResponseSchema,
        { method: "PATCH", json: payload },
      );
    },

    /* ------------------------------ Turns --------------------------------- */
    listTurns(sessionId: string, signal?: AbortSignal): Promise<TurnResponse[]> {
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/turns`,
        turnsListSchema,
        { signal },
      );
    },

    submitTurn(sessionId: string, input: TurnRequest): Promise<TurnResponse> {
      const payload = turnRequestSchema.parse(input);
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/turns`,
        turnResponseSchema,
        { method: "POST", json: payload },
      );
    },

    completeSession(sessionId: string): Promise<ReportResponse> {
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/complete`,
        reportResponseSchema,
        { method: "POST" },
      );
    },

    getReport(sessionId: string, signal?: AbortSignal): Promise<ReportResponse> {
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/report`,
        reportResponseSchema,
        { signal },
      );
    },

    /* ------------------------------ Voice --------------------------------- */
    async fetchOpeningAudio(sessionId: string, signal?: AbortSignal): Promise<Blob> {
      const res = await requestRaw(
        `/api/sessions/${encodeURIComponent(sessionId)}/audio`,
        { method: "POST", signal },
      );
      return res.blob();
    },

    async fetchTurnAudio(
      sessionId: string,
      turnId: string,
      signal?: AbortSignal,
    ): Promise<Blob> {
      const res = await requestRaw(
        `/api/sessions/${encodeURIComponent(sessionId)}/turns/${encodeURIComponent(turnId)}/audio`,
        { method: "POST", signal },
      );
      return res.blob();
    },

    transcribeAudio(
      sessionId: string,
      file: File | Blob,
      filename = "recording.webm",
      signal?: AbortSignal,
    ): Promise<TranscriptResponse> {
      const formData = new FormData();
      formData.append("file", file, file instanceof File ? file.name : filename);
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/transcribe`,
        transcriptResponseSchema,
        { method: "POST", formData, signal },
      );
    },

    async speak(
      sessionId: string,
      input: SpeakRequest,
      signal?: AbortSignal,
    ): Promise<Blob> {
      const payload = speakRequestSchema.parse(input);
      const res = await requestRaw(
        `/api/sessions/${encodeURIComponent(sessionId)}/speak`,
        { method: "POST", json: payload, signal },
      );
      return res.blob();
    },

    /* -------------------------- Study helper ------------------------------ */
    explain(sessionId: string, input: ExplainRequest): Promise<ExplainResponse> {
      const payload = explainRequestSchema.parse(input);
      return requestJson(
        `/api/sessions/${encodeURIComponent(sessionId)}/explain`,
        explainResponseSchema,
        { method: "POST", json: payload },
      );
    },

    /* ---------------------------- Documents ------------------------------- */
    uploadDocument(
      file: File,
      language: string,
      signal?: AbortSignal,
    ): Promise<DocumentResponse> {
      const formData = new FormData();
      formData.append("file", file, file.name);
      return requestJson(
        `/api/documents?language=${encodeURIComponent(language)}`,
        documentResponseSchema,
        { method: "POST", formData, signal },
      );
    },

    getDocumentStatus(jobId: string, signal?: AbortSignal): Promise<DocumentResponse> {
      return requestJson(
        `/api/documents/${encodeURIComponent(jobId)}`,
        documentResponseSchema,
        { signal },
      );
    },

    /* ---------------------------- Codebase -------------------------------- */
    async startCodebaseJob(input: RepoRequest): Promise<RepoResponse> {
      const payload = repoRequestSchema.parse(input);
      return requestJson("/api/codebase", repoResponseSchema, {
        method: "POST",
        json: payload,
      });
    },

    getCodebaseJob(jobId: string, signal?: AbortSignal): Promise<RepoResponse> {
      return requestJson(
        `/api/codebase/${encodeURIComponent(jobId)}`,
        repoResponseSchema,
        { signal },
      );
    },

    /* ---------------------------- Reviews --------------------------------- */
    listDueReviews(signal?: AbortSignal): Promise<DueReview[]> {
      return requestJson("/api/reviews/due", dueReviewsListSchema, { signal });
    },

    getReviewQuestion(input: ReviewQuestionRequest): Promise<ReviewQuestionResponse> {
      const payload = reviewQuestionRequestSchema.parse(input);
      return requestJson("/api/reviews/question", reviewQuestionResponseSchema, {
        method: "POST",
        json: payload,
      });
    },

    submitReview(input: ReviewAnswerRequest): Promise<ReviewResult> {
      const payload = reviewAnswerRequestSchema.parse(input);
      return requestJson("/api/reviews", reviewResultSchema, {
        method: "POST",
        json: payload,
      });
    },

    /* ------------------------ Progress & Profile -------------------------- */
    getProgress(signal?: AbortSignal): Promise<ProgressResponse> {
      return requestJson("/api/progress", progressResponseSchema, { signal });
    },

    getProfile(signal?: AbortSignal): Promise<Profile> {
      return requestJson("/api/profile", profileSchema, { signal });
    },

    updateProfile(preferredLanguage: string): Promise<Profile> {
      const payload = profileRequestSchema.parse({ preferredLanguage });
      return requestJson("/api/profile", profileSchema, {
        method: "PATCH",
        json: payload,
      });
    },

    getPortfolio(signal?: AbortSignal): Promise<PortfolioResponse> {
      return requestJson("/api/profile/portfolio", portfolioResponseSchema, { signal });
    },
  };
}

export type BodhvaniApiClient = ReturnType<typeof createApiClient>;

async function parseErrorBody(
  response: Response,
): Promise<{ code?: string; message?: string; retryable?: boolean }> {
  const text = await response.text().catch(() => "");
  if (!text) return {};
  try {
    const json: unknown = JSON.parse(text);
    const parsed = apiErrorBodySchema.safeParse(json);
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

function defaultStatusMessage(status: number): string {
  switch (status) {
    case 409:
      return "This action conflicts with the current state.";
    case 413:
      return "File exceeds the 10 MB limit.";
    case 415:
      return "Unsupported file type.";
    case 429:
      return "Limit reached or a job is already running.";
    case 502:
      return "The tutor is busy right now.";
    default:
      return `Request failed (${status}).`;
  }
}

/**
 * Caches generated MP3 Blob object URLs per key so replay costs nothing,
 * and revokes all URLs cleanly when leaving a screen.
 */
export function createAudioUrlCache() {
  const cache = new Map<string, string>();
  return {
    get(key: string): string | undefined {
      return cache.get(key);
    },
    set(key: string, blob: Blob): string {
      const existing = cache.get(key);
      if (existing) {
        URL.revokeObjectURL(existing);
      }
      const url = URL.createObjectURL(blob);
      cache.set(key, url);
      return url;
    },
    clear(): void {
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    },
  };
}
