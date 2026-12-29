# BODHVANI — Frontend

<p align="center">
  <img src="docs/readme/hero.svg" alt="Bodhvani — animated wordmark, voice waveform and Indian language scripts" width="100%" />
</p>

<p align="center">
  <strong>Explain it aloud. See what you understand.</strong><br/>
  A voice-first Socratic learning interface built for the Sarvam AI hackathon.
</p>

<p align="center">
  <a href="https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant">Repository</a>
  · React 19
  · TypeScript
  · Vite
  · PWA
</p>

---

## What it does

Bodhvani is a learning app where a learner chooses a topic and language, then works through a guided voice interview. The interface supports spoken answers and typed input, lets learners ask for a hint or indicate that they are unsure, and presents tutor feedback as the session progresses.

The frontend includes language selection for **11 Indian language options**: English (India), Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi and Odia. The selected language controls the app's document language and script font.

The browser app communicates with the Bodhvani API. Sarvam speech and language services are reached through that backend integration; the frontend does not call Sarvam directly.

## Learning flow

<img src="docs/readme/flow.svg" alt="Animated learning flow: choose a topic, explain it, earn XP, and revise" width="100%" />

1. **Pick a topic** — choose a subject, language, level, session mode and turn count.
2. **Explain** — answer the tutor's questions by recording your voice or typing instead.
3. **Get feedback** — use the interview actions such as Hint and Not sure yet, and review the tutor's response.
4. **Complete the session** — the client requests a report and refreshes progress data.
5. **Revise** — the app has a due-reviews API integration; the dedicated Revision screen is currently a placeholder state.

XP and progress are displayed from API responses rather than generated locally by the README or UI.

## Features in the frontend

- **11 language options** with native-script labels and on-demand Anek font loading for Indic scripts.
- **Google sign-in** through Google Identity Services and the backend token endpoint.
- **Two-step onboarding** for language selection and a locally saved first-topic draft.
- **Learning sessions** with topic notes, Beginner / Intermediate / Advanced levels, TUTOR mode, and selectable turn counts (4, 6, 8, 10 or 12).
- **Voice interview room** with tap-to-record / tap-to-stop, a 30-second recording countdown, a waveform visualizer, editable transcript, and a typed-answer alternative.
- **Tutor controls** including Hint and Not sure yet, plus audio playback for opening prompts and tutor turns.
- **Session history and learning path** built from session data.
- **Progress and profile API integration**, including due reviews and portfolio data access in the API client.
- **GitHub codebase explorer** with repository URL input, EXPLAIN mode, a displayed file tree, backend analysis job polling, and rendered Markdown output.
- **Dark and light themes** with a shared token-based visual system.
- **Installable PWA configuration** with automatic service-worker updates and an app-shell cache strategy.

Some navigation destinations are intentionally represented by ready/empty states rather than complete workflows. See [Roadmap](#roadmap).

## Demo screenshots

> **Screenshot placeholders — no product screenshots are included in this README bundle.** Replace each placeholder with a real, current capture from the running frontend. Do not use mockups as evidence of a working feature.

| Screen | Screenshot |
|---|---|
| Home / learning path | `<!-- PLACEHOLDER: add docs/readme/screenshots/home.png -->` |
| Language onboarding | `<!-- PLACEHOLDER: add docs/readme/screenshots/onboarding.png -->` |
| Live voice interview | `<!-- PLACEHOLDER: add docs/readme/screenshots/interview.png -->` |
| Codebase explorer | `<!-- PLACEHOLDER: add docs/readme/screenshots/codebase.png -->` |
| Profile | `<!-- PLACEHOLDER: add docs/readme/screenshots/profile.png -->` |

## Tech stack

| Area | Technology |
|---|---|
| UI | React 19, React DOM |
| Language | TypeScript 5 |
| Build and local server | Vite 6 |
| Styling | Tailwind CSS 4, CSS custom properties |
| Routing | React Router 7 |
| Server state | TanStack Query 5 |
| Client state | Zustand 5 |
| Runtime validation | Zod |
| UI primitives | Radix UI |
| Icons | Lucide React |
| Motion | GSAP, Motion, Anime.js |
| Markdown | React Markdown, remark-gfm |
| Diagrams | Mermaid |
| PWA | vite-plugin-pwa / Workbox |
| Testing | Vitest, jsdom |

## Architecture

<img src="docs/readme/architecture.svg" alt="Frontend architecture from the React UI through the typed API client to the Bodhvani backend and Sarvam services" width="100%" />

The frontend is a browser-based React application. `App.tsx` composes the query provider, API provider, router and route layouts. Pages call the API through the shared API context and typed client. Zod schemas validate request and response data.

The Vite development server proxies `/api` requests to the configured backend target. In production, `VITE_API_URL` supplies the API base URL (or the client falls back to the configured Bodhvani API host). The backend owns the Sarvam integration.

## Codebase explorer

<img src="docs/readme/code-explorer.svg" alt="Animated code explorer with an expanding file tree, typed explanation and a self-drawing flow map" width="100%" />

The frontend includes a repository explorer route that displays a public GitHub file tree and requests backend analysis. The animation below is an explanatory illustration, not a live screenshot.

<img src="docs/readme/divider.svg" alt="Animated voice waveform section divider" width="100%" />

## Frontend folder structure

The frontend lives in `bhodvani_frontend/` in the repository.

```text
bhodvani_frontend/
├── public/
│   ├── favicon.svg
│   └── icons/
├── src/
│   ├── components/
│   │   ├── arena/
│   │   ├── auth/
│   │   ├── codebase/
│   │   ├── game/
│   │   ├── layout/
│   │   └── ui/
│   ├── dev/
│   │   ├── codebase/
│   │   ├── mockups/
│   │   └── motion/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── stores/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── tsconfig.app.json
└── vite.config.ts
```

The tree highlights folders and entry points present in the frontend source. `dev/` contains development-only explorer, mockup and motion routes; these routes are guarded by `import.meta.env.DEV`.

## Local setup

### Requirements

- Node.js and npm.
- Access to a running Bodhvani backend for live API-backed flows.
- A Google OAuth web client ID configured for the local frontend origin if you want to test Google sign-in.

### Install and run

```bash
cd bhodvani_frontend
npm install
cp .env.example .env.local
```

Edit `.env.local` with your own local configuration. Then start Vite:

```bash
npm run dev
```

The development server uses port **5173** and `strictPort: true`. Open `http://localhost:5173`.

For a production build and local preview:

```bash
npm run build
npm run preview
```

The preview server also uses port 5173 and requires that port to be free.

## Environment variables

Create `.env.local` in `bhodvani_frontend/`. Do not commit credentials or private environment files.

| Variable | Purpose | Default / notes |
|---|---|---|
| `VITE_API_URL` | Base URL used by the frontend API client. | If unset or empty, the client falls back to the Bodhvani API host configured in `src/lib/env.ts`. For local proxy use, set it to `http://localhost:5173`. |
| `VITE_GOOGLE_CLIENT_ID` | Google Identity Services web client ID used by the sign-in button. | Supply your own OAuth web client ID; do not copy a credential from another environment. |

Example with placeholders only:

```dotenv
VITE_API_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
```

Vite exposes `VITE_` variables to browser-side code. Treat them as public configuration, not as a place to store secrets. Never put private API keys, Sarvam credentials, database passwords or backend tokens in this file.

## NPM scripts

Run these from `bhodvani_frontend/`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Runs the TypeScript project build, then creates the Vite production bundle. |
| `npm run preview` | Serves the production build on port 5173 (`strictPort`). |
| `npm run typecheck` | Runs `tsc -b --noEmit`. |
| `npm test` | Runs the Vitest suite once. |
| `npm run test:watch` | Starts Vitest in watch mode. |

## Vite API proxy

The Vite config proxies requests whose path starts with `/api` to:

```text
https://bodhvani.duckdns.org
```

The proxy uses `changeOrigin: true` and removes the outgoing `origin` header in its `proxyReq` handler. It listens on port `5173` and refuses to silently switch ports.

For local development through this proxy, set:

```dotenv
VITE_API_URL=http://localhost:5173
```

This makes browser API calls same-origin with Vite, which forwards `/api/...` to the backend target above. If you change the backend host, update the proxy target in `vite.config.ts` as well as the API base URL configuration where appropriate.

## Design system

The frontend's global design tokens are defined in `src/index.css`.

- **Arena palette:** dark background `#0C0E14`, blue `#2B59FF`, green `#2FA84F`, yellow `#FFC531`, and coral `#FF6257`.
- **Surfaces and borders:** solid surface layers and explicit border tokens.
- **Typography:** Anek variable fonts, with script-specific Anek families loaded when an Indic language is selected.
- **Shape:** sharp 0–4 px corners and clear, compact controls.
- **Themes:** dark is the default; a matching light theme is available.
- **Motion:** short UI transitions and animated interview / path components. The stylesheet includes a `prefers-reduced-motion` rule.

The README illustrations use the same arena palette and flat, high-contrast treatment. They are standalone SVGs and do not require JavaScript or external image assets.

## Accessibility and PWA

### Accessibility

The source includes several accessibility-oriented implementation details:

- Semantic page landmarks and form labels in the inspected pages.
- Accessible names and state attributes on controls, including `aria-label`, `aria-checked`, and status / alert roles where appropriate.
- A visible keyboard-focus outline using `:focus-visible`.
- Controls with a minimum target height of 44 px in the shared button styles.
- Increased line height for Indic scripts to reduce clipping of vowel marks and other glyph details.
- A reduced-motion media query that minimizes animation and transition durations.

These are code-level provisions, not a claim of a completed WCAG audit. Test the app with keyboard-only navigation and assistive technology before release.

### Progressive Web App

`vite.config.ts` configures `vite-plugin-pwa` with:

- `registerType: "autoUpdate"`.
- A web app manifest named **Bodhvani**, with standalone display and portrait-primary orientation.
- SVG icons at `public/icons/icon-192.svg` and `public/icons/icon-512.svg`.
- An app-shell navigation fallback to `/index.html`, excluding `/api/` paths.
- Network-only handling for API requests and the configured backend hostname, so authenticated API responses are not cached.
- Runtime caching for selected lazy-loaded diagram assets.

The PWA configuration is part of the production build. Installation and offline behavior should be verified on the target browsers and devices; live learning and API-backed operations still require network access.

## Roadmap

The following items are not presented as completed functionality:

- **Finish the Revision screen.** The current `/revise` route renders an empty / ready-state component; the API client does include due-review operations.
- **Finish Teach it back.** The current `/teach` route is a ready-state page rather than a complete teaching workflow.
- **Complete the profile experience.** The current profile page shows account and preferred-language information; the full badge shelf, streak calendar and learning portfolio are not implemented in that page.
- **Show exact streak-calendar dates.** The current progress API response does not expose the complete `studiedDates[]` list; the frontend notes that completed-session dates do not include review-only days.
- **Expose upcoming reviews.** The current backend integration exposes due reviews, not a separate list of future scheduled reviews.
- **Verify custom voice quality across all supported languages.** The backend notes that custom TTS speaker selection is explicitly mapped for Hindi and English, with other languages requiring voice-quality confirmation.
- **Validate production CORS and OAuth configuration** for the deployed frontend origin and local development origin.
- **Add real demo screenshots** after capturing the current application.
- **Run end-to-end accessibility and PWA installation checks** across supported browsers and devices.

---

## Repository

Frontend source: [`bhodvani_frontend/`](https://github.com/Shashank07-debug/bodhvani--an-AI-Learning-assistant/tree/main/bhodvani_frontend)

Built for the Sarvam AI hackathon.
