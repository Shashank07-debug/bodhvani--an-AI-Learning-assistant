# Credits & Component Sources

Only components actively used are kept and styled to Bodhvani's flat notebook tokens.

## Dependencies & Primitives

| Library | Role | License |
|---|---|---|
| **shadcn/ui patterns** (`@radix-ui/react-dialog`, `react-label`, `react-slot`, `react-switch`, `react-tabs`, `cva`, `clsx`, `tailwind-merge`) | Accessible UI primitives in `src/components/ui/` | MIT |
| **lucide-react** | Crisp thin-stroke UI icons | ISC |
| **motion** | Subtle underline tab & transition support (`reducedMotion="user"`) | MIT |
| **anime.js v4** | Reserved for Phase 5 report reveal & counting | MIT |
| **@tanstack/react-query**, **zustand**, **zod**, **react-router-dom** | State, validation, routing, server cache | MIT |

## Typography

- **Anek** variable font family by **Ek Type** (Google Fonts, SIL Open Font License 1.1) — unified type across Latin (`en-IN`), Devanagari (`hi-IN`, `mr-IN`), Bangla (`bn-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), Kannada (`kn-IN`), Malayalam (`ml-IN`), Gujarati (`gu-IN`), Gurmukhi (`pa-IN`), and Odia (`od-IN`). Loaded on demand per selected language.

## Removed in Phase 1 Redesign
- Previous night-sky assets (`StarGlyph.tsx`, `TutorOrb.tsx`, `StylePreviewPage.tsx`) removed after baseline commit `1d9f434`.
- `Baloo 2` and `Noto Sans` replaced by the unified `Anek` variable family.
