"use client";

import { useCallback, useRef, useState } from "react";

export type RecordingState = "idle" | "recording" | "paused" | "stopped";

export interface UseAudioRecorderReturn {
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  audioBlob: Blob | null;
  recordingState: RecordingState;
  error: string | null;
  duration: number;
  reset: () => void;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startDurationTimer = useCallback(() => {
    durationIntervalRef.current = setInterval(() => {
      setDuration((d) => d + 1);
    }, 1000);
  }, []);

  const stopDurationTimer = useCallback(() => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setAudioBlob(null);
      setDuration(0);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000);
      setRecordingState("recording");
      startDurationTimer();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to access microphone"
      );
      setRecordingState("idle");
    }
  }, [startDurationTimer]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current;
      const stream = streamRef.current;

      if (!mediaRecorder || recordingState === "idle") {
        resolve(null);
        return;
      }

      mediaRecorder.onstop = () => {
        stopDurationTimer();
        setRecordingState("stopped");

        stream?.getTracks().forEach((track) => track.stop());

        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, {
            type: mediaRecorder.mimeType,
          });
          setAudioBlob(blob);
          resolve(blob);
        } else {
          resolve(null);
        }
      };

      mediaRecorder.stop();
      mediaRecorderRef.current = null;
      streamRef.current = null;
    });
  }, [recordingState, stopDurationTimer]);

  const pauseRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && recordingState === "recording") {
      mediaRecorder.pause();
      stopDurationTimer();
      setRecordingState("paused");
    }
  }, [recordingState, stopDurationTimer]);

  const resumeRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && recordingState === "paused") {
      mediaRecorder.resume();
      startDurationTimer();
      setRecordingState("recording");
    }
  }, [recordingState, startDurationTimer]);

  const reset = useCallback(() => {
    stopDurationTimer();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    mediaRecorderRef.current = null;
    streamRef.current = null;
    chunksRef.current = [];
    setRecordingState("idle");
    setAudioBlob(null);
    setError(null);
    setDuration(0);
  }, [stopDurationTimer]);

  return {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    audioBlob,
    recordingState,
    error,
    duration,
    reset,
  };
}
