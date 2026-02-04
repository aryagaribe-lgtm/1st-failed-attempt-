"use client";

import { useState } from "react";
import { AudioRecorder } from "@/components/recorder/AudioRecorder";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { Loader2, FileText, Mic } from "lucide-react";

type Step = "record" | "transcribing" | "summarizing" | "result" | "error";

export default function Home() {
  const {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    recordingState,
    error: recorderError,
    duration,
    reset,
  } = useAudioRecorder();

  const [step, setStep] = useState<Step>("record");
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleStopRecording() {
    const blob = await stopRecording();
    if (!blob) {
      setError("No audio recorded");
      setStep("error");
      return;
    }

    setStep("transcribing");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      const transcribeRes = await fetch("/api/openrouter/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!transcribeRes.ok) {
        const data = await transcribeRes.json().catch(() => ({}));
        throw new Error(data.error || data.details || "Transcription failed");
      }

      const transcribeData = await transcribeRes.json();
      const text = transcribeData.text || "";

      if (!text.trim()) {
        throw new Error("No speech detected in recording");
      }

      setTranscript(text);
      setStep("summarizing");

      const summarizeRes = await fetch("/api/openrouter/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: text,
          participants: [],
          meetingType: "General",
          duration: `${Math.floor(duration / 60)}m ${duration % 60}s`,
        }),
      });

      if (!summarizeRes.ok) {
        const data = await summarizeRes.json().catch(() => ({}));
        throw new Error(data.error || data.details || "Summary generation failed");
      }

      const summarizeData = await summarizeRes.json();
      setSummary(summarizeData.summary || "");
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    }
  }

  function handleNewMeeting() {
    reset();
    setTranscript("");
    setSummary("");
    setError(null);
    setStep("record");
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="flex items-center gap-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            <Mic className="h-6 w-6 text-red-500" />
            AI Meeting Notes
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        {step === "record" && (
          <section className="mx-auto max-w-md">
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-2 text-center text-lg font-medium text-zinc-900 dark:text-zinc-50">
                Record your meeting
              </h2>
              <p className="mb-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Click the microphone to start. Your recording will be
                transcribed and summarized with AI.
              </p>
              <AudioRecorder
                recordingState={recordingState}
                duration={duration}
                error={recorderError}
                onStart={startRecording}
                onStop={handleStopRecording}
                onPause={pauseRecording}
                onResume={resumeRecording}
              />
            </div>
          </section>
        )}

        {(step === "transcribing" || step === "summarizing") && (
          <section className="flex flex-col items-center justify-center py-24">
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-zinc-400" />
            <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
              {step === "transcribing"
                ? "Transcribing audio..."
                : "Generating summary..."}
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              This may take a moment
            </p>
          </section>
        )}

        {step === "error" && (
          <section className="mx-auto max-w-md">
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 dark:border-red-900/50 dark:bg-red-900/10">
              <h2 className="mb-2 text-center text-lg font-medium text-red-800 dark:text-red-400">
                Something went wrong
              </h2>
              <p className="mb-6 text-center text-sm text-red-700 dark:text-red-500">
                {error}
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleNewMeeting}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Try again
                </button>
              </div>
            </div>
          </section>
        )}

        {step === "result" && (
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Meeting notes
              </h2>
              <button
                type="button"
                onClick={handleNewMeeting}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                New meeting
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  <FileText className="h-4 w-4" />
                  Transcript
                </h3>
                <div className="max-h-80 overflow-y-auto text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {transcript || (
                    <span className="text-zinc-400">No transcript</span>
                  )}
                </div>
              </article>

              <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  <FileText className="h-4 w-4" />
                  AI Summary
                </h3>
                <div className="max-h-80 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {summary || (
                    <span className="text-zinc-400">No summary generated</span>
                  )}
                </div>
              </article>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
