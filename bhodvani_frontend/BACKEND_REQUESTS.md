# Backend Requests & OpenAPI Notes

Items discovered while integrating against `api-docs.json` and reading the backend controllers (read-only). No backend changes were made by the frontend.

1. **`POST /api/documents?language=xx-IN` OpenAPI content type mismatch**
   - `api-docs.json` declares `requestBody.content["application/json"]`, whereas `DocumentController` expects `multipart/form-data` with field name `file` and query param `language`.
   - Frontend workaround: sends `FormData` with field `file` and omits the `Content-Type` header so the browser sets the multipart boundary.

2. **Confirm `GET /api/sessions/{id}` and `TurnResponse` nullability**
   - Schema marks fields as optional without `nullable: true`. In `TurnService`, `nextQuestion` is `null` when `action` is `FINISH`. In `ReportService`, `evidence` is `null` when state is `REVISIT`. In `ReviewService`, `nextDueAt` is `null` when `mastered` is `true`.
   - Frontend workaround: parses these fields defensively as optional/nullable in Zod.

3. **Streak calendar dates missing from `GET /api/progress`**
   - `ProgressService` computes `streak`, `longestStreak`, and `studiedToday` (`Asia/Kolkata`) from a `TreeSet<LocalDate>`, but does not return the list of dates (`studiedDates[]`).
   - Requested addition: include `studiedDates: string[]` (ISO dates) in `ProgressResponse` so the **Me** screen can render an exact streak calendar including review-only days.
   - Frontend workaround until added: show completed-session dates from `GET /api/profile/portfolio` (`topics[].completedAt`) and note that review-only days are not included.

4. **Review-day streak tracking quirk in `ProgressService`**
   - In `ProgressService.java`, reviews are iterated inside the loop only for `COMPLETED` sessions (which is fine since reports require completion), so review-only days work *once* a session is completed. Confirmed safe to mention alongside #3.

5. **Per-session XP delta / badge unlocks not returned by `POST /api/sessions/{id}/complete`**
   - Completing returns `ReportResponse` only (no `xpEarned`, `newLevel`, or `unlockedBadges`).
   - Frontend workaround: fetch `GET /api/progress` before and after completing a session and diff the real server values.

6. **No upcoming (non-due) reviews endpoint**
   - `GET /api/reviews/due` returns only items where `dueAt <= now`. Future Day 3 / Day 7 scheduled reviews are not exposed.
   - Requested addition: `GET /api/reviews/upcoming` returning `{sessionId, topic, concept, language, stage, nextDueAt}`.
   - Frontend workaround: group due reviews by `stage` (0 → Day 1, 1 → Day 3, 2 → Day 7) and show empty/completed state for days with no due items.

7. **No `kind` field on `TurnResponse`**
   - `GET /api/sessions/{id}/turns` returns `{turnId, turnNo, answer, feedback, action, question, concept, turnsLeft}` without `kind` (`ANSWER | HINT | DONT_KNOW`).
   - Frontend workaround: track `kind` per `turnId` in client state during live sessions; fall back to non-empty `answer` after reload.

8. **No `completedAt` on `SessionResponse`**
   - `GET /api/sessions` returns `createdAt` only (`completedAt` appears in `PortfolioResponse.topics[]`).

9. **No curriculum/ordered path endpoint**
   - Sessions are independent user-created topics with `concepts[]` and `ReportResponse.nextTopic`. There is no backend world/path dependency graph.
   - Frontend workaround: build the winding path from real sessions, concepts, due revisions, and `nextTopic` suggestions.

10. **Custom TTS speakers mapped for `hi-IN` and English only**
    - `AudioService.speakStyled` selects Hindi speakers for `hi-IN` and English speakers for all other languages (still passes `language` code to `SarvamTtsClient`). Worth confirming voice quality across the other 9 Indian languages before hackathon demo.

11. **In-memory job tracking for Documents & Codebase**
    - `DocumentService.owners` and `RepoService.jobs/owners` are in-memory `ConcurrentHashMap`s (reset on server restart). Frontend will handle `404` during polling gracefully.

12. **Confirm OpenAPI server URL & CORS origins**
    - `api-docs.json` lists `http://localhost:8089`. Production is `https://bodhvani.duckdns.org` (`VITE_API_URL`), and `SecurityConfig` allows `app.frontend-origin` (dev: `http://localhost:5173`) with headers `Authorization` and `Content-Type` only.

13. **`SecurityConfig.filterChain` defines `CorsConfigurationSource` without `.cors(...)` + single-origin only**
    - `SecurityConfig.java` exposes a `@Bean CorsConfigurationSource` using `List.of(origin)` (single `FRONTEND_ORIGIN` value, not comma-separated), and `filterChain` omits `.cors(Customizer.withDefaults())` (no `WebMvcConfigurer` found). Verify live cross-origin preflight requests from your deployed frontend origin and local `http://localhost:5173` before demo day.

14. **`POST /api/documents` returns `jobId: null` for `.txt` and `.md` uploads**
    - `DocumentService.java` returns `new DocumentTextResponse(null, "completed", text)` for immediate TXT/MD parsing. Frontend Zod schema updated to accept `jobId: string | null | undefined`.

15. **No `POST /api/auth/register` or password-based sign-up endpoint**
    - `AuthController` supports Google Identity Services (`POST /api/auth/google`), which automatically creates a new `Profile` on first sign-in (`JwtService.tokenFor` uses `findByEmail().orElseGet(...)`). Frontend provides both **Log in** (`/login`) and **Sign up** (`/signup`) views sharing the Google flow honestly without faking separate email/password accounts.
