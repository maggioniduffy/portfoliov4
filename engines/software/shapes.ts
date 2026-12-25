import { lerp, TAU } from "../shared/math";
import { WORLD_POINTS } from "./world-points";

/** x, y, z, size, alpha, layer (-1 when the shape has no layers). y is up; the box is about 1 wide. */
export type Point = [number, number, number, number, number, number];
type Rect = [number, number, number, number];

export type ShapeName = "stack" | "kkapp" | "cover" | "world" | (string & {});

/** Half the side of one slab. */
export const HALF = 0.36;

/** Outline of a slab with rounded corners. */
export const SLAB: [number, number][] = [];
for (let q = 0; q < 4; q++)
  for (let i = 0; i <= 6; i++) {
    const a = ((q + i / 6) * Math.PI) / 2, r = 0.07, k = HALF - r;
    SLAB.push([(q === 0 || q === 3 ? k : -k) + Math.cos(a) * r, (q < 2 ? k : -k) + Math.sin(a) * r]);
  }

function stack() {
  const P: Point[] = [];
  const line = (l: number, x1: number, y1: number, x2: number, y2: number, st = 0.02) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / st));
    for (let i = 0; i <= n; i++) P.push([lerp(x1, x2, i / n), 0, lerp(y1, y2, i / n), 1, 1, l]);
  };
  const rect = (l: number, x: number, y: number, w: number, h: number) => {
    line(l, x, y, x + w, y);
    line(l, x + w, y, x + w, y + h);
    line(l, x + w, y + h, x, y + h);
    line(l, x, y + h, x, y);
  };
  const arc = (l: number, x: number, y: number, r: number, st = 0.02, a0 = 0, a1 = TAU) => {
    const n = Math.round((r * (a1 - a0)) / st);
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      P.push([x + Math.cos(a) * r, 0, y + Math.sin(a) * r, 1, 1, l]);
    }
  };
  const dot = (l: number, x: number, y: number, r: number, st = 0.018) => {
    for (let a = -r; a <= r; a += st) for (let b = -r; b <= r; b += st) if (a * a + b * b <= r * r) P.push([x + a, 0, y + b, 1, 1, l]);
  };
  // Schema: two tables and a relation
  rect(0, -0.28, -0.24, 0.24, 0.4);
  [-0.15, -0.06, 0.03].forEach((y) => line(0, -0.28, y, -0.04, y));
  rect(0, 0.08, -0.1, 0.2, 0.34);
  [-0.01, 0.08, 0.16].forEach((y) => line(0, 0.08, y, 0.28, y));
  line(0, -0.04, -0.06, 0.02, -0.06, 0.016);
  line(0, 0.02, -0.06, 0.02, 0.04, 0.016);
  line(0, 0.02, 0.04, 0.08, 0.04, 0.016);
  // Auth: a padlock
  rect(1, -0.17, -0.04, 0.34, 0.27);
  arc(1, 0, -0.04, 0.12, 0.02, Math.PI, TAU);
  dot(1, 0, 0.07, 0.035);
  line(1, 0, 0.1, 0, 0.16, 0.016);
  // API: a hub and its routes
  dot(2, 0, 0, 0.06);
  for (const [x, y] of [[-0.25, -0.2], [0.25, -0.2], [-0.27, 0.12], [0.27, 0.12], [0, 0.27]]) {
    const d = Math.hypot(x, y);
    line(2, (x * 0.09) / d, (y * 0.09) / d, x * (1 - 0.05 / d), y * (1 - 0.05 / d), 0.022);
    arc(2, x, y, 0.045, 0.018);
  }
  // Interface: a page and a phone
  rect(3, -0.29, -0.22, 0.4, 0.42);
  line(3, -0.29, -0.14, 0.11, -0.14);
  rect(3, -0.24, -0.08, 0.13, 0.22);
  line(3, -0.05, -0.07, 0.06, -0.07);
  line(3, -0.05, 0, 0.06, 0);
  line(3, -0.05, 0.07, 0.03, 0.07);
  rect(3, 0.15, -0.1, 0.15, 0.32);
  line(3, 0.2, 0.17, 0.25, 0.17);
  // Deploy: up and out, turned to face the viewer
  const start = P.length;
  for (const l of UPLOAD) line(4, ...l, 0.018);
  for (const p of P.slice(start)) [p[0], p[2]] = [(p[0] - p[2]) * Math.SQRT1_2, (p[0] + p[2]) * Math.SQRT1_2];
  return P;
}

/** Strokes of the "deploy" arrow and tray, shared with the welcome screen. */
export const UPLOAD: Rect[] = [
  [0, 0.14, 0, -0.24],
  [0, -0.24, -0.13, -0.1],
  [0, -0.24, 0.13, -0.1],
  [-0.24, 0.08, -0.24, 0.25],
  [-0.24, 0.25, 0.24, 0.25],
  [0.24, 0.25, 0.24, 0.08],
];

/** Dots gathered around screenshots, thinning outwards. */
function halo(rects: Rect[]) {
  const P: Point[] = [], st = 0.034;
  for (let y = -0.66; y <= 0.66; y += st)
    for (let x = -0.66; x <= 0.66; x += st) {
      let d = 9;
      for (const r of rects) d = Math.min(d, Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3])));
      if (d < 0.012 || d > 0.17) continue;
      const k = 1 - d / 0.17;
      P.push([x, -y, 0, 0.5 + k * 1.5, 0.25 + k * 0.65, -1]);
    }
  return P;
}

/** Any text, sampled into dots. */
function glyph(text: string, family: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 400;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `600 300px ${family}`;
  const size = Math.min(400, (300 * 370) / Math.max(370 * 0.55, g.measureText(text).width));
  g.font = `600 ${size}px ${family}`;
  g.fillText(text, 200, 205);
  const d = g.getImageData(0, 0, 400, 400).data, P: Point[] = [];
  for (let y = 0; y < 400; y += 7)
    for (let x = 0; x < 400; x += 7) if (d[(y * 400 + x) * 4 + 3] > 120) P.push([(x - 200) / 400, (200 - y) / 400, 0, 1.35, 0.9, -1]);
  return P;
}

function world() {
  const P: Point[] = [];
  for (let i = 0; i < WORLD_POINTS.length; i += 2) {
    const x = WORLD_POINTS[i] / 1000, y = WORLD_POINTS[i + 1] / 1000, d = 1 - (x * x + y * y) * 4;
    P.push([x, y, 0, 0.75 + d * 0.75, 0.45 + d * 0.5, -1]);
  }
  for (let i = 0; i < 190; i++) {
    const a = (i / 190) * TAU;
    P.push([Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0, 0.7, 0.6, -1]);
  }
  return P;
}

/** Point sets by name, built once. Unknown names are drawn as text. */
export class Shapes {
  private readonly memo = new Map<string, Point[]>();
  constructor(private readonly family: string) {}

  get(name: ShapeName) {
    let P = this.memo.get(name);
    if (!P) this.memo.set(name, (P = this.build(name)));
    return P;
  }
  isGlyph(name: ShapeName) {
    return !["stack", "kkapp", "cover", "world", ""].includes(name);
  }
  /** Glyphs sampled before the web font arrived must be sampled again. */
  forgetGlyphs() {
    for (const k of this.memo.keys()) if (this.isGlyph(k)) this.memo.delete(k);
  }
  private build(name: ShapeName) {
    if (name === "stack") return stack();
    if (name === "kkapp") return halo([[-0.5, -0.36, -0.19, 0.31], [-0.185, -0.425, 0.185, 0.375], [0.19, -0.36, 0.5, 0.31]]);
    if (name === "cover") return halo([[-0.5, -0.2625, 0.5, 0.2625]]);
    if (name === "world") return world();
    return glyph(name, this.family);
  }
}
