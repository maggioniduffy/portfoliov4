"use client";
import { useEffect, useRef } from "react";
import { useEngine } from "@/components/shared/useEngine";
import { GEO_VIEWS, type GeoSectionId } from "@/content/views";
import { ROLES } from "@/content/roles";
import type { GeoScene as Scene } from "@/engines/geo";
import { mountCursor, mountStir } from "@/engines/shared/pointer";
import { trackSections } from "@/engines/shared/sections";
import type { StirrableEngine } from "@/engines/shared/types";
import { placeStore, roleStore } from "@/lib/scene";

type Id = GeoSectionId | "top";

/** The fixed canvases behind the geospatial portfolio, and what ties them to the page. */
export function GeoScene({ places, rolePlaces }: { places: Record<Id, string>; rolePlaces: Record<string, string> }) {
  const map = useRef<HTMLCanvasElement>(null), globe = useRef<HTMLCanvasElement>(null), wind = useRef<HTMLCanvasElement>(null);
  const engine = useRef<StirrableEngine<Scene> | null>(null);
  const active = useRef<Id>("top");

  const show = (id: Id) => {
    const role = ROLES.find((r) => r.id === roleStore.get());
    engine.current?.setScene({ id, view: id === "path" && role ? role.view : GEO_VIEWS[id], continent: id === "other" });
  };

  useEffect(() => {
    const off = trackSections([...document.querySelectorAll<HTMLElement>("section[id]")], (id) => {
      active.current = id as Id;
      placeStore.set(places[active.current]);
      document.querySelector(`#${id} .blow`)?.classList.add("in");
      show(active.current);
    });
    const offRole = roleStore.subscribe((id) => {
      if (active.current !== "path") return;
      placeStore.set(rolePlaces[id]);
      show("path");
    });
    return () => {
      off();
      offRole();
      placeStore.set(null);
      roleStore.set(roleStore.initial);
    };
    // Texts never change while the page is mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEngine(
    async () => {
      const { mount } = await import("@/engines/geo");
      return (options) =>
        mount(map.current!, {
          ...options,
          layers: { globe: globe.current!, wind: wind.current!, contours: document.querySelector<HTMLCanvasElement>("[data-contours]")! },
        });
    },
    (e) => {
      engine.current = e;
      show(active.current);
      const off = [mountCursor(document.querySelector<HTMLElement>("[data-ring]")!, e), mountStir(e)];
      return () => {
        engine.current = null;
        off.forEach((f) => f());
      };
    },
  );

  return (
    <>
      <canvas ref={wind} className="layer wind" aria-hidden="true" />
      <canvas ref={map} className="layer map" aria-hidden="true" data-canvas="map" />
      <canvas ref={globe} className="layer globe" aria-hidden="true" />
    </>
  );
}
