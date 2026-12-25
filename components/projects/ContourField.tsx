"use client";
import { useRef } from "react";
import { useEngine } from "@/components/shared/useEngine";

/** The geospatial hero's contour lines, on their own. */
export function ContourField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEngine(
    async () => {
      const { mount } = await import("@/engines/geo/contours-only");
      return (options) => mount(canvas.current!, options);
    },
    () => {},
  );
  return <canvas ref={canvas} className="contours" aria-hidden="true" />;
}
