import { useEffect, useRef, useState } from "react";
import { AlertTriangle, BookOpen, Loader2, Square, Volume2 } from "lucide-react";
import { MermaidDiagramReveal } from "@/components/codebase/MermaidDiagramReveal";
import { GameButton } from "@/components/game/GameButton";
import { Input } from "@/components/ui/input";
import { createAudioUrlCache, getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import { parseMarkdownBlocks } from "@/lib/codebase/markdown-blocks";
import { stripInlineMarker } from "@/lib/codebase/highlight-code";
import type { ExplainMode, ExplainResponse, SpeakStyle } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const MODES: readonly { value: ExplainMode; label: string }[] = [
  { value: "EXPLAIN", label: "Explain" },
  { value: "SUMMARIZE", label: "Summarize" },
  { value: "STUDY_PLAN", label: "Study plan" },
  { value: "STORY", label: "Story" },
  { value: "ANALOGY", label: "Analogy" },
];

const VOICES: readonly { value: SpeakStyle; label: string }[] = [
  { value: "TEACHER", label: "Teacher" },
  { value: "STORY", label: "Story" },
  { value: "KIDS", label: "Simple" },
];

export interface StudyHelperPanelProps {
  sessionId: string;
  topic: string;
}

/**
 * Study helper panel wired to `POST /api/sessions/{id}/explain` and `/speak`.
 * - Never calls AI on mount — runs only when learner taps Generate.
 * - Renders markdown safely (zero raw HTML) and lazy-loads Mermaid diagrams.
 * - Caches spoken MP3 object URLs per mode+style so replays cost nothing.
 */
export function StudyHelperPanel({ sessionId, topic }: StudyHelperPanelProps) {
  const api = useApi();
  const [mode, setMode] = useState<ExplainMode>("EXPLAIN");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultsByMode, setResultsByMode] = useState<Partial<Record<ExplainMode, ExplainResponse>>>(
    {},
  );
  const [voiceStyle, setVoiceStyle] = useState<SpeakStyle>("TEACHER");
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioCacheRef = useRef(createAudioUrlCache());
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = "";
        audioElRef.current = null;
      }
      cache.clear();
    };
  }, []);

  const currentResult = resultsByMode[mode] ?? null;

  const stopAudio = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setAudioPlaying(false);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (loading) return;
    if (!navigator.onLine) {
      setErrorMsg("You are offline. Reconnect to generate a study guide.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    stopAudio();

    try {
      const res = await api.explain(sessionId, {
        mode,
        question: question.trim() || undefined,
      });
      setResultsByMode((prev) => ({ ...prev, [mode]: res }));
    } catch (err) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReadAloud = async () => {
    if (!currentResult?.explanation) return;
    if (audioPlaying) {
      stopAudio();
      return;
    }
    setErrorMsg(null);
    const trimmed = currentResult.explanation.slice(0, 2500);
    const key = `${mode}:${voiceStyle}:${trimmed.length}`;
    let url = audioCacheRef.current.get(key);

    if (!url) {
      if (!navigator.onLine) {
        setErrorMsg("You are offline. Reconnect to listen.");
        return;
      }
      setAudioLoading(true);
      try {
        const blob = await api.speak(sessionId, { text: trimmed, style: voiceStyle });
        url = audioCacheRef.current.set(key, blob);
      } catch (err) {
        setErrorMsg(getFriendlyErrorMessage(err));
        setAudioLoading(false);
        return;
      } finally {
        setAudioLoading(false);
      }
    }

    try {
      const el = audioElRef.current ?? new Audio();
      audioElRef.current = el;
      el.src = url;
      el.onended = () => setAudioPlaying(false);
      el.onerror = () => {
        setAudioPlaying(false);
        setErrorMsg("Could not play audio on this device.");
      };
      await el.play();
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(false);
    }
  };

  const parsedBlocks = currentResult ? parseMarkdownBlocks(currentResult.explanation) : [];

  return (
    <section
      aria-label="Study helper"
      className="flex flex-col gap-4 border border-[var(--g-border)] bg-[var(--g-surface)] p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <BookOpen className="h-4.5 w-4.5 text-[var(--g-blue-text)]" strokeWidth={2.4} />
        <h2 className="arena-display text-lg text-[var(--g-ink)]">Study helper</h2>
      </div>

      {/* 5 Mode selectors */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Study helper mode">
        {MODES.map((m) => {
          const active = mode === m.value;
          return (
            <button
              key={m.value}
              type="button"
              onClick={() => {
                setMode(m.value);
                setErrorMsg(null);
                stopAudio();
              }}
              aria-pressed={active}
              className={cn(
                "ui-transition min-h-11 cursor-pointer rounded-[3px] border px-3 text-xs font-extrabold sm:text-sm",
                active
                  ? "border-[var(--g-yellow)] bg-[var(--g-yellow)] text-[var(--g-on-bright-fill)]"
                  : "border-[var(--g-border-lip)] bg-[var(--g-bg)] text-[var(--g-ink)] hover:border-[var(--g-ink)]",
              )}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleGenerate} className="flex flex-col gap-2.5 sm:flex-row">
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={1000}
          placeholder={`Optional question about ${topic}`}
          aria-label="Optional follow-up question"
          disabled={loading}
          className="min-h-11 flex-1"
        />
        <GameButton type="submit" variant="blue" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Working…</span>
            </>
          ) : (
            <span>{currentResult ? "Regenerate" : "Generate"}</span>
          )}
        </GameButton>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {currentResult && (
        <div className="flex flex-col gap-4 border-t border-[var(--g-border)] pt-4">
          {/* Voice read-aloud selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Voice style">
              {VOICES.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => {
                    setVoiceStyle(v.value);
                    stopAudio();
                  }}
                  aria-pressed={voiceStyle === v.value}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-[2px] border px-2.5 text-xs font-bold",
                    voiceStyle === v.value
                      ? "border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-text)]"
                      : "border-[var(--g-border)] text-[var(--g-ink-muted)] hover:text-[var(--g-ink)]",
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <GameButton
              variant="neutral"
              size="sm"
              disabled={audioLoading}
              onClick={handleReadAloud}
            >
              {audioLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : audioPlaying ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span>{audioPlaying ? "Stop" : "Read aloud"}</span>
            </GameButton>
          </div>

          {/* Safe rendered markdown blocks */}
          <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-[var(--g-ink)]">
            {parsedBlocks.map((b) => {
              if (b.type === "heading") {
                return (
                  <h3 key={b.id} className="mt-1 font-extrabold text-[var(--g-ink)]">
                    {b.text}
                  </h3>
                );
              }
              if (b.type === "list") {
                const Tag = b.ordered ? "ol" : "ul";
                return (
                  <Tag
                    key={b.id}
                    className={cn(
                      "flex flex-col gap-1 pl-5",
                      b.ordered ? "list-decimal" : "list-disc",
                    )}
                  >
                    {b.items.map((it, i) => (
                      <li key={i}>
                        {it.words.map((w, wi) => {
                          const s = stripInlineMarker(w);
                          return (
                            <span key={wi}>
                              {wi > 0 ? " " : ""}
                              {s.bold ? (
                                <strong>{s.text}</strong>
                              ) : s.code ? (
                                <code className="bg-[var(--g-surface-muted)] px-1 font-mono text-[0.9em]">
                                  {s.text}
                                </code>
                              ) : (
                                s.text
                              )}
                            </span>
                          );
                        })}
                      </li>
                    ))}
                  </Tag>
                );
              }
              if (b.type === "mermaid") {
                return <MermaidDiagramReveal key={b.id} code={b.code} index={b.index} />;
              }
              if (b.type === "code") {
                return (
                  <pre
                    key={b.id}
                    className="overflow-x-auto border border-[var(--g-border)] bg-[var(--g-bg)] p-3 font-mono text-xs"
                  >
                    {b.code}
                  </pre>
                );
              }
              if (b.type === "blockquote") {
                return (
                  <blockquote
                    key={b.id}
                    className="border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface-muted)] px-3 py-2 font-medium"
                  >
                    {b.text}
                  </blockquote>
                );
              }
              if (b.type === "paragraph") {
                return (
                  <p key={b.id}>
                    {b.words.map((w, wi) => {
                      const s = stripInlineMarker(w);
                      return (
                        <span key={wi}>
                          {wi > 0 ? " " : ""}
                          {s.bold ? (
                            <strong>{s.text}</strong>
                          ) : s.code ? (
                            <code className="bg-[var(--g-surface-muted)] px-1 font-mono text-[0.9em]">
                              {s.text}
                            </code>
                          ) : (
                            s.text
                          )}
                        </span>
                      );
                    })}
                  </p>
                );
              }
              return null;
            })}
          </div>

          {currentResult.diagram && (
            <MermaidDiagramReveal code={currentResult.diagram} index={99} />
          )}
        </div>
      )}
    </section>
  );
}
