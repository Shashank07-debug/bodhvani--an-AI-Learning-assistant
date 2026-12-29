import { describe, expect, it } from "vitest";
import { buildRecordingFilename, pickSupportedAudioFormat } from "@/lib/audio";

describe("audio recording helpers", () => {
  it("prefers webm/opus when supported (Chrome/Android/Edge)", () => {
    const fmt = pickSupportedAudioFormat((m) => m === "audio/webm;codecs=opus");
    expect(fmt).toEqual({ mimeType: "audio/webm;codecs=opus", extension: "webm" });
    expect(buildRecordingFilename(fmt.mimeType)).toBe("recording.webm");
  });

  it("falls back to mp4 on Safari when webm is unsupported", () => {
    const fmt = pickSupportedAudioFormat((m) => m === "audio/mp4");
    expect(fmt).toEqual({ mimeType: "audio/mp4", extension: "mp4" });
    expect(buildRecordingFilename(fmt.mimeType)).toBe("recording.mp4");
  });

  it("handles unsupported MediaRecorder check gracefully", () => {
    const fmt = pickSupportedAudioFormat(() => false);
    expect(fmt).toEqual({ mimeType: "", extension: "webm" });
    expect(buildRecordingFilename("audio/ogg;codecs=opus")).toBe("recording.ogg");
  });
});
