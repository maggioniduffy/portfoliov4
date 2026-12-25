import { ARGENTINA_OUTLINE } from "../rasters/argentina";
import { mask } from "../rasters/mask";
import { WORLD } from "../rasters/world";
import { clear, fit, surface } from "../shared/canvas";
import { hash2, lerp, mixRgb, RAD, rgba, smooth, TAU } from "../shared/math";
import { Ticker, type Motion } from "../shared/ticker";
import { isArgentina } from "./map";
import { COLOR, isNarrow } from "./theme";

const LEVELS = 8;

/** Land dots prepared for projection: sine and cosine of latitude, longitude in radians. */
interface Dot {
  lon: number;
  sin: number;
  cos: number;
}

/** The orthographic globe: it spins in the hero, zooms into Argentina, and returns for South America. */
export class Globe {
  private readonly s;
  private readonly ticker: Ticker;
  private readonly land: Dot[] = [];
  private readonly home: Dot[] = [];
  private spin = -64;
  private n = 0;
  /** Hero progress, 0 at the top and 1 once the map has taken over. */
  private p = 0;
  /** South America view, 0 to 1. */
  private wide = 0;
  private wideTo = 0;
  readonly disc = { x: 0, y: 0, r: 0 };

  constructor(
    private readonly cv: HTMLCanvasElement,
    private readonly motion: Motion,
  ) {
    this.s = surface(cv);
    this.ticker = new Ticker(this.frame, () => motion.live);
    const isLand = mask(WORLD), d = WORLD.step;
    for (let lat = 89; lat > -89; lat -= d * 0.8)
      for (let lon = -180; lon < 180; lon += (d * 0.8) / Math.max(0.25, Math.cos(lat * RAD))) {
        const x = lon + (hash2(lon * 91, lat * 37) - 0.5) * d * 0.5, y = lat + (hash2(lat * 53, lon * 17) - 0.5) * d * 0.5;
        if (isLand(x, y))
          (isArgentina(x, y) ? this.home : this.land).push({ lon: x * RAD, sin: Math.sin(y * RAD), cos: Math.cos(y * RAD) });
      }
    this.resize();
  }

  resize() {
    if (fit(this.cv, this.s)) this.draw();
  }
  setProgress(p: number) {
    if (p === this.p) return;
    this.p = p;
    this.draw();
    this.kick();
  }
  setWide(on: boolean) {
    this.wideTo = on ? 1 : 0;
    if (this.motion.still) this.settle();
    else this.kick();
  }
  settle() {
    this.wide = this.wideTo;
    this.draw();
  }
  kick() {
    this.ticker.kick();
  }
  stop() {
    this.ticker.stop();
  }

  private frame = () => {
    const spinning = this.p < 0.98;
    if (spinning) this.spin += 0.06;
    const d = this.wideTo - this.wide;
    this.wide = Math.abs(d) > 0.002 ? this.wide + d * 0.05 : this.wideTo;
    // At rest on a phone the globe turns a tenth of a pixel per frame, so every other frame is enough.
    this.n++;
    if (this.n % 2 || this.wide !== this.wideTo || !isNarrow(this.s.w)) this.draw();
    return spinning || this.wide !== this.wideTo;
  };

  private draw() {
    const { g, w: W, h: H } = this.s;
    if (!W) return;
    const mob = isNarrow(W), e = smooth(0, 1, this.p), k = smooth(0, 1, this.wide);
    // Phones have a two-row header, which the resting globe stays clear of.
    const phone = W <= 600;
    const R0 = phone ? W * 0.31 : mob ? W * 0.34 : Math.min(W * 0.27, H * 0.38);
    const Rmap = ((Math.min(W / (22 * 0.82), H / 35) * 180) / Math.PI) * (mob ? 0.66 : 1);
    const Rhero = R0 * Math.pow(Rmap / R0, e * e), Rwide = Math.min(H * 0.8, W * 0.5);
    const R = Rhero * Math.pow(Rwide / Rhero, k);
    const cx = mob ? W * 0.5 : lerp(lerp(W * 0.735, W * 0.62, e), W * 0.66, k), mid = mob ? H * 0.27 : H * 0.5;
    const cy = lerp(phone ? Math.max(mid, 130 + R0) : mid, mid, Math.max(e, k));
    const turn = (((-64.5 - this.spin) % 360) + 540) % 360 - 180;
    const l0 = lerp(this.spin + turn * e, -61, k) * RAD, p0 = lerp(lerp(-18, -38.6, e), -22, k) * RAD;
    this.disc.x = cx;
    this.disc.y = cy;
    this.disc.r = R;

    clear(this.s);
    const fade = Math.max(1 - smooth(0.72, 1, this.p), k);
    if (fade <= 0.002) return;
    g.globalAlpha = fade;
    const disc = (r: number, fill: CanvasGradient) => {
      g.fillStyle = fill;
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
    };
    const halo = g.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.35);
    halo.addColorStop(0, rgba(COLOR.water, 0.12));
    halo.addColorStop(1, rgba(COLOR.water, 0));
    disc(R * 1.35, halo);
    const body = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, "#F4F6F2");
    body.addColorStop(1, "#D3DBD0");
    disc(R, body);

    const S = Math.sin(p0), C = Math.cos(p0);
    const project = (lon: number, sin: number, cos: number): [number, number, number] => {
      const cl = Math.cos(lon - l0);
      return [cx + R * cos * Math.sin(lon - l0), cy - R * (C * sin - S * cos * cl), S * sin + C * cos * cl];
    };
    const trace = (points: Iterable<readonly [number, number]>) => {
      let on = false;
      for (const [lon, lat] of points) {
        const q = project(lon * RAD, Math.sin(lat * RAD), Math.cos(lat * RAD));
        if (q[2] > 0) {
          if (on) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
          on = true;
        } else on = false;
      }
    };
    g.strokeStyle = rgba(COLOR.ink, 0.08);
    g.lineWidth = 1;
    g.beginPath();
    for (const line of GRATICULE) trace(line);
    g.stroke();

    // Dots are grouped by brightness so each group is filled in one call.
    const size = Math.max(1.3, Math.min(R * 0.011, 4.2)), hl = 1 - k;
    const fill = (dots: Dot[], color: readonly [number, number, number], lift: number) => {
      const groups: number[][] = [];
      for (const p of dots) {
        const q = project(p.lon, p.sin, p.cos);
        if (q[2] <= 0 || q[0] < -10 || q[1] < -10 || q[0] > W + 10 || q[1] > H + 10) continue;
        const r = size * (0.45 + 0.55 * q[2]) * 0.55;
        (groups[Math.min(LEVELS - 1, (q[2] * LEVELS) | 0)] ??= []).push(q[0], q[1], r);
      }
      groups.forEach((at, i) => {
        g.fillStyle = rgba(color, Math.min(1, 0.3 + (0.55 * (i + 0.5)) / LEVELS + lift));
        // Under a pixel or so, a square of the same area looks like the circle and is much cheaper.
        if (size < 1.6) {
          for (let j = 0; j < at.length; j += 3) {
            const side = at[j + 2] * 1.772;
            g.fillRect(at[j] - side / 2, at[j + 1] - side / 2, side, side);
          }
          return;
        }
        g.beginPath();
        for (let j = 0; j < at.length; j += 3) {
          g.moveTo(at[j] + at[j + 2], at[j + 1]);
          g.arc(at[j], at[j + 1], at[j + 2], 0, TAU);
        }
        g.fill();
      });
    };
    fill(this.land, COLOR.sand, 0);
    fill(this.home, mixRgb(COLOR.sand, COLOR.green, hl), 0.15 * hl);
    if (hl > 0.02) {
      g.strokeStyle = rgba(COLOR.green, 0.8 * hl);
      g.lineWidth = 1.2;
      for (const ring of ARGENTINA_OUTLINE) {
        g.beginPath();
        trace(ring);
        g.closePath();
        g.stroke();
      }
    }
    const shade = g.createRadialGradient(cx + R * 0.3, cy + R * 0.3, R * 0.2, cx, cy, R * 1.02);
    shade.addColorStop(0, rgba(COLOR.ink, 0));
    shade.addColorStop(1, rgba(COLOR.ink, 0.16));
    disc(R, shade);
    g.globalAlpha = 1;
  }
}

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const GRATICULE: [number, number][][] = [
  ...range(-180, 150, 30).map((lon) => range(-90, 90, 4).map((lat): [number, number] => [lon, lat])),
  ...range(-60, 60, 30).map((lat) => range(-180, 180, 4).map((lon): [number, number] => [lon, lat])),
];
