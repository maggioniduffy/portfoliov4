import { useSyncExternalStore } from "react";
import { MOTION_KEY as KEY } from "./motion-script";
import { createStore } from "./store";


/** The pause choice, kept for the session. */
export const pausedStore = createStore(false);

export function setPaused(paused: boolean) {
  pausedStore.set(paused);
  applyPaused();
  try {
    sessionStorage.setItem(KEY, paused ? "paused" : "on");
  } catch {
    // Storage can be blocked; the choice then lasts until a reload.
  }
}

/** Client navigation can recreate <html>, so each page sets the attribute again. */
export function applyPaused() {
  if (pausedStore.get()) document.documentElement.dataset.motion = "paused";
  else delete document.documentElement.dataset.motion;
}

export function restorePaused() {
  try {
    pausedStore.set(sessionStorage.getItem(KEY) === "paused");
  } catch {}
  applyPaused();
}

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (f: () => void) => {
  const m = matchMedia(QUERY);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);
