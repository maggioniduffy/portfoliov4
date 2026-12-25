import { Motion } from "../shared/ticker";
import type { Engine, EngineOptions } from "../shared/types";
import { Contours } from "./contours";

/** The hero's contour lines on their own, for the case studies. */
export function mount(canvas: HTMLCanvasElement, { paused = false, reducedMotion = false }: EngineOptions): Engine {
  const motion = new Motion(paused, reducedMotion);
  const contours = new Contours(canvas, motion);
  const onVisibility = () => {
    motion.hidden = document.hidden;
    if (motion.hidden) contours.stop();
    else contours.kick();
  };
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(() => {
    contours.resize();
    contours.draw();
  });
  ro.observe(canvas);
  contours.kick();
  return {
    setScene() {},
    pause() {
      motion.paused = true;
      contours.stop();
    },
    resume() {
      motion.paused = false;
      contours.kick();
    },
    destroy() {
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      contours.destroy();
    },
  };
}
