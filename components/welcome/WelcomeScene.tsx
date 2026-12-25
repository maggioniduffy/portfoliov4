"use client";
import { useRef } from "react";
import { useEngine } from "@/components/shared/useEngine";

/** The canvas shared by both halves. Pointing at or focusing a half makes it grow. */
export function WelcomeScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEngine(
    async () => {
      const { mount } = await import("@/engines/welcome");
      return (options) => mount(canvas.current!, { ...options, root: canvas.current!.closest<HTMLElement>(".welcome")! });
    },
    (engine) => {
      const ac = new AbortController(), { signal } = ac;
      for (const id of ["geo", "software"] as const) {
        const half = document.querySelector<HTMLElement>(`.half.${id}`);
        half?.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && engine.setScene(id), { signal });
        half?.addEventListener("focus", () => engine.setScene(id), { signal });
        half?.addEventListener("blur", () => engine.setScene("even"), { signal });
      }
      document.documentElement.addEventListener("pointerleave", () => engine.setScene("even"), { signal });
      return () => ac.abort();
    },
  );
  return <canvas ref={canvas} className="welcome-canvas" aria-hidden="true" />;
}
