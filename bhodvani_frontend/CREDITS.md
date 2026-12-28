# Credits & UI Library Audit

Only components we actively use are copied in and restyled to Bodhvani's CSS tokens.

## Installed & Used (Phase 1)

| Library | Role | License | Status |
|---|---|---|---|
| **Hallmark** (`nutlope/hallmark`) | Design floor & anti-slop audit rules | Open-source (reference ruleset) | Rules audited manually in every phase (not run as a global install to respect `frontend/` boundary) |
| **shadcn/ui** (`@radix-ui/*`, `cva`, `clsx`, `tailwind-merge`) | Single base for buttons, inputs, textareas, tabs, dialogs, sheets, switches, badges | MIT | Installed & configured via `components.json` |
| **Animate UI** (`animate-ui.com` patterns) | Animated tab indicator, dialog, sheet, and tooltip transitions powered by `motion` | MIT | Restyled Motion-wrapped Radix primitives in `src/components/ui/` |
| **lucide-react** | Consistent UI iconography | ISC | Installed |
| **motion** | Screen and component transitions | MIT | Installed |
| **anime.js v4** | XP counting, badge unlocks, SVG path drawing, staggered rewards | MIT | Installed (used heavily in Phases 4–6) |

## Checked & Deferred to Later Phases

| Library | Planned Role | License | Notes |
|---|---|---|---|
| **Vengeance UI** (`vengenceui.com`) | Landing showpiece effect (Phase 2) | MIT | Install individual JSON components via `npx shadcn@latest add` in Phase 2 |
| **UILora** (`uilora.com`) | Reward / hero moments (Phase 5) | Freemium (free web components permitted) | Will check specific free web components in Phase 5; skip any Pro-gated items |
| **Forge UI** (`forgeui.in`) | Dev-only OTP input & notification styles (Phase 2) | Freemium copy-paste (personal/commercial ok, no redistribution as library) | Will adapt free OTP/notification patterns in Phase 2 |
| **Uiverse** (`uiverse.io`) | Loader, toggle, and mic button CSS (Phase 4) | MIT (per-snippet check before copy) | Will rewrite selected snippets strictly to our tokens |
| **21st.dev** | Reference for complex components | Varies per snippet | Check per component if needed |
| **Astryx** (`@astryxdesign/core`) | Fallback accessible primitive only | — | Not needed yet; avoided to prevent a second design system |

## Typography & Fonts

- **Baloo 2** — Google Fonts (SIL Open Font License 1.1) — display headings
- **Noto Sans** & on-demand **Noto Sans Devanagari / Bengali / Tamil / Telugu / Kannada / Malayalam / Gujarati / Gurmukhi / Oriya** — Google Fonts (SIL Open Font License 1.1)
