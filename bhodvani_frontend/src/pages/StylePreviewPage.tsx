import * as React from "react";
import {
  AlertCircle,
  Check,
  Mic,
  Moon,
  RefreshCw,
  Sun,
  Volume2,
  WifiOff,
} from "lucide-react";
import { StarGlyph, type StarVisualState } from "@/components/sky/StarGlyph";
import { TutorOrb, type OrbState } from "@/components/sky/TutorOrb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getLanguageOption, LANGUAGES, type LanguageCode } from "@/lib/languages";
import type { SessionMode } from "@/lib/schemas";
import { useAppStore } from "@/stores/app-store";

const SWATCHES = [
  { name: "Deep indigo", token: "bg-sky-deep text-paper", usage: "Night sky background" },
  { name: "Indigo sky", token: "bg-sky-indigo text-paper", usage: "Calm surface" },
  { name: "Marigold", token: "bg-marigold text-sky-deep", usage: "Primary action and XP" },
  { name: "Peacock teal", token: "bg-teal text-sky-deep", usage: "Understood stars" },
  { name: "Coral", token: "bg-coral text-sky-deep", usage: "Revisit and recording" },
  { name: "Paper", token: "bg-paper text-sky-deep border border-border-strong", usage: "Light theme background" },
] as const;

const STAR_STATES: { state: StarVisualState; title: string; note: string }[] = [
  { state: "understood", title: "Understood", note: "Shines steady in peacock teal" },
  { state: "taking-shape", title: "Taking shape", note: "Soft marigold flicker" },
  { state: "revisit", title: "Revisit", note: "Warm coral outline waiting to be lit" },
  { state: "unlit", title: "Unlit", note: "Not yet explored" },
];

const ORB_STATES: OrbState[] = ["idle", "listening", "thinking", "speaking"];

export function StylePreviewPage() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);

  const [orbState, setOrbState] = React.useState<OrbState>("idle");
  const [orbMode, setOrbMode] = React.useState<SessionMode>("TUTOR");
  const langOption = getLanguageOption(language);

  return (
    <div className="flex flex-col gap-8">
      {/* Intro — one clear idea, calm open rhythm, no eyebrow cliché */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
            Light up your sky
          </h1>
          <p className="mt-2.5 text-base text-fg-muted">
            Phase 1 style foundation for Bodhvani. Check contrast across both themes, test
            on-demand Indian script fonts, and preview our core controls before Phase 2.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={toggleTheme}
          className="self-start sm:self-auto"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{theme === "dark" ? "Paper sky (light)" : "Night sky (dark)"}</span>
        </Button>
      </section>

      {/* Color tokens */}
      <section aria-labelledby="palette-heading" className="flex flex-col gap-4">
        <div>
          <h2 id="palette-heading" className="font-display text-2xl font-bold text-fg">
            Color palette
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Every color lives in CSS tokens and meets WCAG AA contrast in both themes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SWATCHES.map((swatch) => (
            <div key={swatch.name} className="overflow-hidden rounded-2xl border border-border bg-surface">
              <div className={`flex h-18 items-end border-b border-border p-3 text-xs font-semibold ${swatch.token}`}>
                {swatch.name}
              </div>
              <p className="p-3 text-xs text-fg-muted">{swatch.usage}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Constellation stars & Tutor orb side by side on desktop */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="sky-card flex flex-col gap-5 rounded-3xl p-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-fg">Concept stars</h2>
            <p className="mt-1 text-sm text-fg-muted">
              Used on the home sky, report, and portfolio. During an interview, concept names
              appear plainly without states.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {STAR_STATES.map((item) => (
              <div
                key={item.state}
                className="flex items-start gap-3 rounded-2xl border border-border bg-surface-sunken p-3.5"
              >
                <StarGlyph state={item.state} size={28} label={item.title} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg">{item.title}</p>
                  <p className="mt-0.5 text-xs text-fg-muted">{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sky-card flex flex-col gap-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-fg">Tutor orb</h2>
              <p className="mt-1 text-sm text-fg-muted">
                Switches cleanly between tutor mode and teach-it-back mode.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={orbMode === "TUTOR" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrbMode("TUTOR")}
              >
                Tutor
              </Button>
              <Button
                variant={orbMode === "TEACH" ? "teal" : "outline"}
                size="sm"
                onClick={() => setOrbMode("TEACH")}
              >
                Teach it back
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface-sunken py-5">
            <TutorOrb state={orbState} mode={orbMode} size="md" />
            <div className="grid w-full max-w-xs grid-cols-2 gap-2 px-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center">
              {ORB_STATES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setOrbState(s)}
                  className={
                    orbState === s
                      ? "btn-transition min-h-11 cursor-pointer rounded-full border border-primary/50 bg-primary-soft px-3.5 text-sm font-semibold text-primary-text"
                      : "btn-transition min-h-11 cursor-pointer rounded-full border border-border bg-surface px-3.5 text-sm font-medium text-fg-muted hover:text-fg"
                  }
                >
                  {s[0]?.toUpperCase()}
                  {s.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Typography & on-demand Indic script loader */}
      <section aria-labelledby="type-heading" className="sky-card flex flex-col gap-5 rounded-3xl p-6">
        <div>
          <h2 id="type-heading" className="font-display text-2xl font-bold text-fg">
            Script-aware typography
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Baloo 2 for display headings and Noto Sans for body copy. Selecting a language loads
            only that script font with extra line height so no matras clip.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((item) => {
            const active = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code as LanguageCode)}
                className={
                  active
                    ? "btn-transition inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-primary bg-primary px-4 text-sm font-semibold text-primary-fg"
                    : "btn-transition inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-surface-sunken px-4 text-sm font-medium text-fg hover:bg-surface-elevated"
                }
              >
                {active && <Check className="h-4 w-4" />}
                <span>{item.nativeName}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-surface-sunken p-5">
          <p className="text-xs text-fg-muted">{langOption.englishName}</p>
          <p className="font-display mt-2 text-2xl font-bold text-fg sm:text-3xl">
            {langOption.sampleLine}
          </p>
          <p className="mt-2 text-base text-fg-muted">
            Body sample at comfortable reading height. Mistakes are never punished here — we say
            &ldquo;Not yet&rdquo; instead of &ldquo;Wrong&rdquo;.
          </p>
        </div>
      </section>

      {/* Core components */}
      <section aria-labelledby="controls-heading" className="flex flex-col gap-5">
        <div>
          <h2 id="controls-heading" className="font-display text-2xl font-bold text-fg">
            Core controls
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            Every touch target is at least 44px high with instant keyboard focus rings.
          </p>
        </div>

        <Tabs defaultValue="inputs" layoutId="preview-tabs">
          <TabsList>
            <TabsTrigger value="inputs">Inputs</TabsTrigger>
            <TabsTrigger value="overlays">Dialogs</TabsTrigger>
            <TabsTrigger value="states">States</TabsTrigger>
          </TabsList>

          <TabsContent value="inputs">
            <div className="sky-card grid grid-cols-1 gap-6 rounded-3xl p-6 lg:grid-cols-2">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2.5">
                  <Button>
                    <Mic className="h-4 w-4" />
                    <span>Primary action</span>
                  </Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="teal">
                    <Volume2 className="h-4 w-4" />
                    <span>Listen</span>
                  </Button>
                  <Button variant="revisit">Not yet</Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="marigold">Marigold reward</Badge>
                  <Badge variant="teal">Understood</Badge>
                  <Badge variant="coral">Revisit</Badge>
                  <Badge variant="teach">Teach it back</Badge>
                  <Badge variant="neutral">Plain concept label</Badge>
                </div>

                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-sunken p-4">
                  <div className="flex min-h-11 items-center justify-between gap-4">
                    <div>
                      <Label htmlFor="sound-toggle" className="cursor-pointer">Sound effects</Label>
                      <p className="text-xs text-fg-muted">Off by default</p>
                    </div>
                    <Switch
                      id="sound-toggle"
                      checked={soundEnabled}
                      onCheckedChange={setSoundEnabled}
                    />
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex min-h-11 items-center justify-between gap-4">
                    <div>
                      <Label htmlFor="haptics-toggle" className="cursor-pointer">Haptics</Label>
                      <p className="text-xs text-fg-muted">Off by default</p>
                    </div>
                    <Switch
                      id="haptics-toggle"
                      checked={hapticsEnabled}
                      onCheckedChange={setHapticsEnabled}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="topic-sample">Topic</Label>
                  <Input
                    id="topic-sample"
                    placeholder="e.g., Photosynthesis or Fractions"
                    maxLength={200}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="notes-sample">Study notes</Label>
                  <Textarea
                    id="notes-sample"
                    placeholder="Paste notes up to 5000 characters, or upload a file in Phase 3."
                    maxLength={5000}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="overlays">
            <div className="sky-card flex flex-wrap items-center gap-3 rounded-3xl p-6">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">Open finish confirmation</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Finish this session?</DialogTitle>
                    <DialogDescription>
                      Once you finish, Bodhvani will build your constellation report with
                      understood concepts and recall questions.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <DialogClose asChild>
                      <Button variant="outline">Keep learning</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Finish session</Button>
                    </DialogClose>
                  </div>
                </DialogContent>
              </Dialog>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Open mobile sheet</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetTitle>Session concepts</SheetTitle>
                  <SheetDescription>
                    In the interview room, concept names are listed plainly and only the active
                    concept is highlighted.
                  </SheetDescription>
                  <ul className="mt-5 flex flex-col gap-2">
                    <li className="rounded-xl border border-primary/50 bg-primary-soft px-4 py-3 text-sm font-semibold text-primary-text">
                      Active concept highlight
                    </li>
                    <li className="rounded-xl border border-border bg-surface-sunken px-4 py-3 text-sm text-fg-muted">
                      Another concept name
                    </li>
                  </ul>
                </SheetContent>
              </Sheet>
            </div>
          </TabsContent>

          <TabsContent value="states">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="sky-card flex flex-col gap-3 rounded-3xl p-5">
                <p className="text-sm font-semibold text-fg">Loading skeleton</p>
                <div className="flex flex-col gap-2.5" aria-hidden="true">
                  <div className="h-5 w-2/3 animate-pulse rounded-lg bg-surface-elevated" />
                  <div className="h-4 w-full animate-pulse rounded-lg bg-surface-elevated" />
                  <div className="h-4 w-5/6 animate-pulse rounded-lg bg-surface-elevated" />
                </div>
              </div>

              <div className="sky-card flex flex-col items-start gap-2 rounded-3xl p-5">
                <StarGlyph state="unlit" size={26} />
                <p className="text-sm font-semibold text-fg">Empty state</p>
                <p className="text-sm text-fg-muted">
                  Your sky is quiet right now. Start your first topic to light a star.
                </p>
              </div>

              <div className="sky-card flex items-start gap-3 rounded-3xl border-coral-border p-5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral-text" />
                <div className="flex flex-1 flex-col gap-3">
                  <div>
                    <p className="text-sm font-semibold text-fg">The tutor is busy</p>
                    <p className="mt-0.5 text-sm text-fg-muted">
                      We never auto-retry a request that uses credits. Try again when ready.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="self-start">
                    <RefreshCw className="h-4 w-4" />
                    <span>Retry</span>
                  </Button>
                </div>
              </div>

              <div className="sky-card flex items-start gap-3 rounded-3xl border-border-strong p-5">
                <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" />
                <div>
                  <p className="text-sm font-semibold text-fg">Offline fallback</p>
                  <p className="mt-0.5 text-sm text-fg-muted">
                    Authenticated API responses are never cached by the service worker.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
