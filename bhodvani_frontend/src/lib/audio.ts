export interface RecordingFormat {
  mimeType: string;
  extension: string;
}

const PREFERRED_FORMATS: readonly RecordingFormat[] = [
  { mimeType: "audio/webm;codecs=opus", extension: "webm" },
  { mimeType: "audio/webm", extension: "webm" },
  { mimeType: "audio/mp4", extension: "mp4" },
  { mimeType: "audio/ogg;codecs=opus", extension: "ogg" },
];

/**
 * Selects the best supported MediaRecorder audio MIME type for the current browser
 * (WebM/Opus on Chrome/Android/Edge, MP4 on Safari/iOS).
 */
export function pickSupportedAudioFormat(
  isTypeSupported?: (mime: string) => boolean,
): RecordingFormat {
  const check =
    isTypeSupported ??
    (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
      ? (mime: string) => MediaRecorder.isTypeSupported(mime)
      : () => false);

  for (const fmt of PREFERRED_FORMATS) {
    try {
      if (check(fmt.mimeType)) return fmt;
    } catch {
      // Ignore browser quirks
    }
  }
  return { mimeType: "", extension: "webm" };
}

export function buildRecordingFilename(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes("mp4")) return "recording.mp4";
  if (lower.includes("ogg")) return "recording.ogg";
  return "recording.webm";
}
