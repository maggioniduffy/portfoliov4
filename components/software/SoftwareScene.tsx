"use client";
import { useEffect, useRef } from "react";
import { useEngine } from "@/components/shared/useEngine";
import { ROLES } from "@/content/roles";
import { mountCursor, mountStir } from "@/engines/shared/pointer";
import { trackSections } from "@/engines/shared/sections";
import type { SoftwareEngine, SoftwareSceneId } from "@/engines/software";
import { layerStore, roleStore } from "@/lib/scene";

/** The fixed canvases behind the software portfolio, and what ties them to the page. */
export function SoftwareScene({ layerNames }: { layerNames: string[] }) {
  const scene = useRef<HTMLCanvasElement>(null), flow = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SoftwareEngine | null>(null);
  const active = useRef<SoftwareSceneId>("top");

  const show = () =>
    engine.current?.setScene({ id: active.current, year: ROLES.find((r) => r.id === roleStore.get())?.from.slice(0, 4) });

  useEffect(() => {
    const root = scene.current!.closest<HTMLElement>("[data-theme]")!;
    const offs = [
      trackSections([...document.querySelectorAll<HTMLElement>("section[id]")], (id) => {
        active.current = id as SoftwareSceneId;
        // Also shows the project images that belong to the section.
        root.dataset.scene = id;
        if (id !== "how") layerStore.set({ hover: -1, locked: -1 });
        show();
      }),
      roleStore.subscribe(() => {
        if (active.current === "career") show();
      }),
      layerStore.subscribe(({ hover, locked }) => engine.current?.highlight(hover >= 0 ? hover : locked)),
    ];
    return () => {
      offs.forEach((f) => f());
      roleStore.set(roleStore.initial);
      layerStore.set(layerStore.initial);
    };
  }, []);

  useEngine(
    async () => {
      const { mount } = await import("@/engines/software");
      const css = getComputedStyle(scene.current ?? document.body);
      const fonts = { sans: css.getPropertyValue("--font-instrument"), mono: css.getPropertyValue("--font-martian") };
      return (options) => mount(scene.current!, { ...options, layers: { flow: flow.current! }, layerNames, fonts });
    },
    (e) => {
      engine.current = e;
      show();
      const off = [mountCursor(document.querySelector<HTMLElement>("[data-ring]")!, e), mountStir(e)];
      return () => {
        engine.current = null;
        off.forEach((f) => f());
      };
    },
  );

  return (
    <>
      <canvas ref={flow} className="layer flow" aria-hidden="true" />
      <canvas ref={scene} className="layer scene" aria-hidden="true" data-canvas="scene" />
    </>
  );
}
