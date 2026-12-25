"use client";
import { useEffect, useRef } from "react";
import type { Engine, EngineOptions } from "@/engines/shared/types";
import { pausedStore, useReducedMotion } from "@/lib/motion";

/**
 * Mounts an engine for as long as the component lives and keeps it in step with the pause
 * button and the system's motion preference. `create` may load its code on demand; if the
 * component is gone by then (Strict Mode, fast navigation) nothing is mounted.
 */
export function useEngine<E extends Pick<Engine, "pause" | "resume" | "destroy">>(
  create: () => Promise<(options: EngineOptions) => E>,
  onReady: (engine: E) => (() => void) | void,
) {
  const reducedMotion = useReducedMotion();
  const calls = useRef({ create, onReady });

  useEffect(() => {
    let gone = false;
    let engine: E | undefined;
    let cleanup: (() => void) | void;
    calls.current.create().then((mount) => {
      if (gone) return;
      engine = mount({ paused: pausedStore.get(), reducedMotion });
      cleanup = calls.current.onReady(engine);
    });
    const off = pausedStore.subscribe((paused) => (paused ? engine?.pause() : engine?.resume()));
    return () => {
      gone = true;
      off();
      cleanup?.();
      engine?.destroy();
    };
  }, [reducedMotion]);
}
