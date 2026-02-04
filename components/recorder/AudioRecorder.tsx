"use client";

import { Mic, Square, Pause, Play } from "lucide-react";
import type { RecordingState } from "@/hooks/useAudioRecorder";

interface AudioRecorderProps {
  recordingState: RecordingState;
  duration: number;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  disabled?: boolean;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function AudioRecorder({
  recordingState,
  duration,
  error,
  onStart,
  onStop,
  onPause,
  onResume,
  disabled = false,
}: AudioRecorderProps) {
  const isRecording = recordingState === "recording";
  const isPaused = recordingState === "paused";

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <div
          className="w-full rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="flex items-center gap-4">
        {recordingState === "idle" && (
          <button
            type="button"
            onClick={onStart}
            disabled={disabled}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Start recording"
          >
            <Mic className="h-8 w-8" />
          </button>
        )}

        {(isRecording || isPaused) && (
          <>
            <button
              type="button"
              onClick={isPaused ? onResume : onPause}
              disabled={disabled}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-200 text-zinc-700 transition hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-400 disabled:opacity-50"
              aria-label={isPaused ? "Resume recording" : "Pause recording"}
            >
              {isPaused ? (
                <Play className="h-6 w-6 ml-0.5" />
              ) : (
                <Pause className="h-6 w-6" />
              )}
            </button>
            <button
              type="button"
              onClick={onStop}
              disabled={disabled}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
              aria-label="Stop recording"
            >
              <Square className="h-8 w-8 fill-current" />
            </button>
          </>
        )}
      </div>

      {(isRecording || isPaused) && (
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
          <span
            className={`h-2 w-2 rounded-full ${isRecording ? "animate-pulse bg-red-500" : "bg-amber-500"}`}
          />
          <span className="font-mono text-lg tabular-nums">
            {formatDuration(duration)}
          </span>
          <span className="text-sm">
            {isPaused ? "Paused" : "Recording..."}
          </span>
        </div>
      )}
    </div>
  );
}
