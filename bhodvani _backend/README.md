\<escape>\</escape>

\<!--
&#x20; BODHVANI
&#x20; Voice-first AI learning assistant
&#x20; Documentation theme: Navy + Amber
&#x20; Repository: Shashank07-debug/bodhvani--an-AI-Learning-assistant

&#x20; SVG assets referenced below are delivered separately:
&#x20; docs/assets/bodhvani-wave.svg
&#x20; docs/assets/learning-path.svg
&#x20; docs/assets/architecture.svg
&#x20; docs/assets/voice-languages.svg
&#x20; docs/assets/footer.svg
\-->

\<div align="center">

\<img src="[https://capsule-render.vercel.app/api?type=waving&height=240&color=0:0B1120,45:17243A,100:26364C&text=BODHVANI&fontColor=F5B942&fontSize=64&fontAlignY=38&desc=Understand%20it.%20Explain%20it.%20Remember%20it.&descAlignY=59&descSize=17&animation=fadeIn](https://capsule-render.vercel.app/api?type=waving\&height=240\&color=0:0B1120,45:17243A,100:26364C\&text=BODHVANI\&fontColor=F5B942\&fontSize=64\&fontAlignY=38\&desc=Understand%20it.%20Explain%20it.%20Remember%20it.\&descAlignY=59\&descSize=17\&animation=fadeIn)" width="100%" alt="Bodhvani — Understand it, explain it, remember it"/>

\<br/>

\<img src="docs/assets/bodhvani-wave.svg" width="88%" alt="Bodhvani animated voice waveform"/>

\<br/>

\<a href="[https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant)">
&#x20; \<img src="[https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=19&duration=3200&pause=1000&color=F5B942&center=true&vCenter=true&width=700&lines=Learning+is+not+memorising.;Learning+is+understanding.;Speak.+Think.+Explain.+Remember](https://readme-typing-svg.demolab.com?font=JetBrains+Mono\&weight=600\&size=19\&duration=3200\&pause=1000\&color=F5B942\&center=true\&vCenter=true\&width=700\&lines=Learning+is+not+memorising.;Learning+is+understanding.;Speak.+Think.+Explain.+Remember)." alt="Bodhvani tagline animation"/>
\</a>

\<br/>

**A voice-first AI learning assistant powered by Socratic conversation.**

*Built to help learners understand concepts by explaining them in their own words, not by memorising generated answers.*

\<br/>





\




\


\<br/>

**Live backend:** [https://bodhvani.duckdns.org](https://bodhvani.duckdns.org)

**Health endpoint:** [https://bodhvani.duckdns.org/api/health](https://bodhvani.duckdns.org/api/health)

\</div>

---

## Table of contents

- [01. What is Bodhvani?](#01-what-is-bodhvani)
- [02. The problem](#02-the-problem)
- [03. The solution](#03-the-solution)
- [04. Who is it for?](#04-who-is-it-for)
- [05. Project status](#05-project-status)
- [06. Feature tour](#06-feature-tour)
- [07. How a learning session works](#07-how-a-learning-session-works)
- [08. System architecture](#08-system-architecture)
- [09. AI and Sarvam integration](#09-ai-and-sarvam-integration)
- [10. Supported languages](#10-supported-languages)
- [11. Authentication architecture](#11-authentication-architecture)
- [12. Database design](#12-database-design)
- [13. Backend project structure](#13-backend-project-structure)
- [14. API reference](#14-api-reference)
    - [Health](#141-health)
    - [Authentication](#142-authentication)
    - [Profile and portfolio](#143-profile-and-portfolio)
    - [Learning sessions](#144-learning-sessions)
    - [Conversation turns](#145-conversation-turns)
    - [Audio](#146-audio)
    - [Learning explanations](#147-learning-explanations)
    - [Reports](#148-reports)
    - [Documents](#149-documents)
    - [GitHub codebase analysis](#1410-github-codebase-analysis)
    - [Spaced revision](#1411-spaced-revision)
    - [Progress](#1412-progress)
    - [Development endpoint](#1413-development-endpoint)
    - [Error responses](#1414-error-responses)
- [15. Environment variables](#15-environment-variables)
- [16. Local development setup](#16-local-development-setup)
- [17. AWS EC2 deployment](#17-aws-ec2-deployment)
- [18. Troubleshooting](#18-troubleshooting)
- [19. Security considerations](#19-security-considerations)
- [20. Known limitations and bugs](#20-known-limitations-and-bugs)
- [21. Roadmap](#21-roadmap)
- [22. Contributing](#22-contributing)
- [23. Author](#23-author)

---

# 01. What is Bodhvani?

**Bodhvani** combines two Sanskrit words:

- **Bodh (बोध):** Understanding or awareness.
- **Vani (वाणी):** Voice or speech.

Together, Bodhvani represents learning through understanding and expression.

Bodhvani is a voice-first AI learning assistant that uses Socratic questioning to evaluate whether someone actually understands a subject.

Instead of immediately giving an explanation, it behaves like a tutor.

It asks questions, listens to answers, identifies gaps in understanding, provides hints and encourages learners to explain concepts in their own words.

The backend uses Java 21, Spring Boot 4, PostgreSQL and Sarvam AI to support multilingual conversations, speech processing, document understanding, codebase analysis and learning progress.

\<div align="center">

\<img src="docs/assets/learning-path.svg" width="90%" alt="Bodhvani learning journey illustration"/>

**The learning cycle**

`Understand → Explain → Question → Improve → Recall`

\</div>

## 02. The problem

Traditional learning tools often focus on delivering information.

A learner can watch a video, read a textbook or ask an AI assistant for an explanation and still struggle to explain the subject independently.

This creates an important difference:

| Information consumption      | Actual understanding                 |
| ---------------------------- | ------------------------------------ |
| Reading an explanation       | Explaining the idea independently    |
| Memorising definitions       | Connecting concepts                  |
| Watching tutorials           | Answering follow-up questions        |
| Receiving the correct answer | Identifying why an answer is correct |
| Completing a lesson          | Remembering the concept later        |

The problem is not always a lack of information.

Sometimes it is the lack of a system that checks understanding.

## 03. The solution

Bodhvani makes the learner an active participant.

A typical interaction works like this:

1. The learner selects a topic.
2. Bodhvani prepares a small concept plan.
3. It asks an opening question.
4. The learner answers using text or voice.
5. The AI evaluates the answer.
6. It gives feedback and asks a follow-up question.
7. If the learner struggles, it provides a hint.
8. At the end, it generates a learning report.
9. Concepts that need improvement can enter spaced revision.

The important design principle is that the learner's own explanation matters.

The report does not simply accept an AI-generated assessment. The backend also checks whether the evidence returned by the model can be found in the learner's recorded answers.

### What makes the approach different?

- Questions instead of immediate answers.
- Evidence-backed concept evaluation.
- A teach-it-back interaction mode.
- Voice-first interaction across Indian languages.
- Revision based on concept mastery.
- Learning progress represented through XP, levels and badges.

## 04. Who is it for?

Bodhvani is designed for:

- Students learning academic subjects.
- Developers understanding unfamiliar technical concepts.
- Learners who prefer speaking instead of typing.
- People studying in Indian languages.
- Students preparing for interviews and technical discussions.
- Self-learners who want to test their understanding.
- Anyone who wants to explain a topic clearly rather than just recognise its definition.

## 05. Project status

The backend is implemented and has been deployed.

The React and TypeScript mobile-first gamified frontend is planned. It is not included as a completed part of this repository.

| Component                       | Status                                      | Notes                                         |
| ------------------------------- | ------------------------------------------- | --------------------------------------------- |
| Java backend                    | Implemented                                 | Spring Boot application                       |
| REST APIs                       | Implemented                                 | Controllers and service modules               |
| PostgreSQL                      | Implemented                                 | Persistent learning data                      |
| Flyway migrations               | Implemented                                 | Six SQL migrations                            |
| Google authentication           | Implemented in backend                      | Requires Google client configuration          |
| Email OTP                       | Implemented, disabled in production Compose | Available when enabled and mail is configured |
| Sarvam chat                     | Implemented                                 | `sarvam-105b`                                 |
| Speech recognition              | Implemented                                 | `saaras:v4`                                   |
| Speech generation               | Implemented                                 | `bulbul:v4-flash`                             |
| Document AI                     | Implemented                                 | Asynchronous document processing              |
| GitHub analysis                 | Implemented                                 | Public repository archive analysis            |
| Spaced revision                 | Implemented                                 | Configurable intervals, default 1, 3, 7 days  |
| XP and badges                   | Implemented                                 | Calculated by backend                         |
| React frontend                  | Planned                                     | Not built                                     |
| Automated test suite            | Minimal                                     | One context-load test exists                  |
| General API rate limiting       | Not implemented                             | Some operation-specific limits exist          |
| Persistent background job queue | Not implemented                             | Jobs use in-memory state                      |

**Live backend**

```text
https://bodhvani.duckdns.org
```

Health check:

```http
GET /api/health
```

Expected response:

```json
{
  "status": "UP"
}
```

This health endpoint confirms that the application responds. It is not a comprehensive database or external AI dependency health check.

---

# 06. Feature tour

## 6.1 Socratic learning

The core of Bodhvani is a Socratic interview.

A Socratic interview is a learning technique where the tutor asks questions to help the learner discover and explain ideas.

The backend asks Sarvam AI to prepare three to five concepts and an opening question.

During a session, the model can return one of three actions:

| Action   | Meaning                                         |
| -------- | ----------------------------------------------- |
| `HINT`   | The learner needs a small hint or clarification |
| `NEXT`   | Continue the conversation with another question |
| `FINISH` | The interview has reached its conclusion        |

**Example**

Topic: Gravity

Bodhvani:

> What do you already know about gravity?

Learner:

> Gravity is the force that pulls things towards Earth.

Bodhvani:

> Good start. Why do you think objects with different masses still fall towards the ground?

The next question is designed to test the learner's reasoning rather than request another memorised definition.

The exact conversation is generated dynamically. The example above is illustrative, not a fixed response.

## 6.2 Teach-it-back mode

Teach-it-back is a different interview mode.

Instead of behaving as the teacher, Bodhvani behaves like a curious younger student.

The learner explains a subject in simple words.

The AI responds as someone trying to understand the explanation and asks questions about unclear parts.

**Example**

Learner:

> A database index helps a database find information faster.

Bodhvani:

> I understand that it helps find information. But why does it make searching faster instead of checking every row?

This mode encourages the learner to identify gaps in their explanation.

Backend request:

```json
{
  "topic": "Database Indexing",
  "notes": "",
  "language": "en-IN",
  "level": "INTERMEDIATE",
  "mode": "TEACH",
  "maxTurns": 5
}
```

The alternative mode is `TUTOR`.

## 6.3 Eleven Indian languages

Bodhvani supports the following language codes in its backend:

| Code    | Language  |
| ------- | --------- |
| `en-IN` | English   |
| `hi-IN` | Hindi     |
| `bn-IN` | Bengali   |
| `ta-IN` | Tamil     |
| `te-IN` | Telugu    |
| `kn-IN` | Kannada   |
| `ml-IN` | Malayalam |
| `mr-IN` | Marathi   |
| `gu-IN` | Gujarati  |
| `pa-IN` | Punjabi   |
| `od-IN` | Odia      |

The language is associated with the learning session.

A learner can change the language during an active session using the language endpoint.

The change is rejected after the session is no longer active.

\<img src="docs/assets/voice-languages.svg" width="100%" alt="Bodhvani multilingual voice support illustration"/>

## 6.4 Voice input

The learner can submit an audio file for transcription.

The backend:

1. Checks that the session belongs to the authenticated user.
2. Checks the uploaded file's content type.
3. Sends the audio to Sarvam speech recognition.
4. Uses the session language.
5. Returns the transcript.

Supported content types are those beginning with `audio/` or `video/webm`.

The configured maximum multipart request size is 10 MB.

Example response:

```json
{
  "transcript": "Gravity pulls objects towards each other."
}
```

The speech recognition model is `saaras:v4`.

## 6.5 Voice output

Bodhvani can convert learning questions and feedback into speech.

The backend supports these requested styles:

| Style     | Intended experience     |
| --------- | ----------------------- |
| `TEACHER` | Educational explanation |
| `STORY`   | Storytelling voice      |
| `KIDS`    | Child-friendly voice    |

The audio API also supports generating speech for:

- The session's opening question.
- A conversation turn's feedback and next question.
- User-supplied text with a requested style.

**Implementation note:** The style selection currently has a speaker propagation bug. Although `AudioService` chooses a style-specific speaker, `SarvamTtsClient` currently places the configured default speaker in the Sarvam request. See [Known bugs](#201-known-implementation-bugs).

## 6.6 Learning explanations

The explanation endpoint supports five modes.

| Mode         | Behaviour                              |
| ------------ | -------------------------------------- |
| `EXPLAIN`    | Explain a subject with an example      |
| `SUMMARIZE`  | Present important points               |
| `STUDY_PLAN` | Create ordered learning steps          |
| `STORY`      | Explain through a short story          |
| `ANALOGY`    | Compare the subject with everyday life |

The AI can also return a Mermaid diagram when it considers a visual explanation useful.

Example request:

```json
{
  "mode": "ANALOGY",
  "question": "Explain database indexing using a real-world example."
}
```

Example response:

```json
{
  "explanation": "A database index is similar to an index at the back of a book...",
  "diagram": null
}
```

The response is generated dynamically. The example illustrates the response structure.

## 6.7 Document understanding

Bodhvani accepts:

- PDF
- DOCX
- PNG
- JPG
- JPEG
- TXT
- Markdown

Text and Markdown files are read directly by the backend.

Other supported files are submitted to Sarvam Document AI.

The document workflow is asynchronous:

`Upload → Job ID → Status check → Markdown result`

Example:

```json
{
  "jobId": "example-job-id",
  "status": "pending",
  "text": null
}
```

When completed, the response includes extracted Markdown text.

The backend returns at most 12,000 characters.

Document processing can be used as study material, but the current upload API itself does not create a persistent document library.

## 6.8 GitHub codebase explainer

Bodhvani can inspect a public GitHub repository.

Two modes are supported:

| Mode      | Purpose                                           |
| --------- | ------------------------------------------------- |
| `EXPLAIN` | Explain the codebase in learner-friendly language |
| `DOCS`    | Generate Markdown documentation                   |

The backend downloads a public repository ZIP archive and selects readable source and documentation files.

It then:

1. Filters supported file extensions.
2. Excludes common build and dependency directories.
3. Reads selected files.
4. Groups content into chunks.
5. Summarises the chunks.
6. Generates the final explanation or documentation.

**Current processing limits in the implementation:**

- Up to 3,000 ZIP entries are considered.
- Each selected file contributes at most 15,000 bytes.
- The cumulative selected input is limited to approximately 2,000,000 bytes.
- Up to ten AI chunks are processed.
- Each chunk is kept below approximately 20,000 characters.

These are processing safeguards, not guarantees that every repository file will be analysed.

The feature currently analyses public repositories. It does not implement GitHub OAuth or private-repository access.

## 6.9 Spaced revision

Spaced revision helps learners revisit concepts over time.

Bodhvani stores concept review attempts and calculates when a concept becomes due again.

The default schedule is:

| Stage           | Interval |
| --------------- | -------: |
| First revision  |    Day 1 |
| Second revision |    Day 3 |
| Third revision  |    Day 7 |

These intervals come from:

```yaml
app:
  review-intervals: ${REVIEW_INTERVALS:1,3,7}
```

A review consists of:

1. Finding due concepts.
2. Generating a revision question.
3. Receiving the learner's answer.
4. Evaluating understanding.
5. Recording the result.
6. Calculating the next due time.

An incorrect answer schedules another review using the first configured interval.

The schedule is configurable. The values above are the defaults, not hardcoded universal intervals.

## 6.10 Gamification

Bodhvani calculates learning progress from recorded activity.

The current implementation includes:

- Experience points (XP).
- Levels.
- Current streak.
- Longest streak.
- Completed session count.
- Unlocked badges.

### XP calculation

The backend awards:

| Activity                | XP |
| ----------------------- | -: |
| Each `ANSWER` turn      | 10 |
| Completed session       | 30 |
| Passed revision         | 20 |
| Each understood concept | 50 |

The current level formula is:

```java
level = xp / 200 + 1;
```

The next-level progress is based on 200 XP.

### Available badges

| Badge code      | Badge title        | Requirement                  |
| --------------- | ------------------ | ---------------------------- |
| `FIRST_SESSION` | First step         | 1 completed session          |
| `SESSIONS_10`   | Regular learner    | 10 completed sessions        |
| `STREAK_3`      | 3-day streak       | Longest streak of 3 days     |
| `STREAK_7`      | Week warrior       | Longest streak of 7 days     |
| `MASTER`        | Topic master       | 1 fully mastered topic       |
| `EXPLORER`      | Explorer: 5 topics | 5 distinct topics            |
| `POLYGLOT`      | 3 languages        | 3 distinct session languages |
| `CURIOUS`       | 50 answers         | 50 answer turns              |

Streak calculations use the `Asia/Kolkata` time zone.

## 6.11 Learner portfolio

The profile portfolio combines learning progress and completed reports.

It contains:

- Email address.
- Preferred language.
- Overall progress.
- Concepts understood.
- Completed topics.
- Concepts that need revision.

The portfolio is generated from the existing learning sessions and reports.

---

# 07. How a learning session works

The backend separates session planning, conversation turns and final assessment.

### Interview sequence

```mermaid
flowchart TD
    A([Learner selects a topic]) --> B[Create learning session]
    B --> C[Build concept plan]
    C --> D[Generate opening question]
    D --> E[Present question]
    E --> F[Learner submits answer or hint request]
    F --> G[Build conversation context]
    G --> H[Sarvam AI evaluates response]
    H --> I{Next action}
    I -->|HINT| J[Provide a hint]
    I -->|NEXT| K[Ask follow-up question]
    I -->|FINISH| L[End interview]
    J --> E
    K --> E
    L --> M[Generate learning report]
    M --> N[Check answer evidence]
    N --> O[Store concept states]
    O --> P([Learning report available])
```

### Concept assessment

The report generator classifies planned concepts into three states.

| State          | Meaning                                                |
| -------------- | ------------------------------------------------------ |
| `UNDERSTOOD`   | The learner demonstrated understanding                 |
| `TAKING_SHAPE` | Some understanding is visible, but more work is needed |
| `REVISIT`      | There is insufficient evidence of understanding        |

An important implementation detail is that the report service checks whether the model's quoted evidence appears in one of the learner's recorded answers.

If the evidence cannot be verified against the recorded answer text, the concept is marked `REVISIT`.

This makes the assessment more conservative than simply accepting the model's classification.

### Turn idempotency

Each submitted turn contains a `clientTurnId`.

The backend checks whether that ID already exists in the session.

If it does, the previously saved result is returned instead of generating another AI response.

The database also enforces uniqueness for:

- `(session_id, turn_no)`
- `(session_id, client_turn_id)`

This helps prevent duplicate turn records when clients retry requests.

---

# 08. System architecture

The following diagram separates implemented backend components from the planned frontend.

```mermaid
flowchart TB
    U([Learner])
    FE["React + TypeScript frontend<br/>PLANNED — NOT BUILT"]
    API["Spring Boot 4 REST API<br/>Java 21"]
    SEC["Spring Security<br/>JWT validation"]
    SVC["Application services"]
    DB[("PostgreSQL 17")]
    SARVAM["Sarvam AI"]
    GH["GitHub public repository API"]
    DOC["Sarvam Document AI"]
    CADDY["Caddy HTTPS reverse proxy"]
    EC2["AWS EC2"]

    U -.-> FE
    FE -.-> CADDY
    CADDY --> API
    API --> SEC
    SEC --> SVC
    SVC --> DB
    SVC --> SARVAM
    SVC --> GH
    SVC --> DOC

    subgraph Production["Production deployment"]
        EC2 --> CADDY
        EC2 --> API
        EC2 --> DB
    end
```

### Backend responsibilities

| Component             | Responsibility                                   |
| --------------------- | ------------------------------------------------ |
| Controllers           | Receive HTTP requests and return responses       |
| Services              | Implement application workflows                  |
| Repositories          | Read and write persistent data                   |
| Entities              | Represent database records                       |
| DTOs                  | Define API request and response structures       |
| PromptBuilder         | Create structured AI prompts                     |
| InterviewOrchestrator | Coordinate AI planning, evaluation and reporting |
| Sarvam clients        | Communicate with Sarvam services                 |
| SecurityConfig        | Configure authentication and authorization       |
| Flyway                | Apply database migrations                        |

### Deployment architecture

```mermaid
flowchart TB
    DNS["DuckDNS domain<br/>bodhvani.duckdns.org"]
    INTERNET["Internet / HTTPS"]
    SG["AWS security group<br/>80, 443, restricted SSH"]
    CADDY["Caddy container<br/>TLS termination"]
    APP["Spring Boot container<br/>Port 8089"]
    DB[("PostgreSQL 17<br/>Internal container network")]
    V1[("PostgreSQL volume")]
    V2[("Caddy data volume")]

    DNS --> INTERNET
    INTERNET --> SG
    SG --> CADDY
    CADDY --> APP
    APP --> DB
    DB --> V1
    CADDY --> V2
```

The production Compose file uses an internal Docker network for the database and application.

Only Caddy publishes ports 80 and 443.

---

# 09. AI and Sarvam integration

Bodhvani uses different Sarvam services for different tasks.

| Model / service   | Purpose           | Backend implementation |
| ----------------- | ----------------- | ---------------------- |
| `sarvam-105b`     | Conversational AI | `SarvamChatClient`     |
| `saaras:v4`       | Speech-to-text    | `SarvamSttClient`      |
| `bulbul:v4-flash` | Text-to-speech    | `SarvamTtsClient`      |
| Document AI       | Document parsing  | `SarvamDocumentClient` |

### 9.1 Chat completion

The chat client sends a system prompt and user prompt to:

```http
POST https://api.sarvam.ai/v1/chat/completions
```

The configured request uses:

- Model: `sarvam-105b`
- Maximum tokens: 4,000
- System message: generated by `PromptBuilder`
- User message: topic, notes and conversation context

The response is parsed into Java records.

The interview orchestrator retries parsing once if the model returns invalid JSON.

The HTTP client uses a five-second connection timeout and a 60-second read timeout.

### 9.2 Speech-to-text

The STT client sends multipart form data to:

```http
POST https://api.sarvam.ai/speech-to-text
```

The request contains:

- Audio file.
- Model.
- Language code.

The response is read through the `transcript` field.

### 9.3 Text-to-speech

The TTS client sends a JSON request to:

```http
POST https://api.sarvam.ai/text-to-speech
```

The request contains:

- Text.
- Language code.
- Model.
- Speaker.
- Output audio codec.

The backend requests MP3 audio and decodes the first returned audio item from Base64.

### 9.4 Document AI

Document AI uses an asynchronous job process.

The backend calls:

```text
POST /doc-ai/v1/job/parse
GET  /doc-ai/v1/job/{id}/status
GET  /doc-ai/v1/job/{id}/download-url
```

The final download is retrieved using the signed URL returned by Sarvam.

The API subscription key is not forwarded to that separate signed download host.

### 9.5 Mock mode

The configuration supports:

```env
SARVAM_MOCK=true
```

When enabled:

- Chat uses `MockSarvamChatClient`.
- STT returns a fixed sample transcript.
- TTS returns an empty byte array.
- Document AI returns mock job results.

Mock mode is useful for local workflow testing without calling Sarvam.

**It does not simulate actual speech recognition or audio generation.**

The default in `application.yml` is:

```yaml
sarvam:
  mock: ${SARVAM_MOCK:false}
```

Therefore, set `SARVAM_MOCK=true` explicitly for mock mode.

---

# 10. Supported languages

The backend's language enum is the authoritative list.

```java
public enum Language {
    ENGLISH("en-IN", "English"),
    HINDI("hi-IN", "Hindi"),
    BENGALI("bn-IN", "Bengali"),
    TAMIL("ta-IN", "Tamil"),
    TELUGU("te-IN", "Telugu"),
    KANNADA("kn-IN", "Kannada"),
    MALAYALAM("ml-IN", "Malayalam"),
    MARATHI("mr-IN", "Marathi"),
    GUJARATI("gu-IN", "Gujarati"),
    PUNJABI("pa-IN", "Punjabi"),
    ODIA("od-IN", "Odia");
}
```

The selected language is used for:

- Session planning.
- Interview questions.
- Feedback.
- Learning reports.
- Revision questions.
- Speech recognition.
- Speech generation.
- Explanation responses.

The current TTS speaker selection has a known implementation issue described later.

---

# 11. Authentication architecture

Bodhvani uses stateless JWT authentication.

A JWT (JSON Web Token) is a signed token that allows the backend to identify an authenticated user without maintaining a server-side login session.

Two authentication methods are implemented.

## 11.1 Google sign-in

```mermaid
sequenceDiagram
    participant L as Learner
    participant G as Google
    participant B as Bodhvani Backend
    participant D as PostgreSQL

    L->>G: Sign in
    G-->>L: Google ID token
    L->>B: POST /api/auth/google
    B->>G: Validate signature using Google public keys
    B->>B: Verify issuer, audience and email_verified
    B->>D: Find or create profile
    B->>B: Generate signed JWT
    B-->>L: JWT response
    L->>B: Authenticated API request
    B->>B: Validate JWT
    B-->>L: Protected resource
```

The backend validates:

- Google token signature.
- Token issuer.
- Audience against configured Google client ID.
- Verified email claim.

It then creates or retrieves the profile and issues its own JWT.

The application's JWT uses HS256 and expires after seven days.

## 11.2 Email OTP

OTP means One-Time Password.

The email authentication implementation:

1. Generates a six-digit code.
2. Stores a BCrypt hash rather than the raw code.
3. Sends the code using Spring Mail.
4. Sets a five-minute expiry.
5. Allows a maximum of five verification attempts.
6. Issues a JWT after successful verification.

The OTP send endpoint also applies a 60-second resend cooldown.

### Production restriction

The production Compose file explicitly sets:

```yaml
OTP_ENABLED: "false"
```

Consequently, OTP endpoints return 404 in that deployment.

Google authentication remains available when configured correctly.

## 11.3 JWT user identity

Protected requests use:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The backend validates the JWT and derives the user ID from its subject.

The `UserIdFilter` replaces any client-supplied `X-User-Id` header with the verified JWT subject.

This prevents clients from choosing another user's identity by changing that header.

---

# 12. Database design

Bodhvani uses PostgreSQL 17 with Flyway-managed schema migrations.

Hibernate is configured with:

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate
```

This means Hibernate validates the schema rather than creating or updating tables automatically.

Flyway migrations are the source of truth for database structure.

## 12.1 Entity relationship diagram

```mermaid
erDiagram
    PROFILES {
        UUID id PK
        VARCHAR email UK
        VARCHAR preferred_language
    }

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
        TIMESTAMPTZ created_at
    }

    LEARNING_REPORTS {
        UUID id PK
        UUID session_id FK
        JSONB concepts
        JSONB recall_questions
        VARCHAR next_topic
        TIMESTAMPTZ created_at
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
    LEARNING_SESSIONS ||--o{ CONCEPT_REVIEWS : tracks
```

**Important:** `learning_sessions.user_id` is stored as a string and is not declared as a foreign key to `profiles.id` in the SQL migrations. The profile relationship is managed by application logic.

## 12.2 Migration history

| Migration | File                        | Purpose                 |
| --------- | --------------------------- | ----------------------- |
| V1        | `V1__create_sessions.sql`   | Learning sessions       |
| V2        | `V2__create_turns.sql`      | Conversation turns      |
| V3        | `V3__create_reports.sql`    | Learning reports        |
| V4        | `V4__create_profiles.sql`   | User profiles           |
| V5        | `V5__create_email_otps.sql` | Email OTP storage       |
| V6        | `V6__create_reviews.sql`    | Spaced revision history |

### Database relationships

- One learning session can have multiple turns.
- One learning session can have one learning report.
- One learning session can have multiple concept review attempts.
- Profiles have unique email addresses.
- OTP records use email as their primary key.
- Deleting a learning session cascades to its turns, report and reviews.

---

# 13. Backend project structure

The backend directory is named exactly:

```text
bhodvani _backend
```

The following is the source structure, grouped by responsibility.

```text
bhodvani _backend/
│
├── pom.xml
├── Dockerfile
├── docker-compose.yml
├── docker-compose.prod.yml
│
└── src/
    ├── main/
    │   ├── java/com/bhodvani/backend/
    │   │
    │   │   ├── BackendApplication.java
    │   │   │
    │   │   ├── audio/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── auth/
    │   │   │   ├── config/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   ├── entity/
    │   │   │   ├── repository/
    │   │   │   └── service/
    │   │   │
    │   │   ├── codebase/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── common/
    │   │   │
    │   │   ├── config/
    │   │   │
    │   │   ├── document/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── interview/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── progress/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── report/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   ├── entity/
    │   │   │   ├── repository/
    │   │   │   └── service/
    │   │   │
    │   │   ├── review/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   ├── entity/
    │   │   │   ├── repository/
    │   │   │   └── service/
    │   │   │
    │   │   ├── sarvam/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   │
    │   │   ├── session/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   ├── entity/
    │   │   │   ├── repository/
    │   │   │   └── service/
    │   │   │
    │   │   └── turn/
    │   │       ├── controller/
    │   │       ├── dto/
    │   │       ├── entity/
    │   │       ├── repository/
    │   │       └── service/
    │   │
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/
    │           ├── V1__create_sessions.sql
    │           ├── V2__create_turns.sql
    │           ├── V3__create_reports.sql
    │           ├── V4__create_profiles.sql
    │           ├── V5__create_email_otps.sql
    │           └── V6__create_reviews.sql
    │
    └── test/
        └── java/com/bhodvani/backend/
            └── BackendApplicationTests.java
```

### Module responsibilities

| Module      | Responsibility                                          |
| ----------- | ------------------------------------------------------- |
| `audio`     | Audio transcription, TTS requests and audio caching     |
| `auth`      | Google authentication, OTP, JWT and user profiles       |
| `codebase`  | GitHub archive retrieval and AI codebase analysis       |
| `common`    | Health endpoint, language enum and API errors           |
| `config`    | Sarvam configuration and HTTP client setup              |
| `document`  | File validation, document jobs and extracted text       |
| `interview` | Socratic planning, prompts, evaluation and explanations |
| `progress`  | XP, levels, streaks and badges                          |
| `report`    | Final learning report generation                        |
| `review`    | Due revision questions and answer evaluation            |
| `sarvam`    | Sarvam chat, speech and document clients                |
| `session`   | Learning session lifecycle and language selection       |
| `turn`      | Conversation turn submission and history                |

### Important implementation classes

| Class                   | Responsibility                                               |
| ----------------------- | ------------------------------------------------------------ |
| `InterviewOrchestrator` | Coordinates AI workflows and validates structured JSON       |
| `PromptBuilder`         | Defines Socratic, teach-back, report and explanation prompts |
| `SarvamChatClient`      | Calls the Sarvam chat API                                    |
| `SarvamSttClient`       | Calls speech-to-text                                         |
| `SarvamTtsClient`       | Calls text-to-speech                                         |
| `SarvamDocumentClient`  | Manages Document AI jobs                                     |
| `JwtService`            | Verifies Google ID tokens and issues application JWTs        |
| `SecurityConfig`        | Configures endpoint security and JWT decoding                |
| `SessionService`        | Creates and manages learning sessions                        |
| `TurnService`           | Evaluates and stores conversation turns                      |
| `ReportService`         | Generates evidence-backed learning reports                   |
| `ReviewService`         | Calculates revision due dates and evaluates answers          |
| `ProgressService`       | Calculates learning XP and achievements                      |

---

# 14. API reference

All endpoints below are derived from the backend controller mappings.

Base URL:

```text
https://bodhvani.duckdns.org
```

Local URL:

```text
http://localhost:8089
```

## Authentication conventions

Protected endpoints require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

The backend derives the authenticated user's identity from the verified JWT.

Do not manually trust or set `X-User-Id` from the frontend. The security filter replaces this header using the JWT subject.

### Authentication summary

| Endpoint                        | Method                | Authentication |
| ------------------------------- | --------------------- | -------------- |
| `/api/health`                   | GET                   | Public         |
| `/api/auth/otp/send`            | POST                  | Public         |
| `/api/auth/otp/verify`          | POST                  | Public         |
| `/api/auth/google`              | POST                  | Public         |
| All other application endpoints | GET/POST/PATCH/DELETE | JWT required   |

The `/api/dev/chat` endpoint is also protected by the global security rule.

## 14.1 Health

### `GET /api/health`

Checks whether the Spring Boot application responds.

**Authentication:** Not required.

**Response — 200**

```json
{
  "status": "UP"
}
```

No database or Sarvam dependency check is performed by this endpoint.

## 14.2 Authentication

### `POST /api/auth/google`

Authenticates a user through Google.

**Authentication:** Not required.

**Request**

```json
{
  "idToken": "GOOGLE_ID_TOKEN_PLACEHOLDER"
}
```

**Response — 200**

```json
{
  "token": "APPLICATION_JWT_PLACEHOLDER"
}
```

**Possible errors**

- `400` — Invalid request body.
- `401` — Google token invalid, audience mismatch or unverified email.

### `POST /api/auth/otp/send`

Requests a six-digit email verification code.

**Authentication:** Not required.

**Request**

```json
{
  "email": "learner@example.com"
}
```

**Response:** Empty success response.

**Possible errors**

- `400` — Invalid email.
- `404` — OTP disabled.
- `429` — Resend cooldown not completed.
- `500` — Mail delivery or unexpected server error.

### `POST /api/auth/otp/verify`

Verifies an email OTP and issues a JWT.

**Authentication:** Not required.

**Request**

```json
{
  "email": "learner@example.com",
  "code": "123456"
}
```

**Response — 200**

```json
{
  "token": "APPLICATION_JWT_PLACEHOLDER"
}
```

**Possible errors**

- `400` — Invalid email or code format.
- `401` — Invalid, expired or exhausted OTP attempts.
- `404` — OTP disabled.
- `500` — Unexpected server error.

**Note:** OTP is disabled by the production Compose configuration.

## 14.3 Profile and portfolio

### `GET /api/profile`

Returns the authenticated user's profile.

**Authentication:** JWT required.

**Response — 200**

```json
{
  "id": "00000000-0000-0000-0000-000000000001",
  "email": "learner@example.com",
  "preferredLanguage": "en-IN"
}
```

The UUID is illustrative.

### `PATCH /api/profile`

Updates the preferred language.

**Authentication:** JWT required.

**Request**

```json
{
  "preferredLanguage": "kn-IN"
}
```

**Response — 200**

The updated profile object:

```json
{
  "id": "00000000-0000-0000-0000-000000000001",
  "email": "learner@example.com",
  "preferredLanguage": "kn-IN"
}
```

**Possible errors**

- `400` — Unsupported language.
- `404` — Profile not found.

### `GET /api/profile/portfolio`

Returns the learner's portfolio.

**Authentication:** JWT required.

**Response shape**

```json
{
  "email": "learner@example.com",
  "preferredLanguage": "en-IN",
  "progress": {
    "xp": 0,
    "level": 1,
    "xpToNextLevel": 200,
    "streak": 0,
    "longestStreak": 0,
    "studiedToday": false,
    "completedSessions": 0,
    "badges": []
  },
  "conceptsUnderstood": 0,
  "topics": []
}
```

The values are illustrative. The actual response is calculated from the user's stored data.

## 14.4 Learning sessions

### `POST /api/sessions`

Creates a new learning session and generates its concept plan.

**Authentication:** JWT required.

**Request**

```json
{
  "topic": "Operating System Scheduling",
  "notes": "Focus on FCFS, SJF and Round Robin.",
  "language": "en-IN",
  "level": "INTERMEDIATE",
  "mode": "TUTOR",
  "maxTurns": 5
}
```

Fields:

| Field      | Type    | Validation                               |
| ---------- | ------- | ---------------------------------------- |
| `topic`    | String  | Required, maximum 200 characters         |
| `notes`    | String  | Optional, maximum 5,000 characters       |
| `language` | String  | Required, one of the supported codes     |
| `level`    | String  | `BEGINNER`, `INTERMEDIATE` or `ADVANCED` |
| `mode`     | String  | `TUTOR` or `TEACH`; optional             |
| `maxTurns` | Integer | 3–12                                     |

If mode is omitted, the orchestrator defaults to `TUTOR`.

**Response — 201**

```json
{
  "id": "00000000-0000-0000-0000-000000000001",
  "topic": "Operating System Scheduling",
  "language": "en-IN",
  "level": "INTERMEDIATE",
  "maxTurns": 5,
  "status": "ACTIVE",
  "openingQuestion": "How would you decide which process should run first?",
  "concepts": [
    "First Come First Served",
    "Shortest Job First",
    "Round Robin"
  ],
  "createdAt": "2026-12-28T10:00:00Z",
  "mode": "TUTOR"
}
```

**Possible errors**

- `400` — Invalid request or unsupported language.
- `429` — Daily session creation limit reached (20 sessions).
- `502` — AI service unavailable or unusable response.
- `500` — Unexpected error.

### `GET /api/sessions`

Lists the authenticated user's sessions.

**Authentication:** JWT required.

**Response — 200**

An array of session response objects.

### `GET /api/sessions/{id}`

Returns a particular session owned by the authenticated user.

**Authentication:** JWT required.

**Path parameter:** `id` — Session UUID.

**Response — 200**

The session response object described above.

**Possible errors**

- `404` — Session not found or does not belong to the user.
- `400` — Invalid UUID.

### `PATCH /api/sessions/{id}/language`

Changes the language of an active session.

**Authentication:** JWT required.

**Request**

```json
{
  "language": "hi-IN"
}
```

**Response — 200**

Updated session response.

**Possible errors**

- `400` — Invalid or unsupported language.
- `404` — Session not found.
- `409` — Session is no longer active.

### `DELETE /api/sessions/{id}`

Deletes a session owned by the authenticated user.

**Authentication:** JWT required.

**Response — 204**

No response body.

The database cascades deletion to related turns, report and concept reviews.

**Possible errors**

- `404` — Session not found.
- `400` — Invalid UUID.

## 14.5 Conversation turns

### `POST /api/sessions/{sessionId}/turns`

Submits a learner response and receives AI feedback.

**Authentication:** JWT required.

**Request**

```json
{
  "clientTurnId": "turn-001",
  "answer": "Round Robin gives each process a fixed time slice.",
  "kind": "ANSWER"
}
```

Fields:

| Field          | Type   | Validation                                                |
| -------------- | ------ | --------------------------------------------------------- |
| `clientTurnId` | String | Required, maximum 100 characters                          |
| `answer`       | String | Optional, maximum 2,000 characters; required for `ANSWER` |
| `kind`         | String | `ANSWER`, `HINT` or `DONT_KNOW`                           |

**Response — 200**

```json
{
  "turnId": "00000000-0000-0000-0000-000000000002",
  "turnNo": 1,
  "answer": "Round Robin gives each process a fixed time slice.",
  "feedback": "Good start. You have identified the time-sharing idea.",
  "action": "NEXT",
  "question": "Why is a fixed time slice useful?",
  "concept": "Round Robin",
  "turnsLeft": 4
}
```

The values are illustrative.

**Possible errors**

- `400` — Invalid body or empty answer for `ANSWER`.
- `404` — Session not found.
- `409` — Session finished, inactive, maximum turns reached or duplicate turn conflict.
- `502` — AI service unavailable.
- `500` — Unexpected error.

A repeated `clientTurnId` returns the previously saved turn response rather than calling AI again.

### `GET /api/sessions/{sessionId}/turns`

Returns conversation history.

**Authentication:** JWT required.

**Response — 200**

An array of turn response objects.

**Possible errors**

- `404` — Session not found.
- `400` — Invalid UUID.

## 14.6 Audio

### `POST /api/sessions/{sessionId}/transcribe`

Transcribes an uploaded audio file.

**Authentication:** JWT required.

**Content type:** `multipart/form-data`

**Form field**

| Field  | Type       |
| ------ | ---------- |
| `file` | Audio file |

**Accepted content types:** `audio/*` and `video/webm`.

**Response — 200**

```json
{
  "transcript": "I think gravity pulls objects towards Earth."
}
```

**Possible errors**

- `400` — Empty or unsupported audio content type.
- `404` — Session not found.
- `413` — Upload exceeds configured request limit.
- `502` — Speech service unavailable.

### `POST /api/sessions/{sessionId}/audio`

Generates speech for the session's opening question.

**Authentication:** JWT required.

**Request body:** None.

**Response — 200**

Binary MP3 audio.

**Content type:** `audio/mpeg`

### `POST /api/sessions/{sessionId}/speak`

Generates speech from user-supplied text using a selected style.

**Authentication:** JWT required.

**Request**

```json
{
  "text": "Let us understand gravity through an example.",
  "style": "TEACHER"
}
```

Fields:

| Field   | Type   | Validation                         |
| ------- | ------ | ---------------------------------- |
| `text`  | String | Required, maximum 2,500 characters |
| `style` | String | `TEACHER`, `STORY` or `KIDS`       |

**Response — 200**

Binary MP3 audio.

**Content type:** `audio/mpeg`

**Important:** The requested style-specific speaker is currently not forwarded correctly to the Sarvam request.

### `POST /api/sessions/{sessionId}/turns/{turnId}/audio`

Generates speech for a stored turn's feedback and next question.

**Authentication:** JWT required.

**Request body:** None.

**Response — 200**

Binary MP3 audio.

**Content type:** `audio/mpeg`

**Possible errors**

- `404` — Session or turn not found.
- `502` — TTS service unavailable.

## 14.7 Learning explanations

### `POST /api/sessions/{sessionId}/explain`

Generates a contextual explanation.

**Authentication:** JWT required.

**Request**

```json
{
  "mode": "EXPLAIN",
  "question": "Why does Round Robin prevent starvation?"
}
```

Fields:

| Field      | Type   | Validation                                               |
| ---------- | ------ | -------------------------------------------------------- |
| `mode`     | String | `EXPLAIN`, `SUMMARIZE`, `STUDY_PLAN`, `STORY`, `ANALOGY` |
| `question` | String | Optional, maximum 1,000 characters                       |

**Response — 200**

```json
{
  "explanation": "Round Robin gives each process a limited time slice...",
  "diagram": null
}
```

`diagram` contains Mermaid source when the model supplies one, otherwise it can be `null`.

**Possible errors**

- `400` — Invalid mode or request.
- `404` — Session not found.
- `502` — AI service unavailable.

## 14.8 Reports

### `POST /api/sessions/{sessionId}/complete`

Completes a session and generates its learning report.

**Authentication:** JWT required.

**Request body:** None.

**Response — 200**

```json
{
  "sessionId": "00000000-0000-0000-0000-000000000001",
  "concepts": [
    {
      "name": "Round Robin",
      "state": "UNDERSTOOD",
      "evidence": "Round Robin gives each process a fixed time slice."
    }
  ],
  "recallQuestions": [
    "Why does Round Robin use time slices?"
  ],
  "nextTopic": "CPU Scheduling Algorithms",
  "createdAt": "2026-12-28T10:30:00Z"
}
```

The example is illustrative.

**Possible errors**

- `404` — Session not found.
- `409` — No recorded `ANSWER` turns.
- `502` — AI service unavailable.
- `500` — Unexpected error.

If a report already exists, the existing report is returned.

### `GET /api/sessions/{sessionId}/report`

Retrieves the stored learning report.

**Authentication:** JWT required.

**Response — 200**

The same report response structure.

**Possible errors**

- `404` — Session or report not found.

## 14.9 Documents

### `POST /api/documents`

Uploads a document for text extraction.

**Authentication:** JWT required.

**Content type:** `multipart/form-data`

**Form fields**

| Field      | Type                    |
| ---------- | ----------------------- |
| `file`     | Document file           |
| `language` | Supported language code |

**Response — 200**

For TXT or Markdown:

```json
{
  "jobId": null,
  "status": "completed",
  "text": "Extracted document text..."
}
```

For Sarvam Document AI:

```json
{
  "jobId": "example-job-id",
  "status": "pending",
  "text": null
}
```

**Supported extensions:** `.txt`, `.md`, `.pdf`, `.docx`, `.png`, `.jpg`, `.jpeg`.

**Possible errors**

- `400` — Empty file or invalid language.
- `401` — Authentication missing or invalid.
- `413` — Upload exceeds 10 MB.
- `415` — Unsupported file extension.
- `502` — Document processing service unavailable.

### `GET /api/documents/{jobId}`

Checks the status of a document-processing job.

**Authentication:** JWT required.

**Response — 200**

```json
{
  "jobId": "example-job-id",
  "status": "completed",
  "text": "Extracted Markdown content..."
}
```

The status and text depend on Sarvam's response.

**Possible errors**

- `404` — Job not found or does not belong to the user.
- `502` — Document service unavailable.

**Implementation limitation:** Job ownership is held in memory, so job tracking does not survive application restarts.

## 14.10 GitHub codebase analysis

### `POST /api/codebase`

Starts analysis of a public GitHub repository.

**Authentication:** JWT required.

**Request**

```json
{
  "url": "https://github.com/OWNER/REPOSITORY",
  "mode": "EXPLAIN",
  "language": "en-IN"
}
```

Fields:

| Field      | Type   | Validation                                          |
| ---------- | ------ | --------------------------------------------------- |
| `url`      | String | Must match the configured public GitHub URL pattern |
| `mode`     | String | `EXPLAIN` or `DOCS`                                 |
| `language` | String | Supported language code                             |

**Response — 200**

```json
{
  "jobId": "example-job-id",
  "status": "running",
  "markdown": null,
  "filesRead": 0,
  "filesSkipped": 0
}
```

**Possible errors**

- `400` — Invalid URL, language or mode.
- `401` — Authentication missing or invalid.
- `429` — Another repository job is already running for this user.
- `502` — AI service unavailable.
- `500` — Repository analysis failed.

### `GET /api/codebase/{jobId}`

Retrieves the status and result of an analysis job.

**Authentication:** JWT required.

**Response — 200**

```json
{
  "jobId": "example-job-id",
  "status": "completed",
  "markdown": "# Project overview\n...",
  "filesRead": 12,
  "filesSkipped": 4
}
```

Possible job statuses include `running`, `completed` and `failed`.

**Possible errors**

- `404` — Job not found or does not belong to the user.

Job state is stored in memory.

## 14.11 Spaced revision

### `GET /api/reviews/due`

Returns concepts that are due for revision.

**Authentication:** JWT required.

**Response — 200**

```json
[
  {
    "sessionId": "00000000-0000-0000-0000-000000000001",
    "topic": "Operating System Scheduling",
    "concept": "Round Robin",
    "language": "en-IN",
    "stage": 0
  }
]
```

The stage represents the number of successful review attempts.

### `POST /api/reviews/question`

Generates a revision question for a due concept.

**Authentication:** JWT required.

**Request**

```json
{
  "sessionId": "00000000-0000-0000-0000-000000000001",
  "concept": "Round Robin"
}
```

**Response — 200**

```json
{
  "question": "Why does Round Robin use a fixed time quantum?"
}
```

**Possible errors**

- `400` — Invalid request.
- `404` — Session not found.
- `409` — Concept is not currently due.
- `502` — AI service unavailable.

### `POST /api/reviews`

Submits a revision answer.

**Authentication:** JWT required.

**Request**

```json
{
  "sessionId": "00000000-0000-0000-0000-000000000001",
  "concept": "Round Robin",
  "question": "Why does Round Robin use a fixed time quantum?",
  "answer": "It gives each process a limited amount of CPU time."
}
```

Validation:

| Field       | Validation                         |
| ----------- | ---------------------------------- |
| `sessionId` | Required UUID                      |
| `concept`   | Required                           |
| `question`  | Required, maximum 1,000 characters |
| `answer`    | Required, maximum 2,000 characters |

**Response — 200**

```json
{
  "correct": true,
  "feedback": "You correctly explained the time-sharing principle.",
  "mastered": false,
  "nextDueAt": "2026-12-31T10:00:00Z"
}
```

The actual result depends on AI evaluation and the review schedule.

**Possible errors**

- `400` — Invalid request.
- `404` — Session not found.
- `409` — Concept is not due.
- `502` — AI service unavailable.

## 14.12 Progress

### `GET /api/progress`

Returns the learner's progress.

**Authentication:** JWT required.

**Response — 200**

```json
{
  "xp": 150,
  "level": 1,
  "xpToNextLevel": 50,
  "streak": 2,
  "longestStreak": 3,
  "studiedToday": true,
  "completedSessions": 1,
  "badges": [
    {
      "code": "FIRST_SESSION",
      "title": "First step",
      "current": 1,
      "target": 1,
      "unlocked": true
    }
  ]
}
```

Values are illustrative.

## 14.13 Development endpoint

### `GET /api/dev/chat`

Returns a sample AI response about gravity.

**Authentication:** JWT required.

**Response — 200**

```json
{
  "reply": "Gravity attracts objects towards each other."
}
```

This is a development/testing endpoint. It is not a public health endpoint.

It should be disabled or removed from production before a wider public release.

## 14.14 Error responses

The backend uses an `ApiError` structure for handled API errors.

```json
{
  "code": "AI_UNAVAILABLE",
  "message": "Please try again",
  "retryable": true
}
```

The fields are:

| Field       | Meaning                   |
| ----------- | ------------------------- |
| `code`      | Error identifier          |
| `message`   | Human-readable message    |
| `retryable` | Whether retrying may help |

The AI error handler returns HTTP 502.

The unexpected exception handler returns HTTP 500.

Validation and framework-generated error responses may use the framework's response structure rather than the custom `ApiError` shape.

The API reference's error codes are representative of the relevant service/controller behaviour, not a guarantee that every failure path has a unique custom code.

---

# 15. Environment variables

The backend loads an optional `.env` file through Spring configuration import:

```yaml
spring:
  config:
    import: optional:file:.env[.properties]
```

Docker Compose also reads `.env` for variable substitution.

**Never commit actual API keys, JWT secrets, Google credentials or database passwords.**

Create a local `.env` file in `bhodvani _backend`.

### Environment reference

| Variable           | Required                | Example placeholder                          | Purpose                   |
| ------------------ | ----------------------- | -------------------------------------------- | ------------------------- |
| `DB_URL`           | Local default available | `jdbc:postgresql://localhost:15434/bodhvani` | JDBC database URL         |
| `DB_USER`          | Local default available | `bodhvani`                                   | Database user             |
| `DB_PASSWORD`      | Production required     | `REPLACE_WITH_DB_PASSWORD`                   | Database password         |
| `JWT_SECRET`       | Yes                     | `REPLACE_WITH_LONG_RANDOM_SECRET`            | HS256 signing key         |
| `GOOGLE_CLIENT_ID` | Google login            | `REPLACE_WITH_GOOGLE_CLIENT_ID`              | Google OAuth audience     |
| `FRONTEND_ORIGIN`  | Browser integration     | `http://localhost:5173`                      | Allowed CORS origin       |
| `PORT`             | Optional                | `8089`                                       | Application server port   |
| `SARVAM_API_KEY`   | Real Sarvam mode        | `REPLACE_WITH_SARVAM_API_KEY`                | Sarvam API authentication |
| `SARVAM_MOCK`      | Optional                | `true`                                       | Enable mock AI clients    |
| `OTP_ENABLED`      | Optional                | `true`                                       | Enable email OTP          |
| `REVIEW_INTERVALS` | Optional                | `1,3,7`                                      | Spaced revision intervals |
| `DOMAIN`           | Production              | `bodhvani.duckdns.org`                       | Caddy domain              |

### Example `.env`

The following is a template, not a production secret configuration.

```env
# Database
DB_URL=jdbc:postgresql://localhost:15434/bodhvani
DB_USER=bodhvani
DB_PASSWORD=REPLACE_WITH_LOCAL_DB_PASSWORD

# Security
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
GOOGLE_CLIENT_ID=REPLACE_WITH_GOOGLE_CLIENT_ID

# Application
FRONTEND_ORIGIN=http://localhost:5173
PORT=8089

# Sarvam AI
SARVAM_API_KEY=REPLACE_WITH_SARVAM_API_KEY
SARVAM_MOCK=true

# Email OTP
OTP_ENABLED=true

# Revision intervals
REVIEW_INTERVALS=1,3,7

# Production domain
DOMAIN=bodhvani.duckdns.org
```

For local mock mode, the Sarvam API key is not required for mock chat, mock STT, mock TTS or mock document responses.

For real Sarvam integration, set:

```env
SARVAM_MOCK=false
SARVAM_API_KEY=REPLACE_WITH_SARVAM_API_KEY
```

### Important configuration details

- `DB_URL` defaults to `localhost:15434`, not PostgreSQL's usual host port 5432.
- The local Compose file maps host port `15434` to container port `5432`.
- The production Compose file overrides the database URL with `db:5432`.
- The production Compose file overrides `OTP_ENABLED` to `false`.
- The application listens on port `8089` by default.
- `JWT_SECRET` has no fallback value in `application.yml`.
- `SARVAM_MOCK` defaults to `false`.
- `FRONTEND_ORIGIN` defaults to `http://localhost:5173`.

---

# 16. Local development setup

This section assumes Windows PowerShell, but the same project can be built on Linux and macOS with equivalent commands.

## 16.1 Prerequisites

Install:

| Software       | Purpose                    |
| -------------- | -------------------------- |
| Java 21 JDK    | Compile and run backend    |
| Docker Desktop | Run PostgreSQL and Mailpit |
| IntelliJ IDEA  | Java development           |
| DBeaver        | Database inspection        |
| Git            | Clone repository           |
| Maven          | Build and run the project  |

Verify Java:

```powershell
java -version
```

Verify Docker:

```powershell
docker --version
docker compose version
```

## 16.2 Clone the repository

```powershell
git clone https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant.git
```

Enter the backend directory.

**Keep the quotation marks because the folder name contains a space.**

```powershell
cd "bodhvani--an-AI-Learning-assistant\bhodvani _backend"
```

If you cloned into another directory, adjust only the parent path.

## 16.3 Create the environment file

Create `.env` in the backend directory.

```powershell
New-Item -ItemType File -Path .env -Force
```

Open it:

```powershell
notepad .env
```

Add the local values from the environment section.

Use a long random JWT secret.

For local development, a real Google client ID is required only when testing Google sign-in.

## 16.4 Start PostgreSQL and Mailpit

The development Compose file starts two services:

- PostgreSQL 17.
- Mailpit email testing service.

Start them:

```powershell
docker compose up -d
```

Check the containers:

```powershell
docker compose ps
```

Check database logs:

```powershell
docker compose logs db
```

Check Mailpit:

```powershell
docker compose logs mail
```

### Local ports

| Service        | Host address            | Container port |
| -------------- | ----------------------- | -------------: |
| PostgreSQL     | `localhost:15434`       |           5432 |
| Mailpit SMTP   | `localhost:1025`        |           1025 |
| Mailpit Web UI | `http://localhost:8025` |           8025 |
| Spring Boot    | `localhost:8089`        |           8089 |

The PostgreSQL port is intentionally mapped to `15434`.

Do not change it in DBeaver or `DB_URL` unless you also change the Compose mapping and application configuration.

## 16.5 Connect DBeaver

Open DBeaver and create a PostgreSQL connection.

Use:

| Setting  | Value               |
| -------- | ------------------- |
| Host     | `localhost`         |
| Port     | `15434`             |
| Database | `bodhvani`          |
| Username | `bodhvani`          |
| Password | The value in `.env` |

Test the connection.

Once the backend starts, Flyway should apply the six migrations.

You should see the Flyway history table and the application tables.

Expected tables:

```text
flyway_schema_history
learning_sessions
session_turns
learning_reports
profiles
email_otps
concept_reviews
```

## 16.6 Run the backend with Maven

The Docker Compose development file does not define an application service. It starts only PostgreSQL and Mailpit.

Run Spring Boot separately.

Using Maven:

```powershell
mvn spring-boot:run
```

Or use the Maven wrapper:

```powershell
.\mvnw.cmd spring-boot:run
```

The application should listen on:

```text
http://localhost:8089
```

## 16.7 Run through IntelliJ IDEA

1. Open IntelliJ IDEA.
2. Select Open Project.
3. Choose the `bhodvani _backend` directory.
4. Allow Maven dependencies to load.
5. Set the project SDK to Java 21.
6. Open `BackendApplication.java`.
7. Ensure `.env` exists in the working directory.
8. Run the application.

The `.env` file is imported by Spring from the process working directory. If IntelliJ uses a different working directory, the variables may not be loaded.

Set the working directory to the backend folder.

## 16.8 Enable mock mode

For local workflow testing without Sarvam API calls:

```env
SARVAM_MOCK=true
```

Restart the application after changing configuration.

The mock client returns deterministic example chat responses.

Mock TTS returns empty audio bytes, so a successful mock audio endpoint does not demonstrate playable speech.

## 16.9 Test the health endpoint

```powershell
Invoke-RestMethod -Uri "http://localhost:8089/api/health"
```

Expected output:

```text
status
------
UP
```

## 16.10 Test email using Mailpit

Keep these development mail settings:

```yaml
spring:
  mail:
    host: localhost
    port: 1025
```

Set:

```env
OTP_ENABLED=true
```

Start the backend and request an OTP.

Open:

```text
http://localhost:8025
```

Mailpit captures the test email locally.

Do not use Mailpit as a production email delivery service.

## 16.11 Build the project

```powershell
mvn clean package
```

The Dockerfile itself uses:

```powershell
mvn -q -B clean package -DskipTests
```

That command builds the application without executing tests.

---

# 17. AWS EC2 deployment

This section describes the production deployment model used by the repository's Docker Compose configuration.

The deployment consists of:

- AWS EC2 virtual machine.
- Docker Engine.
- Docker Compose.
- PostgreSQL 17.
- Spring Boot container.
- Caddy reverse proxy.
- DuckDNS domain.

**Important:** EC2 pricing, DNS configuration and AWS interface labels can change. Treat the infrastructure recommendations below as operational guidance and verify current AWS pricing and limits before provisioning.

## 17.1 Create an EC2 instance

Open AWS Console.

Navigate to:

`EC2 → Instances → Launch instances`

Choose an Ubuntu Server LTS image.

For a small personal deployment, select an instance with enough memory for:

- Operating system.
- PostgreSQL.
- JVM.
- Caddy.
- Docker.

A 2 GB instance can be restrictive when building the Maven image on the same machine.

A 4 GB instance is a more comfortable starting point, but actual requirements depend on workload.

Do not assume that a particular instance size guarantees sufficient memory.

## 17.2 Configure the security group

Create a security group with these inbound rules:

| Type  | Port | Source          | Purpose                   |
| ----- | ---: | --------------- | ------------------------- |
| SSH   |   22 | Your trusted IP | Administration            |
| HTTP  |   80 | `0.0.0.0/0`     | HTTP and ACME validation  |
| HTTPS |  443 | `0.0.0.0/0`     | Secure application access |

For IPv6 deployments, configure equivalent IPv6 rules where required.

Do not expose PostgreSQL port 5432 publicly.

Do not expose application port 8089 publicly.

Restrict SSH access to trusted addresses rather than opening it to the entire internet.

## 17.3 Allocate an Elastic IP

An Elastic IP provides a stable public IPv4 address for an EC2 instance.

In the AWS console:

1. Open EC2.
2. Select Elastic IPs.
3. Allocate an Elastic IP.
4. Associate it with your EC2 instance.
5. Record the allocated address.

An Elastic IP can incur charges depending on AWS's current public IPv4 pricing and usage conditions.

## 17.4 Configure DuckDNS

Open:

[https://www.duckdns.org](https://www.duckdns.org)

Create or select the domain:

```text
bodhvani.duckdns.org
```

Point it to the EC2 Elastic IP.

Use your DuckDNS account's update mechanism to maintain the IP if required.

Check DNS resolution:

```powershell
nslookup bodhvani.duckdns.org
```

The resolved public IP should match your EC2 Elastic IP.

Do not proceed with HTTPS setup until DNS resolves correctly.

## 17.5 Connect to EC2

From PowerShell, use your downloaded SSH private key.

```powershell
ssh -i "C:\path\to\YOUR_KEY.pem" ubuntu@YOUR_EC2_PUBLIC_IP
```

Replace the path and IP with your actual values.

Ensure the private key has appropriate local permissions.

Never upload the private key to GitHub.

If SSH times out, check the security group, public IP, instance status and routing.

## 17.6 Install Docker

Update packages:

```bash
sudo apt update
sudo apt upgrade -y
```

Install Docker using the official Docker Engine installation instructions for your Ubuntu release.

After installation, verify:

```bash
docker --version
docker compose version
```

The deployment requires Docker Compose v2.

If your installation uses the Docker repository, follow the official instructions at:

[https://docs.docker.com/engine/install/ubuntu/](https://docs.docker.com/engine/install/ubuntu/)

## 17.7 Configure swap

Small EC2 instances may run out of memory during Maven image builds.

Swap is disk space used as additional virtual memory. It is slower than RAM and should not replace adequate physical memory.

Check current memory:

```bash
free -h
```

Create a 2 GB swap file:

```bash
sudo fallocate -l 2G /swapfile
```

Set permissions:

```bash
sudo chmod 600 /swapfile
```

Format:

```bash
sudo mkswap /swapfile
```

Enable:

```bash
sudo swapon /swapfile
```

Verify:

```bash
free -h
```

Persist swap across reboots:

```bash
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Only add this entry once.

## 17.8 Clone the repository

```bash
git clone https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant.git
```

Enter the backend folder:

```bash
cd "bodhvani--an-AI-Learning-assistant/bhodvani _backend"
```

The quotes are necessary because the directory contains a space.

## 17.9 Create production environment variables

Create the production `.env` file:

```bash
nano .env
```

Template:

```env
DB_PASSWORD=REPLACE_WITH_A_STRONG_DATABASE_PASSWORD

JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET

GOOGLE_CLIENT_ID=REPLACE_WITH_GOOGLE_CLIENT_ID

FRONTEND_ORIGIN=REPLACE_WITH_YOUR_ALLOWED_FRONTEND_ORIGIN

SARVAM_API_KEY=REPLACE_WITH_SARVAM_API_KEY

SARVAM_MOCK=false

OTP_ENABLED=false

REVIEW_INTERVALS=1,3,7

DOMAIN=bodhvani.duckdns.org
```

The production Compose file sets the application database URL and application port internally.

Do not add a localhost database URL to production.

Do not commit `.env`.

Generate a strong random database password and JWT secret.

For example, on Ubuntu:

```bash
openssl rand -hex 32
```

Use the output as a secret value locally. Do not publish it.

## 17.10 Understand the production Compose configuration

The production Compose file defines three services:

| Service | Responsibility      |
| ------- | ------------------- |
| `db`    | PostgreSQL 17       |
| `app`   | Spring Boot backend |
| `caddy` | HTTPS reverse proxy |

The database:

- Uses a persistent Docker volume.
- Has a PostgreSQL readiness check.
- Is not published to a host port.

The application:

- Builds from the backend Dockerfile.
- Loads `.env`.
- Connects to `db:5432`.
- Runs on port 8089.
- Disables OTP.

Caddy:

- Publishes ports 80 and 443.
- Proxies requests to `app:8089`.
- Uses a persistent data volume for certificates and other Caddy data.

## 17.11 Build and start the production services

From the backend directory:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Check service status:

```bash
docker compose -f docker-compose.prod.yml ps
```

Inspect logs:

```bash
docker compose -f docker-compose.prod.yml logs -f app
```

Check database:

```bash
docker compose -f docker-compose.prod.yml logs -f db
```

Check Caddy:

```bash
docker compose -f docker-compose.prod.yml logs -f caddy
```

## 17.12 Configure HTTPS

The production Compose file runs:

```text
caddy reverse-proxy --from ${DOMAIN} --to app:8089
```

Caddy handles HTTPS certificate provisioning when the domain resolves correctly and the required network access is available.

Before expecting HTTPS to work, verify:

- DuckDNS resolves to the correct public IP.
- Port 80 is reachable.
- Port 443 is reachable.
- The EC2 security group allows both ports.
- No other process is occupying those ports.
- The `DOMAIN` environment variable is correct.

Test:

```bash
curl -I https://bodhvani.duckdns.org
```

Check health:

```bash
curl https://bodhvani.duckdns.org/api/health
```

Expected body:

```json
{
  "status": "UP"
}
```

## 17.13 Updating the deployment

Fetch the latest repository changes:

```bash
git pull origin main
```

Rebuild and restart:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Inspect the result:

```bash
docker compose -f docker-compose.prod.yml ps
```

Check application logs:

```bash
docker compose -f docker-compose.prod.yml logs --tail=200 app
```

If a migration fails, do not blindly delete the database volume or edit Flyway history.

Investigate the migration error and restore from a verified backup if necessary.

## 17.14 Monitoring logs

Follow all production logs:

```bash
docker compose -f docker-compose.prod.yml logs -f
```

Application only:

```bash
docker compose -f docker-compose.prod.yml logs -f app
```

PostgreSQL only:

```bash
docker compose -f docker-compose.prod.yml logs -f db
```

Caddy only:

```bash
docker compose -f docker-compose.prod.yml logs -f caddy
```

Check resource consumption:

```bash
docker stats
```

Check disk space:

```bash
df -h
```

Check memory:

```bash
free -h
```

## 17.15 Database backups

The production database is stored in the `db-data` Docker volume.

A Docker volume is persistent across normal container recreation, but it is not a backup.

Create a backup directory outside the container:

```bash
mkdir -p "$HOME/bodhvani-backups"
```

Create a database dump:

```bash
docker compose -f docker-compose.prod.yml exec -T db \
  pg_dump -U bodhvani -d bodhvani \
  > "$HOME/bodhvani-backups/bodhvani-$(date +%F-%H%M%S).sql"
```

Verify that a backup file exists:

```bash
ls -lh "$HOME/bodhvani-backups"
```

For stronger protection:

- Copy backups to storage outside the EC2 instance.
- Encrypt backups containing user information.
- Restrict access to backup files.
- Test database restoration periodically.
- Maintain more than one backup generation.

### Restore procedure

Restoration can overwrite existing data. Stop application writes and confirm the target database before proceeding.

For an existing database:

```bash
docker compose -f docker-compose.prod.yml exec -T db \
  psql -U bodhvani -d bodhvani \
  < /path/to/VERIFIED_BACKUP.sql
```

Use a real verified backup path. Do not execute this against a database containing data you need to preserve without a recovery plan.

## 17.16 Deployment cost considerations

Your total deployment cost depends on:

- EC2 instance type and region.
- Instance running time.
- Elastic IP/public IPv4 charges.
- EBS storage.
- Outbound data transfer.
- Sarvam API consumption.
- Backup storage.
- Domain and DNS arrangements.

DuckDNS provides dynamic DNS, but it does not make AWS infrastructure or AI API usage free.

Use the AWS Pricing Calculator:

[https://calculator.aws/](https://calculator.aws/)

For Sarvam usage and model pricing, consult:

[https://www.sarvam.ai/](https://www.sarvam.ai/)

No fixed monthly cost is claimed here because the required usage and current regional pricing can change.

---

# 18. Troubleshooting

| Problem                               | Likely cause                                       | What to check                                               |
| ------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------- |
| PostgreSQL connection refused         | Wrong port or database not running                 | Check Compose status and host port `15434`                  |
| Password authentication failed        | `.env` and database volume use different passwords | Check existing database credentials                         |
| DBeaver cannot connect                | Using container port instead of mapped host port   | Use `localhost:15434`                                       |
| Spring Boot cannot find database      | Wrong JDBC URL                                     | Local URL uses `localhost:15434`; production uses `db:5432` |
| Flyway migration fails                | Invalid, empty or already-applied migration        | Inspect migration files and `flyway_schema_history`         |
| Docker build fails                    | Insufficient memory or Maven dependency issue      | Check `free -h`, swap and build logs                        |
| SSH connection times out              | Security group, routing or public IP issue         | Verify port 22 and instance reachability                    |
| HTTPS certificate not issued          | DNS or inbound port issue                          | Verify DuckDNS and ports 80/443                             |
| Domain points to wrong machine        | DuckDNS contains an outdated IP                    | Compare DNS with Elastic IP                                 |
| OTP endpoint returns 404              | OTP disabled                                       | Check `OTP_ENABLED` and production Compose override         |
| Google login returns 401              | Invalid ID token or Google client ID mismatch      | Check issuer, audience and verified email                   |
| JWT authentication fails              | Missing or different JWT secret                    | Check `JWT_SECRET` consistency                              |
| AI returns 502                        | Sarvam key, network or model service failure       | Inspect application logs and API configuration              |
| Mock audio is empty                   | Mock TTS deliberately returns empty bytes          | Use real Sarvam mode for audio testing                      |
| Document job disappears after restart | Job state is held in memory                        | Re-upload and check job persistence limitation              |
| GitHub analysis job disappears        | Job state is held in memory                        | Restarted application loses in-memory job data              |
| Voice style does not change           | TTS speaker argument is not forwarded              | Inspect `SarvamTtsClient`                                   |
| CORS error                            | Origin mismatch                                    | Match `FRONTEND_ORIGIN` exactly                             |
| Application listens on wrong port     | `PORT` environment override                        | Verify port 8089 in production                              |
| `JWT_SECRET` missing                  | Environment file not loaded                        | Check working directory and `.env`                          |
| Session cannot change language        | Session is already completed                       | Only active sessions accept language changes                |

## 18.1 PostgreSQL port mismatch

The development Compose file contains:

```yaml
ports:
  - "127.0.0.1:15434:5432"
```

Therefore:

- Host tools connect to `localhost:15434`.
- Containers on the Compose network connect to `db:5432`.

Do not confuse these two addresses.

## 18.2 Database password mismatch

PostgreSQL stores its initialized credentials in its data directory.

Changing `DB_PASSWORD` after the database volume has already been initialized does not automatically change the existing database user's password.

If credentials mismatch:

1. Confirm the password used when the volume was first created.
2. Check the current database credentials.
3. Change the PostgreSQL user password deliberately if required.
4. Update the application environment consistently.

Do not delete the database volume to fix a password mismatch unless you explicitly intend to destroy the stored data.

## 18.3 Empty Flyway migration files

Flyway migration files must contain valid SQL.

Check the migration directory:

```bash
ls -lh src/main/resources/db/migration
```

Inspect a migration:

```bash
cat src/main/resources/db/migration/V1__create_sessions.sql
```

Check Flyway history:

```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history
ORDER BY installed_rank;
```

Do not modify an already-applied migration casually.

Create a new versioned migration for schema changes.

The repository's six migration files should be present and contain their SQL statements.

## 18.4 DuckDNS points to the wrong IP

Run:

```bash
curl -4 ifconfig.me
```

Compare with:

```powershell
nslookup bodhvani.duckdns.org
```

If the addresses differ, correct the DuckDNS update.

Make sure the domain points to the Elastic IP, not an old automatically assigned public address.

## 18.5 SSH timeout

Check:

- EC2 instance state is running.
- Security group permits port 22.
- Your current public IP is allowed.
- Correct public IP is being used.
- SSH private key is correct.
- Network ACL and routing permit the connection.

Try:

```powershell
ssh -v -i "C:\path\to\YOUR_KEY.pem" ubuntu@YOUR_EC2_PUBLIC_IP
```

The verbose output helps distinguish a network timeout from an authentication failure.

## 18.6 Misplaced configuration keys in application.yml

The configuration uses nested YAML keys.

For example:

```yaml
app:
  jwt-secret: ${JWT_SECRET}
  google-client-id: ${GOOGLE_CLIENT_ID:}
  otp-enabled: ${OTP_ENABLED:true}
```

And:

```yaml
sarvam:
  api-key: ${SARVAM_API_KEY:}
  mock: ${SARVAM_MOCK:false}
```

Keep each property under the correct parent.

A property placed at the wrong indentation level may not bind to the expected Spring configuration.

---

# 19. Security considerations

Security is an ongoing engineering responsibility, not a single configuration setting.

### Authentication

- JWT tokens are signed using HS256.
- Tokens expire after seven days.
- Google ID tokens are checked for issuer, audience and verified email.
- The authenticated user ID comes from the verified token subject.

### Database

- PostgreSQL is not published on a public host port in production Compose.
- Hibernate uses schema validation rather than automatic schema creation.
- Flyway manages schema changes.
- Database volumes provide persistence, not backup protection.

### API access

- Health and authentication routes are public.
- Other routes require JWT authentication.
- CORS is restricted to the configured frontend origin.
- The `X-User-Id` header is replaced using authenticated identity.

### OTP

- OTP values are BCrypt-hashed.
- OTP expiry is five minutes.
- Verification attempts are limited to five.
- Resend cooldown is 60 seconds.
- OTP is disabled by the production Compose configuration.

### Uploads

- Multipart requests are limited to 10 MB.
- Document extensions are checked.
- Audio content types are checked.
- Text document responses are limited to 12,000 characters.

### Secrets

Never commit:

- Sarvam API keys.
- Google credentials.
- JWT secrets.
- Database passwords.
- SSH private keys.
- Production `.env` files.

Use restricted file permissions for production environment files.

### Operational security

- Keep SSH access restricted.
- Expose only required public ports.
- Keep PostgreSQL internal.
- Back up the database securely.
- Avoid exposing stack traces to clients.
- Monitor dependency updates.

---

# 20. Known limitations and bugs

This section is intentionally explicit. These are findings from inspecting the current repository implementation.

## 20.1 Known implementation bugs

| Finding                                    | Actual behaviour                                                                               | Impact                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| TTS speaker propagation                    | `SarvamTtsClient` uses `props.ttsSpeaker()` even when a different speaker argument is supplied | `TEACHER`, `STORY` and `KIDS` may use the same configured default speaker |
| Session ownership and profile relationship | `learning_sessions.user_id` is not a foreign key to `profiles.id`                              | Referential integrity is not enforced at the database level               |
| Report evidence verification               | Evidence is checked using substring matching against normalised answers                        | Semantically correct evidence may be rejected if wording differs          |
| In-memory audio cache                      | Audio bytes are stored in a local concurrent map                                               | Cache is lost on restart and is not shared across instances               |

## 20.2 Potential security and reliability risks

These findings should be reviewed before treating the deployment as production-ready.

| Risk                                    | Evidence in implementation                                                                                                | Recommended action                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| In-memory document job ownership        | Document jobs and owners are stored in concurrent maps                                                                    | Persist jobs and ownership in PostgreSQL                                  |
| In-memory GitHub job results            | Repository analysis state is held in concurrent maps                                                                      | Use durable job storage and a background worker                           |
| No general API rate limiting            | Security configuration does not define a global rate limiter                                                              | Add per-user and per-IP throttling                                        |
| Development endpoint remains registered | `/api/dev/chat` is protected but available in production                                                                  | Remove or disable it in production                                        |
| Document job ID collision in mock mode  | Mock document client returns the constant `mock-job`                                                                      | Generate unique mock IDs and isolate ownership                            |
| GitHub repository resource consumption  | ZIP archive parsing and file processing have limits but no explicit network download size cap in the shown implementation | Add download limits, timeouts and archive safeguards                      |
| JWT secret strength is not validated    | Secret is injected as a string and used for HS256                                                                         | Enforce a sufficiently strong secret at startup                           |
| OTP concurrency                         | Attempt counting is capped, but OTP resend and verification workflows need concurrency testing                            | Test concurrent requests and transactional behaviour                      |
| Upload content validation               | Document validation relies substantially on file extension; audio relies on content type                                  | Validate file signatures and content                                      |
| Caddy configuration                     | Caddy is configured through the Compose command, with only its data directory mounted                                     | Verify persistent configuration and certificate behaviour during recovery |

### Additional operational observations

**1. Background jobs are not durable**

Document and codebase jobs use in-memory maps. A container restart can lose their status and results.

**2. Mock mode is not a full media simulator**

Mock TTS returns empty bytes. A successful HTTP response should not be treated as proof of audio playback.

**3. Production email OTP is disabled**

The production Compose override sets `OTP_ENABLED=false`. Do not advertise email OTP as an available live login method.

**4. The health endpoint is shallow**

`/api/health` returns `UP` without checking database connectivity or Sarvam availability.

**5. Automated tests are insufficient**

The repository has one Spring context-load test. It does not provide comprehensive verification of authentication, session ownership, AI integration, uploads, reports or revision scheduling.

**6. AI-generated content is not guaranteed to be correct**

Structured JSON validation confirms response shape, not educational correctness. The report's evidence check improves traceability but is not a substitute for human evaluation.

**7. No frontend is included**

The API exists independently. The planned React application is not a completed deliverable.

---

# 21. Roadmap

The following are planned improvements, not claims about existing features.

### Backend improvements

- [ ] Fix style-specific TTS speaker propagation.
- [ ] Persist document-processing jobs.
- [ ] Persist GitHub analysis jobs.
- [ ] Add durable background processing.
- [ ] Add global rate limiting.
- [ ] Add API integration tests.
- [ ] Add authentication and authorization tests.
- [ ] Add upload signature validation.
- [ ] Improve GitHub archive download safeguards.
- [ ] Add comprehensive health checks.
- [ ] Add production-ready email delivery.
- [ ] Improve report evidence matching.
- [ ] Add structured logging and monitoring.
- [ ] Add database backup automation.

### Frontend — planned

- [ ] Build React + TypeScript application.
- [ ] Create mobile-first responsive layouts.
- [ ] Build a voice-first learning interface.
- [ ] Integrate Google sign-in.
- [ ] Integrate multilingual session controls.
- [ ] Build the Socratic conversation interface.
- [ ] Create a visual concept mastery map.
- [ ] Build teach-it-back mode.
- [ ] Add document upload and progress tracking.
- [ ] Create gamified XP and streak dashboards.
- [ ] Build a learner portfolio.
- [ ] Add revision reminders and review screens.
- [ ] Add accessible light and dark themes.

### Future possibilities

- [ ] More robust private GitHub repository integration.
- [ ] Multi-device session continuity.
- [ ] Durable notifications for revision schedules.
- [ ] More detailed learning analytics.
- [ ] Improved speech-style selection.
- [ ] More resilient AI fallback strategies.

---

# 22. Contributing

Contributions, suggestions and bug reports are welcome.

A useful contribution workflow:

1. Fork the repository.
2. Create a feature branch.
3. Make the change.
4. Verify the application builds.
5. Add tests where possible.
6. Submit a pull request with a clear explanation.

Example:

```bash
git clone https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant.git
```

```bash
git checkout -b feature/your-feature-name
```

Build the backend:

```bash
cd "bhodvani _backend"
mvn clean package
```

Do not include secrets, user data or production credentials in commits.

---

# 23. Author

\<div align="center">

\<img src="[https://capsule-render.vercel.app/api?type=rect&height=110&color=0:101827,100:26364C&text=Built%20with%20curiosity.&fontColor=F5B942&fontSize=27&fontAlignY=52](https://capsule-render.vercel.app/api?type=rect\&height=110\&color=0:101827,100:26364C\&text=Built%20with%20curiosity.\&fontColor=F5B942\&fontSize=27\&fontAlignY=52)" width="100%" alt="Built with curiosity"/>

### Shashank

**Software Engineer | Java | Backend Engineering | AI**

\<a href="[https://github.com/Shashank07-debug](https://github.com/Shashank07-debug)">   \<img src="[https://img.shields.io/badge/GitHub-Shashank07--debug-181717?style=for-the-badge&logo=github&logoColor=white](https://img.shields.io/badge/GitHub-Shashank07--debug-181717?style=for-the-badge\&logo=github\&logoColor=white)" alt="GitHub profile"/> \</a>

\<a href="[https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant)">   \<img src="[https://img.shields.io/badge/Explore-Bodhvani-F5B942?style=for-the-badge&logo=github&logoColor=101827](https://img.shields.io/badge/Explore-Bodhvani-F5B942?style=for-the-badge\&logo=github\&logoColor=101827)" alt="Explore Bodhvani"/> \</a>

\<br/>

*The goal is not to give learners more answers.*

*It is to help them discover how much they truly understand.*

\<br/>

\<img src="docs/assets/footer.svg" width="100%" alt="Bodhvani animated closing artwork"/>

**BODHVANI — Learn by understanding. Remember by explaining.**

\</div>

---

\<div align="center">

\<sub>Built for the Sarvam AI hackathon. Backend implementation and deployment documentation reflect the repository inspected for this README.\</sub>

\</div>
