import { clamp, smooth } from "../shared/math";
import { Motion } from "../shared/ticker";
import type { EngineOptions, StirrableEngine } from "../shared/types";
import { Contours } from "./contours";
import { Globe } from "./globe";
import { ArgentinaMap, isArgentina, type MapView } from "./map";
import { Wind } from "./wind";

export type { MapView } from "./map";

export interface GeoScene {
  id: string;
  view: MapView;
  /** Swaps the map for the globe over South America. */
  continent?: boolean;
}

export interface GeoOptions extends EngineOptions {
  layers: { globe: HTMLCanvasElement; wind: HTMLCanvasElement; contours: HTMLCanvasElement };
}

export function mount(canvas: HTMLCanvasElement, { layers, paused = false, reducedMotion = false }: GeoOptions): StirrableEngine<GeoScene> {
  const motion = new Motion(paused, reducedMotion);
  const ac = new AbortController(), { signal } = ac;
  let progress = 0, continent = false;

  const map = new ArgentinaMap(canvas, motion);
  const globe = new Globe(layers.globe, motion);
  const wind = new Wind(layers.wind, motion, (x, y) => {
    if (progress <= 0.7 || continent) return false;
    const p = map.unproject(x, y);
    return isArgentina(p.lon, p.lat);
  });
  const contours = new Contours(layers.contours, motion, () => globe.disc, (seen) => {
    wind.alphaTo = seen ? 0.42 : 0.34;
  });
  const parts = [map, globe, wind, contours];
  const wake = () => parts.forEach((p) => p.kick());
  const halt = () => parts.forEach((p) => p.stop());

  const reveal = () => {
    canvas.style.opacity = (continent ? 0 : smooth(0.7, 1, progress)).toFixed(3);
    const seen = progress > 0.6 && !continent;
    if (seen !== map.visible) {
      map.visible = seen;
      map.kick();
    }
  };
  const onScroll = () => {
    const p = clamp(scrollY / innerHeight, 0, 1);
    // With reduced motion the globe gives way to the map in one cut instead of a zoom.
    progress = motion.reduced ? Math.round(p) : p;
    globe.setProgress(progress);
    reveal();
  };

  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      wind.puff(Math.abs(scrollY - lastY) / 400, 1.4);
      lastY = scrollY;
      onScroll();
    },
    { passive: true, signal },
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (!motion.live) return;
      map.point(e.clientX, e.clientY);
      wind.point(e.clientX, e.clientY);
    },
    { passive: true, signal },
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      motion.hidden = document.hidden;
      if (motion.hidden) halt();
      else wake();
    },
    { signal },
  );
  const ro = new ResizeObserver(() => {
    parts.forEach((p) => p.resize());
    contours.draw();
    onScroll();
  });
  ro.observe(canvas);
  ro.observe(layers.contours);

  onScroll();
  wake();

  return {
    setScene({ id, view, continent: far = false }) {
      canvas.dataset.scene = id;
      continent = far;
      map.setView(view);
      globe.setWide(far);
      reveal();
      wind.puff(0.5);
    },
    stir: (amount) => wind.puff(amount),
    locate(x, y) {
      if (continent) return null;
      const p = map.unproject(x, y);
      return `${Math.abs(p.lat).toFixed(2)}°S  ${Math.abs(p.lon).toFixed(2)}°W`;
    },
    pause() {
      motion.paused = true;
      halt();
      map.settle();
      globe.settle();
    },
    resume() {
      motion.paused = false;
      wake();
    },
    destroy() {
      halt();
      map.destroy();
      contours.destroy();
      ro.disconnect();
      ac.abort();
    },
  };
}
