import { z } from "zod";

export const levelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);
export type Level = z.infer<typeof levelSchema>;

export const sessionModeSchema = z.enum(["TUTOR", "TEACH"]);
export type SessionMode = z.infer<typeof sessionModeSchema>;

export const sessionStatusSchema = z.enum(["ACTIVE", "COMPLETED"]);
export type SessionStatus = z.infer<typeof sessionStatusSchema>;

export const turnKindSchema = z.enum(["ANSWER", "HINT", "DONT_KNOW"]);
export type TurnKind = z.infer<typeof turnKindSchema>;

export const turnActionSchema = z.enum(["HINT", "NEXT", "FINISH"]);
export type TurnAction = z.infer<typeof turnActionSchema>;

export const conceptStateSchema = z.enum(["UNDERSTOOD", "TAKING_SHAPE", "REVISIT"]);
export type ConceptState = z.infer<typeof conceptStateSchema>;

export const speakStyleSchema = z.enum(["TEACHER", "STORY", "KIDS"]);
export type SpeakStyle = z.infer<typeof speakStyleSchema>;

export const explainModeSchema = z.enum([
  "EXPLAIN",
  "SUMMARIZE",
  "STUDY_PLAN",
  "STORY",
  "ANALOGY",
]);
export type ExplainMode = z.infer<typeof explainModeSchema>;

export const repoModeSchema = z.enum(["EXPLAIN", "DOCS"]);
export type RepoMode = z.infer<typeof repoModeSchema>;

export const badgeCodeSchema = z.enum([
  "FIRST_SESSION",
  "SESSIONS_10",
  "STREAK_3",
  "STREAK_7",
  "MASTER",
  "EXPLORER",
  "POLYGLOT",
  "CURIOUS",
]);
export type BadgeCode = z.infer<typeof badgeCodeSchema>;

export const GITHUB_REPO_URL_PATTERN =
  /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/;

/* ------------------------------ Error body -------------------------------- */

export const apiErrorBodySchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
  retryable: z.boolean().optional(),
});
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;

/* -------------------------------- Auth ------------------------------------ */

export const tokenResponseSchema = z.object({
  token: z.string().min(1),
});
export type TokenResponse = z.infer<typeof tokenResponseSchema>;

export const healthResponseSchema = z.object({
  status: z.string(),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const googleAuthRequestSchema = z.object({
  idToken: z.string().min(1),
});

export const otpSendRequestSchema = z.object({
  email: z.string().email().max(254),
});

export const otpVerifyRequestSchema = z.object({
  email: z.string().email().max(254),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

/* ------------------------------ Sessions ---------------------------------- */

export const createSessionRequestSchema = z.object({
  topic: z.string().trim().min(1, "Enter a topic").max(200, "Keep topic under 200 characters"),
  notes: z.string().max(5000, "Notes are limited to 5000 characters").optional(),
  language: z.string().min(1),
  level: levelSchema,
  maxTurns: z.number().int().min(3).max(12),
  mode: sessionModeSchema,
});
export type CreateSessionRequest = z.infer<typeof createSessionRequestSchema>;

export const sessionResponseSchema = z.object({
  id: z.string().uuid(),
  topic: z.string(),
  language: z.string(),
  level: levelSchema,
  maxTurns: z.number().int(),
  status: sessionStatusSchema,
  openingQuestion: z.string().nullable().optional(),
  concepts: z.array(z.string()).default([]),
  createdAt: z.string(),
  mode: sessionModeSchema.optional().default("TUTOR"),
});
export type SessionResponse = z.infer<typeof sessionResponseSchema>;

export const sessionsListSchema = z.array(sessionResponseSchema);

export const languageRequestSchema = z.object({
  language: z.string().min(1),
});

/* -------------------------------- Turns ----------------------------------- */

export const turnRequestSchema = z.object({
  clientTurnId: z.string().min(1).max(100),
  answer: z.string().max(2000, "Keep your answer under 2000 characters").optional(),
  kind: turnKindSchema,
});
export type TurnRequest = z.infer<typeof turnRequestSchema>;

export const turnResponseSchema = z.object({
  turnId: z.string().uuid(),
  turnNo: z.number().int(),
  answer: z.string().nullable().optional(),
  feedback: z.string().nullable().optional(),
  action: turnActionSchema,
  question: z.string().nullable().optional(),
  concept: z.string().nullable().optional(),
  turnsLeft: z.number().int(),
});
export type TurnResponse = z.infer<typeof turnResponseSchema>;

export const turnsListSchema = z.array(turnResponseSchema);

/* -------------------------------- Report ---------------------------------- */

export const conceptReportSchema = z.object({
  name: z.string(),
  state: conceptStateSchema,
  evidence: z.string().nullable().optional(),
});
export type ConceptReport = z.infer<typeof conceptReportSchema>;

export const reportResponseSchema = z.object({
  sessionId: z.string().uuid(),
  concepts: z.array(conceptReportSchema).default([]),
  recallQuestions: z.array(z.string()).default([]),
  nextTopic: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type ReportResponse = z.infer<typeof reportResponseSchema>;

/* -------------------------------- Voice ----------------------------------- */

export const transcriptResponseSchema = z.object({
  transcript: z.string(),
});
export type TranscriptResponse = z.infer<typeof transcriptResponseSchema>;

export const speakRequestSchema = z.object({
  text: z.string().min(1).max(2500),
  style: speakStyleSchema,
});
export type SpeakRequest = z.infer<typeof speakRequestSchema>;

/* ----------------------------- Study helper ------------------------------- */

export const explainRequestSchema = z.object({
  mode: explainModeSchema,
  question: z.string().max(1000).optional(),
});
export type ExplainRequest = z.infer<typeof explainRequestSchema>;

export const explainResponseSchema = z.object({
  explanation: z.string(),
  diagram: z.string().nullable().optional(),
});
export type ExplainResponse = z.infer<typeof explainResponseSchema>;

/* ------------------------------ Documents --------------------------------- */

export const documentResponseSchema = z.object({
  jobId: z.string().nullable().optional(),
  status: z.string(),
  text: z.string().nullable().optional(),
});
export type DocumentResponse = z.infer<typeof documentResponseSchema>;

/* ------------------------------ Codebase ---------------------------------- */

export const repoRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .regex(
      GITHUB_REPO_URL_PATTERN,
      "Enter a public GitHub repository URL like https://github.com/owner/repo",
    ),
  mode: repoModeSchema,
  language: z.string().min(1),
});
export type RepoRequest = z.infer<typeof repoRequestSchema>;

export const repoResponseSchema = z.object({
  jobId: z.string(),
  status: z.string(),
  markdown: z.string().nullable().optional(),
  filesRead: z.number().int().nullable().optional(),
  filesSkipped: z.number().int().nullable().optional(),
});
export type RepoResponse = z.infer<typeof repoResponseSchema>;

/* ------------------------------- Reviews ---------------------------------- */

export const dueReviewSchema = z.object({
  sessionId: z.string().uuid(),
  topic: z.string(),
  concept: z.string(),
  language: z.string(),
  stage: z.number().int(),
});
export type DueReview = z.infer<typeof dueReviewSchema>;

export const dueReviewsListSchema = z.array(dueReviewSchema);

export const reviewQuestionRequestSchema = z.object({
  sessionId: z.string().uuid(),
  concept: z.string().min(1),
});
export type ReviewQuestionRequest = z.infer<typeof reviewQuestionRequestSchema>;

export const reviewQuestionResponseSchema = z.object({
  question: z.string(),
});
export type ReviewQuestionResponse = z.infer<typeof reviewQuestionResponseSchema>;

export const reviewAnswerRequestSchema = z.object({
  sessionId: z.string().uuid(),
  concept: z.string().min(1),
  question: z.string().min(1).max(1000),
  answer: z.string().min(1).max(2000),
});
export type ReviewAnswerRequest = z.infer<typeof reviewAnswerRequestSchema>;

export const reviewResultSchema = z.object({
  correct: z.boolean(),
  feedback: z.string(),
  mastered: z.boolean(),
  nextDueAt: z.string().nullable().optional(),
});
export type ReviewResult = z.infer<typeof reviewResultSchema>;

/* ------------------------- Progress & Profile ----------------------------- */

export const badgeSchema = z.object({
  code: z.string(),
  title: z.string(),
  current: z.number().int(),
  target: z.number().int(),
  unlocked: z.boolean(),
});
export type Badge = z.infer<typeof badgeSchema>;

export const progressResponseSchema = z.object({
  xp: z.number().int(),
  level: z.number().int(),
  xpToNextLevel: z.number().int(),
  streak: z.number().int(),
  longestStreak: z.number().int(),
  studiedToday: z.boolean(),
  completedSessions: z.number().int(),
  badges: z.array(badgeSchema).default([]),
});
export type ProgressResponse = z.infer<typeof progressResponseSchema>;

export const profileSchema = z.object({
  id: z.string().uuid(),
  email: z.string(),
  preferredLanguage: z.string(),
});
export type Profile = z.infer<typeof profileSchema>;

export const profileRequestSchema = z.object({
  preferredLanguage: z.string().min(1),
});

export const portfolioTopicSchema = z.object({
  topic: z.string(),
  language: z.string(),
  completedAt: z.string(),
  understood: z.array(conceptReportSchema).default([]),
  toRevisit: z.array(z.string()).default([]),
});
export type PortfolioTopic = z.infer<typeof portfolioTopicSchema>;

export const portfolioResponseSchema = z.object({
  email: z.string(),
  preferredLanguage: z.string(),
  progress: progressResponseSchema,
  conceptsUnderstood: z.number().int(),
  topics: z.array(portfolioTopicSchema).default([]),
});
export type PortfolioResponse = z.infer<typeof portfolioResponseSchema>;
