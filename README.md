<div align="center">

<img src="docs/readme/main/hero.svg" alt="Bodhvani: kinetic title, voice waveform and Indian language scripts" width="100%" />

# BODHVANI

### Explain it aloud. See what you understand.

**A voice-first Socratic learning app in 11 Indian language options.**

[Live application](https://bodhvani--an-ai-learning-assistant.shashank07-dev.workers.dev) ·
[Live API](https://bodhvani.duckdns.org/api/health) ·
[Source repository](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant)

Built for the **Sarvam AI Hackathon**.

</div>

<p align="center">
  <img src="docs/readme/main/divider.svg" alt="Animated waveform divider" width="100%" />
</p>

## Contents

- [Overview](#overview)
- [The problem and the approach](#the-problem-and-the-approach)
- [What is implemented](#what-is-implemented)
- [Supported languages](#supported-languages)
- [How a learning session works](#how-a-learning-session-works)
- [Voice and Sarvam AI pipeline](#voice-and-sarvam-ai-pipeline)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Authentication](#authentication)
- [Database model](#database-model)
- [API reference](#api-reference)
- [Security notes](#security-notes)
- [Repository structure](#repository-structure)
- [Local development](#local-development)
- [Configuration](#configuration)
- [Tests and verification](#tests-and-verification)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Related documentation](#related-documentation)
- [Author and credits](#author-and-credits)

---

## Overview

**Bodhvani** brings together *Bodh* (बोध — understanding) and *Vani* (वाणी — voice). It is designed around a simple learning principle: understanding is stronger when a learner can explain an idea independently.

Rather than acting only as an answer generator, Bodhvani guides a learner through a topic using questions, spoken or typed answers, hints, feedback and a final learning report. Its backend also supports concept revision, learning progress, document extraction and public GitHub repository explanations.

The repository contains two applications:

- `bhodvani_frontend/` — React 19 + TypeScript + Vite browser application.
- `bhodvani _backend/` — Java 21 + Spring Boot REST API.

The frontend calls the Bodhvani API; it does **not** call Sarvam directly. Sarvam credentials and provider requests remain on the backend.

<p align="center">
  <img src="docs/readme/main/problem-solution.svg" alt="Animation showing passive memorisation changing into active explanation" width="100%" />
</p>

## The problem and the approach

Consuming information is not the same as understanding it. A learner may recognise a definition or follow a tutorial yet struggle to explain the concept, connect it to another idea or answer a follow-up question.

Bodhvani turns learning into an active exchange:

| Passive pattern | Bodhvani interaction |
|---|---|
| Read an explanation | Explain the idea in your own words |
| Memorise a definition | Answer a reasoning question |
| Get the answer immediately | Receive a hint or a follow-up |
| Finish a lesson | Review a report of demonstrated understanding |
| Forget after a session | Revisit concepts through spaced revision |

The backend supports two interview modes:

- **TUTOR** — the AI tutor asks questions and guides the learner.
- **TEACH** — the learner explains a topic while the AI responds as a curious learner.

The sample conversations and illustrations in this README are explanatory examples, not recorded user sessions.

## What is implemented

The following distinctions are important: the backend feature set and the currently deployed frontend experience are not identical.

### Frontend

The React frontend includes:

- 11 language choices with native-script labels.
- Google sign-in through Google Identity Services and a backend token endpoint.
- Two-step onboarding for language selection and a locally saved first-topic draft.
- Learning session setup with topic notes, level, mode and selectable turn count.
- Voice interview UI with tap-to-record / tap-to-stop, a 30-second recording countdown, waveform visualisation, editable transcript and typed-answer alternative.
- Tutor actions such as **Hint** and **Not sure yet**.
- Audio playback for opening prompts and tutor turns.
- Session history and learning path.
- Progress and profile API integration.
- GitHub codebase explorer with repository input, `EXPLAIN` mode, file tree, analysis-job polling and Markdown rendering.
- Dark and light themes.
- PWA configuration with automatic service-worker updates and network-only API handling.

Some destinations are ready/empty states rather than complete user workflows. The frontend README's Roadmap section describes these precisely.

### Backend

The Java backend includes:

- Socratic session planning and interview orchestration.
- `TUTOR` and `TEACH` interview modes.
- Turn history and idempotent turn submission using `clientTurnId`.
- Sarvam chat, speech-to-text and text-to-speech clients.
- Document text extraction and asynchronous Sarvam Document AI processing.
- Public GitHub repository archive analysis in `EXPLAIN` and `DOCS` modes.
- Evidence-checked concept reports.
- Spaced review scheduling with configurable intervals (default `1,3,7` days).
- XP, levels, streaks and badge calculations.
- Google ID-token validation and application JWT issuance.
- Optional email OTP authentication (disabled in the production Compose configuration).
- PostgreSQL persistence and Flyway migrations.

### Status snapshot

| Area | Repository evidence / status |
|---|---|
| React frontend | Implemented; see frontend README |
| Spring Boot backend | Implemented |
| PostgreSQL + Flyway | Implemented; six migration files documented by backend README |
| Sarvam chat / STT / TTS | Implemented in backend clients |
| Document AI | Implemented as asynchronous job flow |
| GitHub codebase analysis | Implemented for public repositories |
| Spaced revision | Implemented; default intervals are 1, 3 and 7 days |
| XP / levels / badges | Implemented in backend |
| Frontend revision page | Placeholder / ready state |
| Frontend teach-back page | Placeholder / ready state |
| Persistent background job queue | Not implemented; job state is in memory |
| Broad automated test coverage | Not established; backend README reports one context-load test |
| Full accessibility audit | Not established |

No user counts, performance benchmarks, accuracy scores or learning-outcome metrics are claimed here.

<p align="center">
  <img src="docs/readme/main/learning-loop.svg" alt="Animated learning loop from choosing a topic through explaining, XP, report and day 1, 3 and 7 revision" width="100%" />
</p>

## Supported languages

Bodhvani's backend language enum and frontend language selector expose these 11 options:

| Language | Code | Native script |
|---|---|---|
| English (India) | `en-IN` | English |
| Hindi | `hi-IN` | हिन्दी |
| Bengali | `bn-IN` | বাংলা |
| Tamil | `ta-IN` | தமிழ் |
| Telugu | `te-IN` | తెలుగు |
| Kannada | `kn-IN` | ಕನ್ನಡ |
| Malayalam | `ml-IN` | മലയാളം |
| Marathi | `mr-IN` | मराठी |
| Gujarati | `gu-IN` | ગુજરાતી |
| Punjabi | `pa-IN` | ਪੰਜਾਬੀ |
| Odia | `od-IN` | ଓଡ଼ିଆ |

The chosen language is associated with the learning session and is used by the backend for prompts, feedback, reports, revision questions and speech requests. Language support in the application does not imply that every Sarvam voice/speaker combination has been independently quality-tested; see [Known limitations](#known-limitations).

## How a learning session works

1. The learner chooses a topic, notes, language, difficulty, mode and turn limit.
2. The backend creates a session and asks the AI to prepare a concept plan and opening question.
3. The learner responds by voice or text.
4. For voice, the backend transcribes the uploaded audio using Sarvam STT.
5. The backend evaluates the learner's answer and selects a conversation action: `HINT`, `NEXT` or `FINISH`.
6. The learner continues until the session is finished or the configured turn limit is reached.
7. The backend generates a report and checks whether the model's quoted evidence appears in the learner's recorded answers.
8. Concepts can be placed into spaced revision.

<p align="center">
  <img src="docs/readme/main/voice-pipeline.svg" alt="Voice pipeline from browser microphone to speech recognition, Socratic tutor and synthesized speech" width="100%" />
</p>

### Session sequence

```mermaid
sequenceDiagram
    autonumber
    actor Learner
    participant UI as React frontend
    participant API as Spring Boot API
    participant DB as PostgreSQL
    participant STT as Sarvam STT
    participant LLM as Sarvam Chat
    participant TTS as Sarvam TTS

    Learner->>UI: Choose topic, language and mode
    UI->>API: POST /api/sessions
    API->>LLM: Generate concept plan and opening question
    API->>DB: Save session
    API-->>UI: Session + opening question

    opt Voice answer
        Learner->>UI: Record audio
        UI->>API: POST /api/sessions/{id}/transcribe
        API->>STT: Audio + session language
        STT-->>API: Transcript
        API-->>UI: Transcript
    end

    Learner->>UI: Submit answer / hint / not-sure action
    UI->>API: POST /api/sessions/{id}/turns
    API->>DB: Read session and previous turns
    API->>LLM: Evaluate response and choose next action
    API->>DB: Persist turn
    API-->>UI: Feedback + next question

    opt Play tutor speech
        UI->>API: POST /api/sessions/{id}/turns/{turnId}/audio
        API->>TTS: Text + language
        TTS-->>API: Encoded audio
        API-->>UI: audio/mpeg
    end

    Learner->>UI: Complete session
    UI->>API: POST /api/sessions/{id}/complete
    API->>LLM: Generate concept report
    API->>DB: Verify evidence and persist report
    API-->>UI: Learning report
```

### Report states

| State | Meaning |
|---|---|
| `UNDERSTOOD` | The learner demonstrated understanding |
| `TAKING_SHAPE` | Some understanding is visible, but more work is needed |
| `REVISIT` | Evidence is insufficient or the concept needs another pass |

The report service checks quoted evidence against saved learner answers. If the evidence cannot be found in those answers, the concept is conservatively marked `REVISIT`.

### Revision and progress

The default revision schedule is configurable through `REVIEW_INTERVALS` and defaults to:

- Day 1 — first revision
- Day 3 — second revision
- Day 7 — third revision

The backend's documented XP rules are:

| Activity | XP |
|---|---:|
| Each `ANSWER` turn | 10 |
| Completed session | 30 |
| Passed revision | 20 |
| Each understood concept | 50 |

The documented level formula is `level = xp / 200 + 1` (integer division). Backend progress also includes streaks and badges. Streak calculations use the `Asia/Kolkata` time zone.

<p align="center">
  <img src="docs/readme/main/gamification.svg" alt="Animated XP counter, level progression and badge milestones" width="100%" />
</p>

## Voice and Sarvam AI pipeline

The frontend sends audio and text to the Bodhvani backend. The backend owns provider configuration, API credentials and calls to Sarvam.

| Sarvam capability | Configured model / service | Backend use |
|---|---|---|
| Chat completions | `sarvam-105b` | Session planning, interview turns, reports and explanations |
| Speech-to-text | `saaras:v4` | Transcribe learner audio using the session language |
| Text-to-speech | `bulbul:v4-flash` | Generate MP3 audio for prompts and tutor responses |
| Document AI | Document parsing job API | Extract Markdown/text from supported documents |

The inspected backend clients call these Sarvam endpoints:

- `POST /v1/chat/completions`
- `POST /speech-to-text`
- `POST /text-to-speech`
- `POST /doc-ai/v1/job/parse`
- `GET /doc-ai/v1/job/{id}/status`
- `GET /doc-ai/v1/job/{id}/download-url`

The backend also retrieves the final document result from the signed URL returned by Sarvam; it does not forward its subscription key to that signed-download host.

### Mock mode

The backend supports `SARVAM_MOCK=true`. This uses mock chat behavior, a fixed sample STT transcript, empty TTS bytes and mock document job results. It is useful for exercising some application flows without provider calls; it is **not** a real speech-recognition or speech-generation simulation.

<p align="center">
  <img src="docs/readme/main/architecture.svg" alt="Bodhvani architecture showing browser, Cloudflare, Caddy, Spring Boot, PostgreSQL and Sarvam AI with moving data packets" width="100%" />
</p>

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 19, React DOM | Browser UI |
| Frontend language | TypeScript 5 | Typed application code |
| Build / dev server | Vite 6 | Frontend build and local server |
| Styling | Tailwind CSS 4, CSS custom properties | Layout and design tokens |
| Routing | React Router 7 | Client-side routes |
| Server state | TanStack Query 5 | API data lifecycle |
| Client state | Zustand 5 | Local state |
| Validation | Zod | Runtime schemas |
| UI primitives | Radix UI | Accessible primitives |
| Icons | Lucide React | Interface icons |
| Motion libraries | GSAP, Motion, Anime.js | Interface animation |
| Markdown | React Markdown, remark-gfm | Markdown rendering |
| Diagrams | Mermaid | Diagram rendering |
| PWA | vite-plugin-pwa / Workbox | Service worker and manifest |
| Frontend tests | Vitest, jsdom | Test runner and DOM environment |
| Backend language | Java 21 | Server application |
| Backend framework | Spring Boot 4.1.1 | REST API and dependency injection |
| Persistence | Spring Data JPA / Hibernate | ORM and repositories |
| Database | PostgreSQL | Persistent records |
| Schema migrations | Flyway | Versioned database migrations |
| Security | Spring Security, OAuth2 resource-server support | JWT validation and endpoint security |
| Mail | Spring Boot Mail | Email OTP delivery |
| Build | Maven | Backend dependency and build lifecycle |
| Edge / frontend hosting | Cloudflare | Live frontend URL |
| Backend deployment | AWS EC2 + Docker Compose + Caddy | Backend runtime and HTTPS reverse proxy |

The dependency versions above are taken from the frontend `package.json` and backend `pom.xml` at the inspected repository revision. Deployment details are summarized from the backend documentation and supplied live URLs; they are not a claim that every infrastructure resource has been independently audited.

## System architecture

```mermaid
flowchart LR
    B[Browser / React + TypeScript]
    CF[Cloudflare hosted frontend]
    C[Caddy HTTPS reverse proxy]
    API[Spring Boot REST API]
    DB[(PostgreSQL)]
    S[Sarvam AI APIs]
    G[Public GitHub repository archive]

    B --> CF
    CF -->|HTTPS API requests| C
    C --> API
    API <--> DB
    API <--> S
    API --> G
```

The live frontend is hosted at the supplied Cloudflare Workers URL. The backend documentation describes a Caddy reverse proxy and AWS EC2 deployment. The API's health URL is `https://bodhvani.duckdns.org/api/health`.

### Authentication flow

<p align="center">
  <img src="docs/readme/main/auth-flow.svg" alt="Google sign-in flow from browser identity token through backend verification to Bodhvani application JWT" width="100%" />
</p>

```mermaid
sequenceDiagram
    actor Learner
    participant Google as Google Identity Services
    participant API as Bodhvani API
    participant DB as PostgreSQL

    Learner->>Google: Sign in
    Google-->>Learner: Google ID token
    Learner->>API: POST /api/auth/google
    API->>Google: Validate token signature and claims
    API->>API: Verify issuer, audience and verified email
    API->>DB: Find or create learner profile
    API-->>Learner: Bodhvani application JWT
    Learner->>API: Protected request with Bearer JWT
    API->>API: Validate JWT and derive user identity
    API-->>Learner: Protected response
```

The backend documentation describes a seven-day HS256 application JWT. The email OTP endpoints are implemented but the production Compose configuration sets `OTP_ENABLED=false`.

## Authentication

Two backend authentication paths are present:

1. **Google sign-in** — the backend validates a Google ID token, checks issuer/audience/email verification, finds or creates the profile and issues an application JWT.
2. **Email OTP** — the backend can generate a six-digit OTP, store its BCrypt hash, send it by mail and verify it. The backend documentation states a five-minute expiry, a five-attempt limit and a 60-second resend cooldown. OTP is disabled in the production Compose configuration.

Protected API calls use:

```http
Authorization: Bearer <APPLICATION_JWT>
```

The backend's user identity filter derives `X-User-Id` from the validated JWT subject rather than trusting a client-supplied identity header.

## Database model

The backend uses PostgreSQL with Flyway migrations. Hibernate is configured with `ddl-auto: validate`, so Hibernate validates the schema rather than generating it.

<p align="center">
  <img src="docs/readme/main/database.svg" alt="Animated PostgreSQL entity relationship diagram with sessions, turns, reports, profiles, email OTPs and concept reviews" width="100%" />
</p>

```mermaid
erDiagram
    LEARNING_SESSIONS {
        UUID id PK
        VARCHAR user_id
        VARCHAR topic
        TEXT notes
        VARCHAR language
        VARCHAR level
        INTEGER max_turns
        JSONB plan
        VARCHAR status
        TIMESTAMPTZ created_at
        TIMESTAMPTZ completed_at
    }

    SESSION_TURNS {
        UUID id PK
        UUID session_id FK
        INTEGER turn_no
        VARCHAR client_turn_id
        TEXT question
        TEXT answer
        VARCHAR kind
        TEXT feedback
        VARCHAR action
        TEXT next_question
        VARCHAR concept
    }

    LEARNING_REPORTS {
        UUID id PK
        UUID session_id FK
        JSONB concepts
        JSONB recall_questions
        VARCHAR next_topic
        TIMESTAMPTZ created_at
    }

    PROFILES {
        UUID id PK
        VARCHAR email UK
        VARCHAR preferred_language
    }

    EMAIL_OTPS {
        VARCHAR email PK
        VARCHAR code_hash
        INTEGER attempts
        TIMESTAMPTZ sent_at
        TIMESTAMPTZ expires_at
    }

    CONCEPT_REVIEWS {
        UUID id PK
        UUID session_id FK
        VARCHAR concept
        BOOLEAN passed
        TIMESTAMPTZ reviewed_at
    }

    LEARNING_SESSIONS ||--o{ SESSION_TURNS : contains
    LEARNING_SESSIONS ||--o| LEARNING_REPORTS : generates
    LEARNING_SESSIONS ||--o{ CONCEPT_REVIEWS : schedules
```

### Migration history

| Migration | File | Purpose |
|---|---|---|
| V1 | `V1__create_sessions.sql` | Learning sessions |
| V2 | `V2__create_turns.sql` | Conversation turns |
| V3 | `V3__create_reports.sql` | Learning reports |
| V4 | `V4__create_profiles.sql` | User profiles |
| V5 | `V5__create_email_otps.sql` | Email OTP records |
| V6 | `V6__create_reviews.sql` | Concept review history |

`learning_sessions.user_id` is stored as a string and is not declared as a foreign key to `profiles.id` in the documented migration schema. Session deletion cascades to associated turns, report and concept reviews.

## API reference

**Base URL:** `https://bodhvani.duckdns.org`

**Local backend default:** `http://localhost:8089`

Unless noted as public, endpoints require a valid application JWT in the `Authorization: Bearer ...` header. The backend derives the user identity from that token.

<details>
<summary><strong>Health and authentication</strong></summary>

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Application liveness response |
| POST | `/api/auth/google` | Public | Validate Google ID token and issue app JWT |
| POST | `/api/auth/otp/send` | Public, OTP-enabled only | Send email OTP |
| POST | `/api/auth/otp/verify` | Public, OTP-enabled only | Verify OTP and issue app JWT |

</details>

<details>
<summary><strong>Profile and learner portfolio</strong></summary>

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/profile` | JWT | Read learner profile |
| PATCH | `/api/profile` | JWT | Update preferred language |
| GET | `/api/profile/portfolio` | JWT | Read learning portfolio and progress summary |

</details>

<details>
<summary><strong>Learning sessions and turns</strong></summary>

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/sessions` | JWT | Create session and generate opening plan |
| GET | `/api/sessions` | JWT | List learner sessions |
| GET | `/api/sessions/{id}` | JWT | Read a session |
| PATCH | `/api/sessions/{id}/language` | JWT | Change active session language |
| DELETE | `/api/sessions/{id}` | JWT | Delete a session |
| POST | `/api/sessions/{sessionId}/turns` | JWT | Submit answer / hint / not-sure action |
| GET | `/api/sessions/{sessionId}/turns` | JWT | Read turn history |
| POST | `/api/sessions/{sessionId}/complete` | JWT | Complete session and generate report |
| GET | `/api/sessions/{sessionId}/report` | JWT | Read stored report |
| POST | `/api/sessions/{sessionId}/explain` | JWT | Generate contextual explanation |

</details>

<details>
<summary><strong>Audio, documents and codebase analysis</strong></summary>

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/sessions/{sessionId}/transcribe` | JWT | Multipart audio transcription |
| POST | `/api/sessions/{sessionId}/audio` | JWT | Speak the session opening question |
| POST | `/api/sessions/{sessionId}/speak` | JWT | Generate speech from supplied text and style |
| POST | `/api/sessions/{sessionId}/turns/{turnId}/audio` | JWT | Speak a stored tutor turn |
| POST | `/api/documents` | JWT | Upload and extract document content |
| GET | `/api/documents/{jobId}` | JWT | Poll document-processing job |
| POST | `/api/codebase` | JWT | Start public GitHub repository analysis |
| GET | `/api/codebase/{jobId}` | JWT | Poll codebase analysis job |

</details>

<details>
<summary><strong>Spaced revision</strong></summary>

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/reviews/due` | JWT | List concepts due for revision |
| POST | `/api/reviews/question` | JWT | Generate a revision question |
| POST | `/api/reviews` | JWT | Submit a revision answer |

</details>

**Health response example**

```json
{
  "status": "UP"
}
```

The health controller returns application status only; it is not a readiness check for PostgreSQL or Sarvam.

**API contract note:** This table reflects controller mappings in the inspected backend source. Request fields and response schemas should be checked in the corresponding DTO classes before building another client.

## Security notes

Security behavior documented or visible in the backend includes:

- Google ID-token validation on the server before issuing an application JWT.
- HS256 application JWT validation for protected API requests.
- Identity derived from the validated token subject.
- OTP hashes stored using BCrypt rather than storing the raw code.
- OTP expiry, attempt limit and resend cooldown.
- User ownership checks for session-scoped operations.
- Multipart upload limits configured to 10 MB.
- Database access through the backend rather than directly from the browser.
- Sarvam subscription key configured server-side; do not expose it in frontend environment variables.
- Vite PWA API requests use network-only handling rather than caching authenticated API responses.
- Production Compose publishes Caddy's HTTP/HTTPS ports while the database remains on the internal Docker network.

### Security considerations before public production use

- Configure a strong, private `JWT_SECRET`; never commit it.
- Restrict SSH access at the cloud security-group layer.
- Keep database credentials and Sarvam credentials out of the frontend and Git history.
- Use HTTPS for deployed origins.
- Configure Google OAuth client IDs and allowed origins explicitly.
- Review CORS, upload validation, public repository URL handling and operational logging.
- General API rate limiting is documented as not implemented; operation-specific limits exist.
- Do not treat the current deployment as independently penetration-tested or audited.

## Repository structure

The repository uses a space in the backend folder name. Preserve it exactly when running shell commands.

```text
bodhvani--an-AI-Learning-assistant/
├── bhodvani_frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons/
│   ├── src/
│   │   ├── components/
│   │   │   ├── arena/
│   │   │   ├── auth/
│   │   │   ├── codebase/
│   │   │   ├── game/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── dev/
│   │   │   ├── codebase/
│   │   │   ├── mockups/
│   │   │   └── motion/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── stores/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
└── bhodvani _backend/
    ├── pom.xml
    ├── Dockerfile
    ├── docker-compose.yml
    ├── docker-compose.prod.yml
    └── src/
        ├── main/
        │   ├── java/com/bhodvani/backend/
        │   │   ├── audio/
        │   │   ├── auth/
        │   │   ├── codebase/
        │   │   ├── common/
        │   │   ├── config/
        │   │   ├── document/
        │   │   ├── interview/
        │   │   ├── progress/
        │   │   ├── report/
        │   │   ├── review/
        │   │   ├── sarvam/
        │   │   ├── session/
        │   │   └── turn/
        │   └── resources/
        │       ├── application.yml
        │       └── db/migration/
        └── test/
```

The tree is a concise map of the repository modules, not an exhaustive listing of every source file.

<p align="center">
  <img src="docs/readme/main/code-explorer.svg" alt="Animated repository tree unfolding beside a typed documentation panel" width="100%" />
</p>

## Local development

### Prerequisites

- Git
- Node.js and npm compatible with the frontend toolchain
- Java 21
- Maven (or the repository's Maven wrapper, if present)
- PostgreSQL compatible with the configured datasource
- Sarvam API access for real AI, STT, TTS and Document AI requests
- A Google OAuth web client ID if testing Google sign-in

### 1. Clone the repository

```bash
git clone https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant.git
cd bodhvani--an-AI-Learning-assistant
```

### 2. Configure and start PostgreSQL

The backend's `application.yml` defaults to:

```text
jdbc:postgresql://localhost:15434/bodhvani
```

with local defaults:

```text
DB_USER=bodhvani
DB_PASSWORD=bodhvani_local
```

The repository includes Docker Compose files. Inspect `bhodvani _backend/docker-compose.yml` for the local database service and port mapping before starting it. If you use an independently managed PostgreSQL instance, create the database and configure the datasource variables to match.

### 3. Configure the backend

```bash
cd "bhodvani _backend"
```

Create a local `.env` file in the backend directory. Use the variable names in the [Configuration](#configuration) section. Do not commit `.env`.

Run the backend:

```bash
mvn spring-boot:run
```

The application port defaults to `8089`. Verify:

```bash
curl http://localhost:8089/api/health
```

### 4. Configure and start the frontend

In a second terminal, from the repository root:

```bash
cd bhodvani_frontend
npm install
```

Create `.env.local` from the tracked example:

```bash
cp .env.example .env.local
```

Set the local API URL and your own Google OAuth client ID if required:

```dotenv
VITE_API_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

The Vite dev server proxies `/api` requests to the configured backend host in `vite.config.ts` (the frontend README documents the deployed Bodhvani API host as the proxy target). For a fully local backend, update that proxy target to `http://localhost:8089` and keep `VITE_API_URL` same-origin with Vite.

### 5. Build and preview the frontend

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

The Vite preview script uses port `5173` with `strictPort: true`.

## Configuration

### Frontend variables

Create `bhodvani_frontend/.env.local`.

| Variable | Purpose | Notes |
|---|---|---|
| `VITE_API_URL` | API base URL used by the frontend API client | If unset/empty, frontend code falls back to the Bodhvani API host configured in `src/lib/env.ts`. |
| `VITE_GOOGLE_CLIENT_ID` | Google Identity Services web client ID | Public browser configuration; use your own OAuth client ID. |

Example:

```dotenv
VITE_API_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
```

Anything prefixed with `VITE_` is bundled for browser access. Never put private keys, DB passwords, JWT signing secrets or Sarvam API keys in frontend variables.

### Backend variables

The backend loads an optional `.env` file through Spring configuration import. The following variable names are referenced in `application.yml` and the backend documentation.

| Variable | Purpose | Default / behavior |
|---|---|---|
| `PORT` | HTTP server port | `8089` |
| `DB_URL` | JDBC datasource URL | `jdbc:postgresql://localhost:15434/bodhvani` |
| `DB_USER` | Database username | `bodhvani` |
| `DB_PASSWORD` | Database password | `bodhvani_local` in local YAML defaults; override securely |
| `FRONTEND_ORIGIN` | Configured frontend origin | `http://localhost:5173` |
| `JWT_SECRET` | Application JWT signing secret | Required; no default shown |
| `GOOGLE_CLIENT_ID` | Google OAuth audience/client ID | Empty by default |
| `REVIEW_INTERVALS` | Comma-separated review intervals in days | `1,3,7` |
| `OTP_ENABLED` | Enables email OTP endpoints | `true` in YAML; production Compose sets `false` |
| `SARVAM_API_KEY` | Sarvam API subscription key | Empty by default |
| `SARVAM_MOCK` | Use mock Sarvam implementations | `false` |
| `SPRING_MAIL_HOST` / mail configuration | SMTP host | YAML config uses localhost |
| `SPRING_MAIL_PORT` / mail configuration | SMTP port | YAML config uses `1025` |

The exact Compose files may override application defaults. Review them before deployment. Do not copy production credentials into local files or README examples.

## Tests and verification

### Frontend commands

Run from `bhodvani_frontend/`:

| Command | Purpose |
|---|---|
| `npm run typecheck` | TypeScript project check |
| `npm test` | Vitest run |
| `npm run test:watch` | Vitest watch mode |
| `npm run build` | TypeScript build followed by Vite production build |

### Backend tests

The backend README reports a minimal test suite with one Spring application context-load test (`BackendApplicationTests`). The Maven dependencies include Spring Boot test support for web MVC, JPA, validation and Flyway. Dependency presence does not establish test coverage.

Run from `bhodvani _backend/`:

```bash
mvn test
```

### Live health check

```bash
curl -i https://bodhvani.duckdns.org/api/health
```

A successful response confirms the health controller responds. It does not prove that every authenticated API, database operation or external Sarvam request is functioning.

## Deployment

<p align="center">
  <img src="docs/readme/main/deployment.svg" alt="Animated deployment flow from GitHub to Cloudflare frontend and EC2 backend behind Caddy" width="100%" />
</p>

The supplied live frontend URL is hosted on Cloudflare:

- Frontend: [bodhvani live app](https://bodhvani--an-ai-learning-assistant.shashank07-dev.workers.dev)
- Backend health: [API health endpoint](https://bodhvani.duckdns.org/api/health)

The backend deployment documentation describes Docker Compose on AWS EC2, with Caddy terminating HTTPS and proxying to Spring Boot. PostgreSQL runs within the Docker network and uses a persistent volume. The production Compose configuration disables email OTP.

High-level deployment path:

1. Push source changes to GitHub.
2. Build and deploy the frontend to the Cloudflare environment.
3. Build and run the backend services with the production Compose configuration on the EC2 host.
4. Configure Caddy for the backend hostname and HTTPS.
5. Supply database, JWT, Google and Sarvam configuration through the deployment environment.
6. Verify `/api/health` and exercise authenticated flows.

<p align="center">
  <img src="docs/readme/main/divider.svg" alt="Animated waveform divider" width="100%" />
</p>

## Known limitations

These items are documented as limitations or known implementation gaps, not silently presented as completed capabilities.

1. **Frontend workflows:** the `/revise` and `/teach` destinations are currently ready/empty states; the profile view is not a complete badge shelf, streak calendar and portfolio experience.
2. **Revision calendar:** the frontend notes that the current progress API does not expose the complete `studiedDates[]` list and that review-only days are not represented in the session-date data.
3. **Future review list:** the backend exposes due reviews, not a separate future scheduled-review list.
4. **TTS speaker selection:** `AudioService` chooses a style-specific speaker, but `SarvamTtsClient` currently builds the provider request using the configured default speaker instead of the method's `speaker` argument. The style-specific speaker selection therefore does not propagate as intended.
5. **Custom voice quality:** the backend documentation notes that explicit custom speaker mapping is limited to Hindi and English; other language/voice combinations need quality verification.
6. **In-memory async jobs:** document and codebase job state is held in memory and does not survive backend restarts. There is no persistent background job queue.
7. **Codebase scope:** repository analysis targets public GitHub repositories; private-repository OAuth access is not implemented.
8. **Rate limiting:** general API rate limiting is not implemented, although some operations have their own limits.
9. **Tests:** backend automated tests are minimal. No measured coverage percentage or full end-to-end test result is claimed.
10. **Accessibility / PWA:** accessibility-oriented code exists, but there is no claim of a completed WCAG audit or cross-device offline certification.
11. **Health endpoint:** `/api/health` reports application liveness and does not verify PostgreSQL or Sarvam availability.

## Roadmap

Potential next steps, separated from implemented functionality:

- Complete the dedicated spaced-revision screen and learner revision flow.
- Complete the teach-back UI and its full session lifecycle.
- Expand profile and progress views with a reliable streak calendar and badge shelf.
- Add a persistent job queue and durable job-status storage for document and codebase analysis.
- Fix TTS speaker propagation and validate voice quality for all 11 language options.
- Add integration and end-to-end tests for auth, sessions, audio, reports, revisions and document jobs.
- Add general API rate limiting and operational observability.
- Run accessibility, browser compatibility and PWA installation audits.
- Add verified product screenshots captured from the running app.
- Improve private repository support only after designing a secure GitHub authorization flow.

## Related documentation

- [Frontend README](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant/blob/main/bhodvani_frontend/README.md)
- [Backend README](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant/blob/main/bhodvani%20_backend/README.md)
- [Repository source](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant)
- [Live application](https://bodhvani--an-ai-learning-assistant.shashank07-dev.workers.dev)
- [Backend health](https://bodhvani.duckdns.org/api/health)

> GitHub encodes spaces in repository paths. The backend directory's actual name in the repository is `bhodvani _backend`.

## Author and credits

**Created by [Shashank M N](https://github.com/Shashank07-debug).**

Bodhvani was built for the **Sarvam AI Hackathon**.

Credits:

- **Sarvam AI** — multilingual language and speech APIs used by the backend.
- **Google Identity Services** — Google sign-in.
- **React, TypeScript and Vite** — frontend application platform.
- **Spring Boot, Java and PostgreSQL** — backend and persistence.
- **Cloudflare** — frontend hosting environment.
- **Caddy and Docker** — backend reverse proxy and container deployment.

<p align="center">
  <img src="docs/readme/main/footer.svg" alt="Animated Bodhvani footer waveform with multilingual scripts and closing message" width="100%" />
</p>

<div align="center">

**BODHVANI**

*Understand it. Explain it. Remember it.*

</div>
