"use client";
import { useEffect } from "react";
import { pausedStore, restorePaused, setPaused } from "@/lib/motion";
import { useStore } from "@/lib/store";

const PAUSE = "M2 1h3.5v12H2zM8.5 1H12v12H8.5z", PLAY = "M2 1l11 6-11 6z";

export function PauseButton({ pause, play, className = "", iconOnly = false }: { pause: string; play: string; className?: string; iconOnly?: boolean }) {
  const paused = useStore(pausedStore);
  useEffect(restorePaused, []);
  const label = paused ? play : pause;
  return (
    <button type="button" className={`pause ${className}`} aria-label={label} onClick={() => setPaused(!paused)}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={paused ? PLAY : PAUSE} />
      </svg>
      {!iconOnly && <span className="wide-only">{label}</span>}
    </button>
  );
}
