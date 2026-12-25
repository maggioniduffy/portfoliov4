export interface Surface {
  readonly g: CanvasRenderingContext2D;
  w: number;
  h: number;
  dpr: number;
}

export function surface(cv: HTMLCanvasElement): Surface {
  const g = cv.getContext("2d");
  if (!g) throw new Error("2D canvas is not available");
  return { g, w: 0, h: 0, dpr: 1 };
}

/** Matches the bitmap to the element. Returns false when nothing changed. */
export function fit(cv: HTMLCanvasElement, s: Surface) {
  const w = cv.offsetWidth, h = cv.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!w || !h || (w === s.w && h === s.h && dpr === s.dpr)) return false;
  s.w = w;
  s.h = h;
  s.dpr = dpr;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  return true;
}

export function clear(s: Surface) {
  s.g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  s.g.clearRect(0, 0, s.w, s.h);
}
