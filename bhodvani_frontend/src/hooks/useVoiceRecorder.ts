import { useCallback, useEffect, useRef, useState } from "react";
import { buildRecordingFilename, pickSupportedAudioFormat } from "@/lib/audio";

export type RecorderErrorKind = "denied" | "unsupported" | "failed";

export interface RecordedClip {
  blob: Blob;
  filename: string;
  durationSeconds: number;
}

export interface UseVoiceRecorderOptions {
  maxSeconds?: number;
  onRecorded?: (clip: RecordedClip) => void;
  onError?: (kind: RecorderErrorKind) => void;
}

/**
 * Tap-to-start / tap-to-stop MediaRecorder hook.
 * - Never requests microphone permission on mount — ONLY when `start()` is called.
 * - Automatically stops at `maxSeconds` (default 30s) with a live countdown.
 * - Exposes the live `MediaStream` so `VoiceWaveformCanvas` shares ONE mic stream.
 * - Always releases microphone tracks on stop or unmount.
 */
export function useVoiceRecorder({
  maxSeconds = 30,
  onRecorded,
  onError,
}: UseVoiceRecorderOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startMsRef = useRef(0);
  const cancelledRef = useRef(false);
  const onRecordedRef = useRef(onRecorded);
  const onErrorRef = useRef(onError);
  onRecordedRef.current = onRecorded;
  onErrorRef.current = onError;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const releaseStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStream(null);
  }, []);

  const stop = useCallback(() => {
    stopTimer();
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        releaseStream();
        setIsRecording(false);
      }
    } else {
      releaseStream();
      setIsRecording(false);
    }
  }, [stopTimer, releaseStream]);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    stop();
  }, [stop]);

  const start = useCallback(async () => {
    if (isRecording) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      onErrorRef.current?.("unsupported");
      return;
    }

    cancelledRef.current = false;
    chunksRef.current = [];

    let mediaStream: MediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      onErrorRef.current?.("denied");
      return;
    }

    const fmt = pickSupportedAudioFormat();
    let recorder: MediaRecorder;
    try {
      recorder = fmt.mimeType
        ? new MediaRecorder(mediaStream, { mimeType: fmt.mimeType })
        : new MediaRecorder(mediaStream);
    } catch {
      mediaStream.getTracks().forEach((t) => t.stop());
      onErrorRef.current?.("failed");
      return;
    }

    streamRef.current = mediaStream;
    recorderRef.current = recorder;
    startMsRef.current = Date.now();
    setStream(mediaStream);
    setElapsedSeconds(0);
    setIsRecording(true);

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunksRef.current.push(ev.data);
      }
    };

    recorder.onerror = () => {
      stopTimer();
      releaseStream();
      setIsRecording(false);
      onErrorRef.current?.("failed");
    };

    recorder.onstop = () => {
      stopTimer();
      const durationSeconds = Math.min(
        maxSeconds,
        Math.max(1, Math.round((Date.now() - startMsRef.current) / 1000)),
      );
      const mimeType = recorder.mimeType || fmt.mimeType || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: mimeType });
      chunksRef.current = [];
      recorderRef.current = null;
      releaseStream();
      setIsRecording(false);
      setElapsedSeconds(0);

      if (!cancelledRef.current && blob.size > 0) {
        onRecordedRef.current?.({
          blob,
          filename: buildRecordingFilename(mimeType),
          durationSeconds,
        });
      }
    };

    recorder.start();

    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startMsRef.current) / 1000);
      if (elapsed >= maxSeconds) {
        setElapsedSeconds(maxSeconds);
        stop();
      } else {
        setElapsedSeconds(elapsed);
      }
    }, 250);
  }, [isRecording, maxSeconds, releaseStream, stop, stopTimer]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      stopTimer();
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") {
        try {
          rec.stop();
        } catch {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [stopTimer]);

  return {
    isRecording,
    elapsedSeconds,
    remainingSeconds: Math.max(0, maxSeconds - elapsedSeconds),
    stream,
    start,
    stop,
    cancel,
  };
}
