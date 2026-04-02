"use client";

import { Mic, Square, RotateCcw } from "lucide-react";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { AudioPlayer } from "./AudioPlayer";

interface VoiceRecorderProps {
  onRecorded: (blob: Blob, url: string) => void;
  onReset?: () => void;
}

export function VoiceRecorder({ onRecorded, onReset }: VoiceRecorderProps) {
  const { state, audioUrl, audioBlob, formattedDuration, start, stop, reset } =
    useVoiceRecorder();

  const handleStop = () => {
    stop();
  };

  const handleReset = () => {
    reset();
    onReset?.();
  };

  if (state === "done" && audioUrl && audioBlob) {
    return (
      <div className="flex flex-col gap-3">
        <AudioPlayer src={audioUrl} />
        <div className="flex gap-2">
          <button
            onClick={() => onRecorded(audioBlob, audioUrl)}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white font-semibold text-sm active:scale-95 transition-transform"
          >
            Use this recording
          </button>
          <button
            onClick={handleReset}
            className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center text-stone-400 active:scale-95 transition-transform"
            aria-label="Re-record"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {state === "recording" && (
        <div className="flex items-center gap-2 text-rose-500 font-mono text-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          {formattedDuration}
        </div>
      )}

      <button
        onClick={state === "idle" ? start : handleStop}
        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg ${
          state === "recording"
            ? "bg-rose-500 text-white animate-pulse"
            : "bg-amber-500 text-white"
        }`}
        aria-label={state === "recording" ? "Stop" : "Record"}
      >
        {state === "recording" ? (
          <Square size={28} fill="white" />
        ) : (
          <Mic size={28} />
        )}
      </button>

      <p className="text-sm text-stone-400">
        {state === "idle" ? "Tap to record" : "Tap to stop"}
      </p>
    </div>
  );
}
