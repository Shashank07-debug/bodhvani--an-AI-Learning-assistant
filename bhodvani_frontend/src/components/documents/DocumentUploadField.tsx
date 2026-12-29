import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, FileText, Loader2, Upload, X } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { ApiError, getFriendlyErrorMessage } from "@/lib/api-client";
import { useApi } from "@/lib/api-context";
import type { LanguageCode } from "@/lib/languages";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB backend limit
const ALLOWED_EXT_RE = /\.(pdf|docx|png|jpg|jpeg|txt|md)$/i;
const NOTES_MAX_CHARS = 5000;
const POLL_INTERVAL_MS = 3000;

export interface DocumentUploadFieldProps {
  language: LanguageCode;
  disabled?: boolean;
  onTextReady: (text: string, filename: string, wasTruncated: boolean) => void;
}

/**
 * Multipart document uploader for `POST /api/documents?language=xx-IN`.
 * - TXT & MD complete immediately (`jobId: null`).
 * - PDF, DOCX, PNG, JPG poll `GET /api/documents/{jobId}` every 3s.
 * - Stops polling cleanly on cancel or unmount.
 * - Trims extracted text to 5,000 characters and honestly notifies the learner.
 */
export function DocumentUploadField({
  language,
  disabled = false,
  onTextReady,
}: DocumentUploadFieldProps) {
  const api = useApi();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [status, setStatus] = useState<"idle" | "uploading" | "polling" | "done" | "error">("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    abortRef.current?.abort();
    abortRef.current = null;
  };

  useEffect(() => stopPolling, []);

  const applyExtractedText = (raw: string, name: string, partial = false) => {
    const truncated = raw.length > NOTES_MAX_CHARS;
    const sliced = raw.slice(0, NOTES_MAX_CHARS);
    setStatus("done");
    setNotice(
      truncated
        ? `Loaded the first ${NOTES_MAX_CHARS} characters of ${name} (notes limit).`
        : partial
          ? `Partially extracted text from ${name}. Review before starting.`
          : `Loaded notes from ${name}.`,
    );
    onTextReady(sliced, name, truncated);
  };

  const pollStatus = (jobId: string, name: string) => {
    pollTimerRef.current = window.setTimeout(async () => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await api.getDocumentStatus(jobId, ctrl.signal);
        if (res.status === "completed" || res.status === "partially_completed") {
          const text = res.text ?? "";
          if (!text.trim()) {
            setStatus("error");
            setErrorMsg("No readable text was found in that document.");
            return;
          }
          applyExtractedText(text, name, res.status === "partially_completed");
          return;
        }
        if (res.status === "failed") {
          setStatus("error");
          setErrorMsg("Could not read text from that document. Try another file or paste notes.");
          return;
        }
        pollStatus(jobId, name);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setErrorMsg(
          err instanceof ApiError && err.status === 404
            ? "Upload job expired (the server may have restarted). Please upload again."
            : getFriendlyErrorMessage(err),
        );
      }
    }, POLL_INTERVAL_MS);
  };

  const handleFile = async (file: File) => {
    stopPolling();
    setErrorMsg(null);
    setNotice(null);

    if (!ALLOWED_EXT_RE.test(file.name)) {
      setStatus("error");
      setErrorMsg("Unsupported file type. Use PDF, DOCX, PNG, JPG, TXT, or MD.");
      return;
    }
    if (file.size === 0) {
      setStatus("error");
      setErrorMsg("That file is empty.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStatus("error");
      setErrorMsg("File is larger than 10 MB. Choose a smaller file.");
      return;
    }
    if (!navigator.onLine) {
      setStatus("error");
      setErrorMsg("You are offline. Reconnect to upload a document.");
      return;
    }

    setFileName(file.name);
    setStatus("uploading");

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await api.uploadDocument(file, language, ctrl.signal);
      if (res.status === "completed" || res.status === "partially_completed") {
        const text = res.text ?? "";
        if (!text.trim()) {
          setStatus("error");
          setErrorMsg("No readable text was found in that file.");
          return;
        }
        applyExtractedText(text, file.name, res.status === "partially_completed");
        return;
      }
      if (res.status === "failed" || !res.jobId) {
        setStatus("error");
        setErrorMsg("Could not process that document. Try again or paste notes manually.");
        return;
      }
      setStatus("polling");
      pollStatus(res.jobId, file.name);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setStatus("error");
      setErrorMsg(getFriendlyErrorMessage(err));
    }
  };

  const cancelUpload = () => {
    stopPolling();
    setStatus("idle");
    setNotice(null);
    setErrorMsg(null);
    setFileName(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const isBusy = status === "uploading" || status === "polling";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.png,.jpg,.jpeg,.txt,.md"
          disabled={disabled || isBusy}
          className="sr-only"
          id="doc-upload-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />
        <GameButton
          type="button"
          variant="neutral"
          size="sm"
          disabled={disabled || isBusy}
          onClick={() => inputRef.current?.click()}
        >
          {isBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>
            {status === "uploading"
              ? "Uploading…"
              : status === "polling"
                ? "Reading document…"
                : "Upload notes file"}
          </span>
        </GameButton>

        {isBusy && (
          <GameButton type="button" variant="ghost" size="sm" onClick={cancelUpload}>
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </GameButton>
        )}

        <span className="text-[11px] font-medium text-[var(--g-ink-muted)]">
          PDF, DOCX, PNG, JPG, TXT, MD · max 10 MB
        </span>
      </div>

      {notice && status === "done" && (
        <div
          role="status"
          className="flex items-start gap-2 border-l-4 border-[var(--g-green)] bg-[var(--g-green-soft)] px-3 py-2 text-xs font-bold text-[var(--g-green-text)]"
        >
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={3} />
          <span>{notice}</span>
        </div>
      )}

      {isBusy && fileName && (
        <div className="flex items-center gap-2 border-l-4 border-[var(--g-yellow)] bg-[var(--g-surface)] px-3 py-2 text-xs font-bold text-[var(--g-ink-muted)]">
          <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--g-yellow-text)]" />
          <span className="truncate">{fileName}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 border-l-4 border-[var(--g-coral)] bg-[var(--g-coral-soft)] px-3 py-2 text-xs font-bold text-[var(--g-coral-text)]"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
